import { createHash, randomBytes } from 'node:crypto';
import express from 'express';
import { consent, email, text } from './validation.js';
import { enqueueEmail, getBusinessEmail, notifyEmailWorker } from './email.js';
import {
  createSupportToken, requireSupportAgent, verifySupportPassword,
} from './supportAuth.js';

const uuidPattern = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const visitorTokenPattern = /^[\da-f]{64}$/i;
const loginWindowMs = 15 * 60 * 1000;
const loginMaxAttempts = 5;
const loginAttempts = new Map();
const chatStartWindowMs = 15 * 60 * 1000;
const chatStartMaxAttempts = 10;
const chatStartAttempts = new Map();
const dashboardUrl = () => process.env.SUPPORT_DASHBOARD_URL?.trim() || 'https://dreamsanitary.com/support/inbox';

function hashVisitorToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function rateLimitLogin(ip, now = Date.now()) {
  for (const [key, record] of loginAttempts) {
    if (record.resetAt <= now) loginAttempts.delete(key);
  }
  const record = loginAttempts.get(ip);
  if (record && record.attempts >= loginMaxAttempts) {
    return Math.max(1, Math.ceil((record.resetAt - now) / 1000));
  }
  return 0;
}

function recordLoginFailure(ip, now = Date.now()) {
  const record = loginAttempts.get(ip);
  if (!record || record.resetAt <= now) {
    loginAttempts.set(ip, { attempts: 1, resetAt: now + loginWindowMs });
  } else {
    record.attempts += 1;
  }
  if (loginAttempts.size > 2000) loginAttempts.delete(loginAttempts.keys().next().value);
}

function checkChatStartLimit(ip, now = Date.now()) {
  const starts = (chatStartAttempts.get(ip) || []).filter((startedAt) => now - startedAt < chatStartWindowMs);
  if (starts.length >= chatStartMaxAttempts) {
    chatStartAttempts.set(ip, starts);
    return Math.max(1, Math.ceil((starts[0] + chatStartWindowMs - now) / 1000));
  }
  chatStartAttempts.set(ip, starts);
  if (chatStartAttempts.size > 2000) chatStartAttempts.delete(chatStartAttempts.keys().next().value);
  return 0;
}

function recordChatStart(ip, now = Date.now()) {
  const starts = (chatStartAttempts.get(ip) || []).filter((startedAt) => now - startedAt < chatStartWindowMs);
  starts.push(now);
  chatStartAttempts.set(ip, starts);
}

async function transaction(pool, work) {
  const client = await pool.connect();
  let started = false;
  try {
    await client.query('BEGIN');
    started = true;
    const result = await work(client);
    await client.query('COMMIT');
    started = false;
    return result;
  } catch (error) {
    if (started) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        console.error('Support chat rollback failed:', rollbackError.message);
      }
    }
    throw error;
  } finally {
    client.release();
  }
}

function sendError(error, res, next) {
  if (error instanceof Error && !('code' in error)) {
    return res.status(400).json({ error: error.message });
  }
  next(error);
}

function disableCaching(_req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}

function getVisitorToken(req) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  return match && visitorTokenPattern.test(match[1]) ? match[1] : '';
}

async function findVisitorConversation(pool, req) {
  const token = getVisitorToken(req);
  if (!token || !uuidPattern.test(req.params.id)) return null;
  const { rows } = await pool.query(
    `SELECT id, visitor_name AS "visitorName", visitor_email AS "visitorEmail",
            status, created_at AS "createdAt", updated_at AS "updatedAt"
     FROM support_conversations
     WHERE id = $1 AND visitor_token_hash = $2`,
    [req.params.id, hashVisitorToken(token)],
  );
  return rows[0] || null;
}

function createSupportChatRouter(pool) {
  const router = express.Router();

  router.post('/login', (req, res) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const retryAfter = rateLimitLogin(ip);
    if (retryAfter) {
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
    }
    if (!verifySupportPassword(req.body?.password)) {
      recordLoginFailure(ip);
      return res.status(401).json({ error: 'The support password is incorrect.' });
    }
    loginAttempts.delete(ip);
    res.set('Cache-Control', 'no-store');
    res.json({ token: createSupportToken() });
  });

  router.get('/conversations', requireSupportAgent, disableCaching, async (_req, res, next) => {
    try {
      const { rows } = await pool.query(
        `SELECT c.id, c.visitor_name AS "visitorName", c.visitor_email AS "visitorEmail",
                c.status, c.created_at AS "createdAt", c.updated_at AS "updatedAt",
                COALESCE(last_message.body, '') AS "lastMessage",
                COALESCE(last_message.sender, '') AS "lastSender"
         FROM support_conversations c
         LEFT JOIN LATERAL (
           SELECT body, sender FROM support_messages
           WHERE conversation_id = c.id ORDER BY id DESC LIMIT 1
         ) last_message ON TRUE
         ORDER BY (c.status = 'open') DESC, c.updated_at DESC
         LIMIT 100`,
      );
      res.json(rows);
    } catch (error) {
      next(error);
    }
  });

  router.post('/conversations', disableCaching, async (req, res, next) => {
    try {
      const name = text(req.body?.name, 'Name', { required: true, max: 120 });
      const rawEmail = text(req.body?.email, 'Email address', { max: 254 });
      const visitorEmail = rawEmail ? email(rawEmail) : null;
      const firstMessage = text(req.body?.message, 'Message', { required: true, max: 2000, min: 1 });
      consent(req.body?.consent);
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const retryAfter = checkChatStartLimit(ip);
      if (retryAfter) {
        res.set('Retry-After', String(retryAfter));
        return res.status(429).json({ error: 'Too many new chats from this connection. Try again later.' });
      }
      const visitorToken = randomBytes(32).toString('hex');
      const result = await transaction(pool, async (client) => {
        const { rows: [conversation] } = await client.query(
          `INSERT INTO support_conversations
             (visitor_name, visitor_email, visitor_token_hash, privacy_consent)
           VALUES ($1, $2, $3, TRUE)
           RETURNING id, status, created_at AS "createdAt", updated_at AS "updatedAt"`,
          [name, visitorEmail, hashVisitorToken(visitorToken)],
        );
        const { rows: [message] } = await client.query(
          `INSERT INTO support_messages (conversation_id, sender, body)
           VALUES ($1, 'visitor', $2)
           RETURNING id, sender, body, created_at AS "createdAt"`,
          [conversation.id, firstMessage],
        );
        await enqueueEmail(client, {
          to: getBusinessEmail(),
          subject: 'New website support chat message',
          text: [
            `A new website support conversation was started by ${name}.`,
            `Email: ${visitorEmail || 'Not provided'}`,
            `Message: ${firstMessage}`,
            '',
            `Open the support inbox: ${dashboardUrl()}`,
          ].join('\n'),
        });
        return { conversation, message };
      });
      recordChatStart(ip);
      notifyEmailWorker();
      res.status(201).json({
        ...result.conversation,
        visitorName: name,
        visitorEmail,
        visitorToken,
        messages: [result.message],
      });
    } catch (error) {
      sendError(error, res, next);
    }
  });

  router.get('/conversations/:id/messages', disableCaching, async (req, res, next) => {
    try {
      if (!uuidPattern.test(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
      const conversation = await findVisitorConversation(pool, req);
      if (!conversation) return res.status(404).json({ error: 'Conversation not found.' });
      const after = req.query.after === undefined ? 0 : Number(req.query.after);
      if (!Number.isSafeInteger(after) || after < 0) {
        return res.status(400).json({ error: 'Message cursor is invalid.' });
      }
      const { rows } = await pool.query(
        `SELECT id, sender, body, created_at AS "createdAt"
         FROM support_messages
         WHERE conversation_id = $1 AND id > $2
         ORDER BY id ASC LIMIT 100`,
        [req.params.id, after],
      );
      res.json({ conversation, messages: rows });
    } catch (error) {
      next(error);
    }
  });

  router.post('/conversations/:id/messages', async (req, res, next) => {
    try {
      if (!uuidPattern.test(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
      const visitorToken = getVisitorToken(req);
      const body = text(req.body?.message, 'Message', { required: true, max: 2000, min: 1 });
      if (!visitorToken) return res.status(401).json({ error: 'This chat session is no longer available.' });
      const message = await transaction(pool, async (client) => {
        const { rows: [conversation] } = await client.query(
          `SELECT id, visitor_name, visitor_email, status
           FROM support_conversations
           WHERE id = $1 AND visitor_token_hash = $2
           FOR UPDATE`,
          [req.params.id, hashVisitorToken(visitorToken)],
        );
        if (!conversation) return null;
        if (conversation.status !== 'open') throw new Error('This conversation has been closed.');
        const { rows: [recentMessage] } = await client.query(
          `SELECT created_at FROM support_messages
           WHERE conversation_id = $1 AND sender = 'visitor'
           ORDER BY id DESC LIMIT 1`,
          [conversation.id],
        );
        if (recentMessage && Date.now() - new Date(recentMessage.created_at).getTime() < 1500) {
          const error = new Error('Please wait a moment before sending another message.');
          error.status = 429;
          throw error;
        }
        const { rows: [savedMessage] } = await client.query(
          `INSERT INTO support_messages (conversation_id, sender, body)
           VALUES ($1, 'visitor', $2)
           RETURNING id, sender, body, created_at AS "createdAt"`,
          [conversation.id, body],
        );
        await client.query(
          'UPDATE support_conversations SET updated_at = NOW() WHERE id = $1',
          [conversation.id],
        );
        await enqueueEmail(client, {
          to: getBusinessEmail(),
          subject: 'New website support chat message',
          text: [
            `${conversation.visitor_name} sent a new message in the website support inbox.`,
            `Email: ${conversation.visitor_email || 'Not provided'}`,
            `Message: ${body}`,
            '',
            `Open the support inbox: ${dashboardUrl()}`,
          ].join('\n'),
        });
        return savedMessage;
      });
      if (!message) return res.status(404).json({ error: 'Conversation not found.' });
      notifyEmailWorker();
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof Error && error.status === 429) {
        return res.status(429).json({ error: error.message });
      }
      sendError(error, res, next);
    }
  });

  router.get('/dashboard/conversations/:id/messages', requireSupportAgent, disableCaching, async (req, res, next) => {
    try {
      if (!uuidPattern.test(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
      const { rows: conversations } = await pool.query(
        'SELECT id, status FROM support_conversations WHERE id = $1',
        [req.params.id],
      );
      if (!conversations.length) return res.status(404).json({ error: 'Conversation not found.' });
      const after = req.query.after === undefined ? 0 : Number(req.query.after);
      if (!Number.isSafeInteger(after) || after < 0) {
        return res.status(400).json({ error: 'Message cursor is invalid.' });
      }
      const { rows: messages } = await pool.query(
        `SELECT id, sender, body, created_at AS "createdAt"
         FROM support_messages
         WHERE conversation_id = $1 AND id > $2
         ORDER BY id ASC LIMIT 100`,
        [req.params.id, after],
      );
      res.json({ status: conversations[0].status, messages });
    } catch (error) {
      next(error);
    }
  });

  router.post('/dashboard/conversations/:id/reply', requireSupportAgent, async (req, res, next) => {
    try {
      if (!uuidPattern.test(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
      const body = text(req.body?.message, 'Message', { required: true, max: 2000, min: 1 });
      const message = await transaction(pool, async (client) => {
        const { rows: [conversation] } = await client.query(
          'SELECT id, status FROM support_conversations WHERE id = $1 FOR UPDATE',
          [req.params.id],
        );
        if (!conversation) return null;
        if (conversation.status !== 'open') throw new Error('Reopen this conversation before replying.');
        const { rows: [savedMessage] } = await client.query(
          `INSERT INTO support_messages (conversation_id, sender, body)
           VALUES ($1, 'support', $2)
           RETURNING id, sender, body, created_at AS "createdAt"`,
          [conversation.id, body],
        );
        await client.query(
          'UPDATE support_conversations SET updated_at = NOW() WHERE id = $1',
          [conversation.id],
        );
        return savedMessage;
      });
      if (!message) return res.status(404).json({ error: 'Conversation not found.' });
      res.status(201).json(message);
    } catch (error) {
      sendError(error, res, next);
    }
  });

  router.post('/dashboard/conversations/:id/status', requireSupportAgent, async (req, res, next) => {
    try {
      if (!uuidPattern.test(req.params.id)) return res.status(404).json({ error: 'Conversation not found.' });
      const status = text(req.body?.status, 'Status', { required: true, max: 10 });
      if (!['open', 'closed'].includes(status)) {
        return res.status(400).json({ error: 'Choose a valid conversation status.' });
      }
      const { rows } = await pool.query(
        `UPDATE support_conversations
         SET status = $2, updated_at = NOW()
         WHERE id = $1
         RETURNING id, status, updated_at AS "updatedAt"`,
        [req.params.id, status],
      );
      if (!rows.length) return res.status(404).json({ error: 'Conversation not found.' });
      res.json(rows[0]);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export default createSupportChatRouter;

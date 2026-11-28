import nodemailer from 'nodemailer';

let transporter;
let processing = false;
let queuePool;
const businessEmail = () => process.env.EMAIL_TO?.trim();

export function assertEmailConfiguration() {
  const missing = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_TO']
    .filter((name) => !process.env[name]?.trim());
  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid TCP port.');
  }
  const secureSetting = process.env.SMTP_SECURE?.toLowerCase();
  if (secureSetting !== undefined && !['true', 'false'].includes(secureSetting)) {
    throw new Error('SMTP_SECURE must be true or false.');
  }
  const requireTlsSetting = process.env.SMTP_REQUIRE_TLS?.toLowerCase();
  if (requireTlsSetting !== undefined && !['true', 'false'].includes(requireTlsSetting)) {
    throw new Error('SMTP_REQUIRE_TLS must be true or false.');
  }
  if (port === 587 && secureSetting === 'true') {
    throw new Error('SMTP_SECURE must be false on port 587; use STARTTLS with SMTP_REQUIRE_TLS=true.');
  }
  if (missing.length) {
    throw new Error(`Email delivery is not configured. Set: ${missing.join(', ')}.`);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail())) {
    throw new Error('EMAIL_TO must be a valid email address.');
  }
  const from = process.env.EMAIL_FROM?.trim();
  if (from && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from)) {
    throw new Error('EMAIL_FROM must be a valid email address.');
  }
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secureSetting = process.env.SMTP_SECURE?.toLowerCase();
    const secure = secureSetting === undefined ? port === 465 : secureSetting === 'true';
    const requireTlsSetting = process.env.SMTP_REQUIRE_TLS?.toLowerCase();
    if (secureSetting !== undefined && !['true', 'false'].includes(secureSetting)) {
      throw new Error('SMTP_SECURE must be true or false.');
    }
    if (requireTlsSetting !== undefined && !['true', 'false'].includes(requireTlsSetting)) {
      throw new Error('SMTP_REQUIRE_TLS must be true or false.');
    }
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      requireTLS: requireTlsSetting === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export function enqueueEmail(queryable, { to, subject, text, replyTo = '' }) {
  return queryable.query(
    `INSERT INTO email_outbox (recipient, reply_to, subject, body)
     VALUES ($1, $2, $3, $4)`,
    [to, replyTo, subject, text],
  );
}

async function processEmailQueue() {
  if (processing) return;
  processing = true;
  try {
    const { rows } = await queuePool.query(
      `WITH queued AS (
         SELECT id
         FROM email_outbox
         WHERE (locked_at IS NULL OR locked_at < NOW() - INTERVAL '5 minutes')
           AND next_attempt_at <= NOW()
         ORDER BY id
         FOR UPDATE SKIP LOCKED
         LIMIT 10
       )
       UPDATE email_outbox AS outbox
       SET locked_at = NOW()
       FROM queued
       WHERE outbox.id = queued.id
       RETURNING outbox.id, outbox.recipient, outbox.reply_to, outbox.subject,
                 outbox.body, outbox.attempts`,
    );
    for (const message of rows) {
      try {
        await getTransporter().sendMail({
          from: {
            name: process.env.EMAIL_FROM_NAME?.trim() || 'Dreams Sanitary Panties',
            address: process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER,
          },
          to: message.recipient,
          replyTo: message.reply_to || undefined,
          subject: message.subject,
          text: message.body,
        });
        await queuePool.query('DELETE FROM email_outbox WHERE id = $1', [message.id]);
      } catch (error) {
        const attempts = message.attempts + 1;
        const retryDelaySeconds = Math.min(3600, 15 * (2 ** Math.min(attempts - 1, 8)));
        const reason = error instanceof Error ? error.message : 'Unknown SMTP delivery error.';
        console.error(`Email delivery failed for queued message ${message.id}; retrying: ${reason}`);
        await queuePool.query(
          `UPDATE email_outbox
           SET attempts = $2, next_attempt_at = NOW() + ($3 * INTERVAL '1 second'),
               locked_at = NULL, last_error = $4
           WHERE id = $1`,
          [message.id, attempts, retryDelaySeconds, reason.slice(0, 1000)],
        );
      }
    }
  } catch (error) {
    console.error('Email queue processing failed:', error instanceof Error ? error.message : error);
  } finally {
    processing = false;
  }
}

async function verifyTransport() {
  try {
    await getTransporter().verify();
    console.info(`SMTP transport verified for ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587}.`);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown SMTP verification error.';
    console.error(`SMTP transport verification failed; queued emails will keep retrying: ${reason}`);
    return;
  }
  try {
    const { rowCount } = await queuePool.query(
      `UPDATE email_outbox
       SET next_attempt_at = NOW(), locked_at = NULL
       WHERE next_attempt_at > NOW()
         AND (locked_at IS NULL OR locked_at < NOW() - INTERVAL '5 minutes')`,
    );
    if (rowCount) console.info(`Released ${rowCount} queued email(s) for delivery retry.`);
    await processEmailQueue();
  } catch (error) {
    console.error('Could not release queued emails for retry:', error instanceof Error ? error.message : error);
  }
}

export function startEmailWorker(pool) {
  queuePool = pool;
  void verifyTransport();
  setInterval(() => { void processEmailQueue(); }, 10_000);
  void processEmailQueue();
}

export function notifyEmailWorker() {
  void processEmailQueue();
}

export function getBusinessEmail() {
  return businessEmail();
}

import nodemailer from 'nodemailer';

let transporter;
let processing = false;
let queuePool;
const businessEmail = () => process.env.EMAIL_TO?.trim();
const websiteUrl = 'https://dreamsanitary.com';
const logoUrl = `${websiteUrl}/images/Dreams%20Santary%20Icon%20without%20BG.png`;

function emailProvider() {
  return process.env.EMAIL_PROVIDER?.trim().toLowerCase() || 'smtp';
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function renderEmailLine(line) {
  const product = line.match(/^(.+) \(([^()]+)\) x (\d+) @ (KSh [\d,]+) each: (KSh [\d,]+)$/);
  if (product) {
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;background:#fbf7f4;border-radius:10px"><tr><td style="padding:13px 15px;color:#42152f;font-size:14px;font-weight:700">${escapeHtml(product[1])} <span style="color:#77716c;font-size:12px;font-weight:400">(${escapeHtml(product[2])})</span><br><span style="color:#77716c;font-size:11px;font-weight:400">${escapeHtml(product[3])} x ${escapeHtml(product[4])} each</span></td><td align="right" style="padding:13px 15px;color:#712247;font-size:14px;font-weight:700;white-space:nowrap">${escapeHtml(product[5])}</td></tr></table>`;
  }

  const field = line.match(/^([^:]{1,36}):\s*(.*)$/);
  if (field) {
    const [, label, value] = field;
    const emphasized = ['Order reference', 'Payment status', 'First-order discount', 'Total'].includes(label);
    const background = label === 'Payment status' ? '#f0dfdf' : emphasized ? '#fbf7f4' : 'transparent';
    const labelStyle = `padding:8px 10px;color:#77716c;font-size:11px;${emphasized ? 'font-weight:700;' : ''}`;
    const valueStyle = `padding:8px 10px;color:${label === 'Total' ? '#712247' : '#24211f'};font-size:${label === 'Total' ? '15px' : '12px'};font-weight:${emphasized ? '700' : '500'};text-align:right;overflow-wrap:anywhere`;
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 3px;background:${background};border-radius:7px"><tr><td style="${labelStyle}">${escapeHtml(label)}</td><td style="${valueStyle}">${escapeHtml(value)}</td></tr></table>`;
  }

  return `<p style="margin:0 0 12px;color:#514a46;font-size:14px;line-height:1.75;overflow-wrap:anywhere">${escapeHtml(line)}</p>`;
}

export function renderBrandedEmail(subject, text) {
  const safeSubject = escapeHtml(subject);
  const lines = String(text).split(/\r?\n/);
  const preheader = escapeHtml(lines.find((line) => line.trim()) || subject);
  const body = lines.map((line) => line.trim()
    ? renderEmailLine(line.trim())
    : '<div style="height:8px;line-height:8px">&nbsp;</div>').join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${safeSubject}</title>
  </head>
  <body style="margin:0;padding:0;background:#f7f4ef;font-family:Arial,Helvetica,sans-serif;color:#24211f">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f4ef">
      <tr><td align="center" style="padding:28px 12px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#fffefa;border:1px solid #ded8d1;border-radius:16px;overflow:hidden">
          <tr><td style="padding:24px 28px;background:#42152f">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding-right:13px"><a href="${websiteUrl}" style="text-decoration:none"><img src="${logoUrl}" width="48" height="48" alt="Dreams" style="display:block;width:48px;height:48px;border:0;border-radius:50%;background:#fffefa;object-fit:contain"></a></td>
                <td style="color:#fffefa">
                  <a href="${websiteUrl}" style="color:#fffefa;text-decoration:none;font-family:Georgia,'Times New Roman',serif;font-size:19px;font-weight:700;letter-spacing:3px">DREAMS</a>
                  <div style="margin-top:4px;color:#f0dfdf;font-size:9px;letter-spacing:2px">PERIOD PANTIES</div>
                </td>
              </tr>
            </table>
            <div style="margin-top:18px;color:#e3c36d;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase">Period Protection reimagined</div>
          </td></tr>
          <tr><td style="padding:30px 28px 10px">
            <div style="margin-bottom:9px;color:#9a687c;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase">A little note from Dreams</div>
            <h1 style="margin:0;color:#42152f;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:600;line-height:1.3">${safeSubject}</h1>
          </td></tr>
          <tr><td style="padding:14px 28px 26px">
            ${body}
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 8px">
              <tr><td align="center" style="border-radius:7px;background:#712247">
                <a href="${websiteUrl}/shop" style="display:inline-block;padding:13px 22px;color:#fffefa;font-size:12px;font-weight:700;letter-spacing:.4px;text-decoration:none">Visit the Dreams website</a>
              </td></tr>
            </table>
            <p style="margin:10px 0 0;color:#77716c;font-size:12px;line-height:1.6">We would love to welcome you back whenever you need a little care.</p>
          </td></tr>
          <tr><td style="padding:20px 28px;background:#fbf7f4;border-top:1px solid #ded8d1">
            <p style="margin:0 0 7px;color:#42152f;font-family:Georgia,'Times New Roman',serif;font-size:15px">Here for you, always.</p>
            <p style="margin:0;color:#77716c;font-size:11px;line-height:1.8">Questions? <a href="mailto:care@dreamsanitary.com" style="color:#712247;text-decoration:underline">Email Dreams Support</a> or <a href="https://wa.me/254722212212" style="color:#712247;text-decoration:underline">chat with us on WhatsApp</a>.<br><a href="${websiteUrl}" style="color:#712247;text-decoration:underline">dreamsanitary.com</a> · Kenya</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

export function assertEmailConfiguration() {
  const provider = emailProvider();
  if (!['smtp', 'resend'].includes(provider)) {
    throw new Error('EMAIL_PROVIDER must be smtp or resend.');
  }
  const required = provider === 'resend'
    ? ['RESEND_API_KEY', 'EMAIL_FROM', 'EMAIL_TO']
    : ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_TO'];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    throw new Error(`Email delivery is not configured. Set: ${missing.join(', ')}.`);
  }

  if (provider === 'smtp') {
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

async function sendWithResend(message) {
  const fromName = process.env.EMAIL_FROM_NAME?.trim() || 'Dreams Period Panties';
  const fromAddress = process.env.EMAIL_FROM.trim();
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `${fromName} <${fromAddress}>`,
      to: [message.recipient],
      reply_to: message.reply_to || undefined,
      subject: message.subject,
      text: message.body,
      html: renderBrandedEmail(message.subject, message.body),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      if (typeof body.message === 'string') detail = body.message;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    throw new Error(`Resend API request failed (${response.status})${detail ? `: ${detail}` : ''}`);
  }
}

export async function deliverEmail(message) {
  if (emailProvider() === 'resend') {
    await sendWithResend(message);
    return;
  }
  await getTransporter().sendMail({
    from: {
      name: process.env.EMAIL_FROM_NAME?.trim() || 'Dreams Period Panties',
      address: process.env.EMAIL_FROM?.trim() || process.env.SMTP_USER,
    },
    to: message.recipient,
    replyTo: message.reply_to || undefined,
    subject: message.subject,
    text: message.body,
    html: renderBrandedEmail(message.subject, message.body),
  });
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
        await deliverEmail(message);
        await queuePool.query('DELETE FROM email_outbox WHERE id = $1', [message.id]);
      } catch (error) {
        const attempts = message.attempts + 1;
        const retryDelaySeconds = Math.min(3600, 15 * (2 ** Math.min(attempts - 1, 8)));
        const reason = error instanceof Error ? error.message : 'Unknown email delivery error.';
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

async function verifyEmailProvider() {
  try {
    if (emailProvider() === 'resend') {
      console.info('Resend API configured; queued emails will be delivered over HTTPS.');
    } else {
      await getTransporter().verify();
      console.info(`SMTP transport verified for ${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587}.`);
    }
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Unknown email provider verification error.';
    console.error(`Email provider verification failed; queued emails will keep retrying: ${reason}`);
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
  void verifyEmailProvider();
  setInterval(() => { void processEmailQueue(); }, 10_000);
  void processEmailQueue();
}

export function notifyEmailWorker() {
  void processEmailQueue();
}

export function getBusinessEmail() {
  return businessEmail();
}

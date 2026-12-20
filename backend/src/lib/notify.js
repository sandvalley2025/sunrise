import nodemailer from 'nodemailer';
import { decrypt } from './crypto.js';
import { Message, Settings } from '../models.js';

const truncate = (v, n) => (v.length > n ? `${v.slice(0, n)}…` : v);

export function formatMessage(m) {
  return [
    `Name: ${m.name}`,
    `Email: ${m.email}`,
    `Phone: ${m.phone || '-'}`,
    `Country: ${m.country || '-'}`,
    `Crop: ${m.crop || '-'}`,
    '',
    truncate(m.message, 3000),
  ].join('\n');
}

/** 'app' signs in to Gmail with an app password; 'smtp' uses the server settings. */
export function transportOptions(mail, password) {
  // Settings saved before the switch existed have a host and no mode.
  const mode = mail.mode || (mail.host ? 'smtp' : 'app');
  if (!mail.user || !password || (mode === 'smtp' && !mail.host)) return null;
  const common = { connectionTimeout: 10000 };
  // Google shows app passwords in groups of four; the spaces are not part of the password.
  if (mode === 'app') return { ...common, service: 'gmail', auth: { user: mail.user, pass: password.replace(/\s/g, '') } };
  return { ...common, host: mail.host, port: mail.port || 587, secure: Boolean(mail.secure), auth: { user: mail.user, pass: password } };
}

export async function sendEmail(data, { subject, text, replyTo }) {
  const mail = data.mail || {};
  const to = mail.to || data.email;
  const options = transportOptions(mail, decrypt(data.secrets?.smtpPassword));
  if (!options || !to) throw new Error('Email is not configured');
  const transport = nodemailer.createTransport(options);
  await transport.sendMail({
    from: { name: mail.fromName || 'Sunrise Seeds', address: mail.user },
    to,
    replyTo,
    subject,
    text,
  });
}

export async function sendTelegram(data, text) {
  const token = decrypt(data.secrets?.telegramToken);
  const chats = (data.telegram?.chatIds || '').split(',').map((c) => c.trim()).filter(Boolean);
  if (!token || !chats.length) throw new Error('Telegram is not configured');
  for (const chat of chats) {
    let res;
    try {
      res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        // Plain text: no parse_mode, so nothing needs escaping.
        body: JSON.stringify({ chat_id: chat, text: truncate(text, 4000) }),
        signal: AbortSignal.timeout(10000),
      });
    } catch {
      throw new Error('Could not reach Telegram'); // the raw error can contain the bot token
    }
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).description || `HTTP ${res.status}`);
  }
}

export async function deliver(message) {
  const data = (await Settings.findOne({ key: 'main' }).lean())?.data || {};
  const run = async (enabled, send) => {
    if (!enabled) return { status: 'off' };
    try {
      await send();
      return { status: 'sent' };
    } catch (error) {
      return { status: 'failed', error: String(error.message).slice(0, 300) };
    }
  };
  const [email, telegram] = await Promise.all([
    run(data.mail?.enabled, () => sendEmail(data, {
      subject: `Website inquiry from ${message.name}`.replace(/[\r\n]+/g, ' '),
      text: formatMessage(message),
      replyTo: message.email,
    })),
    run(data.telegram?.enabled, () => sendTelegram(data, `New website inquiry\n\n${formatMessage(message)}`)),
  ]);
  await Message.updateOne({ _id: message._id }, { delivery: { email, telegram } });
}

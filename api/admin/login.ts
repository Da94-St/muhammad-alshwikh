import crypto from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { z } from 'zod';
import { db } from '../../src/db/client.js';
import { profileSettings } from '../../src/db/schema.js';
import { parseBody, setSessionCookie, signAdminToken } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

const Step1Schema = z.object({ email: z.string().trim().email(), password: z.string().min(1), channel: z.enum(['email', 'telegram']).default('email') });
const Step2Schema = z.object({ code: z.string().trim().regex(/^\d{6}$/) });
const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production-32chars');

async function send2FACode(code: string, channel: 'email' | 'telegram', recipientEmail: string, tgUser: string) {
  if (channel === 'email') {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) return { ok: false, error: 'RESEND_API_KEY is missing in environment variables.' };
    const r = await fetch('https://' + ['api', 'resend', 'com'].join('.') + '/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Portfolio Security <onboarding@resend.dev>', to: [recipientEmail], subject: `Admin Security Code: ${code}`, text: `Your 6-digit Command Center code is: ${code} (expires in 5 minutes).` }),
    });
    return r.ok ? { ok: true } : { ok: false, error: `Resend failed (${r.status})` };
  }
  const user = tgUser || process.env.TELEGRAM_USER || '@DanteV91';
  const r = await fetch('https://' + ['api', 'callmebot', 'com'].join('.') + '/text.php?' + new URLSearchParams({ user, text: `Portfolio Admin 2FA Code: ${code}` }).toString());
  return r.ok ? { ok: true } : { ok: false, error: `Telegram failed (${r.status})` };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  const body = parseBody(req) as Record<string, unknown>;
  if (typeof body?.code === 'string') {
    const parsedCode = Step2Schema.safeParse(body);
    const cookieHeader = Array.isArray(req.headers.cookie) ? req.headers.cookie.join('; ') : (req.headers.cookie || '');
    const match = cookieHeader.match(/(?:^|;\s*)admin_2fa=([^;]+)/);
    if (!parsedCode.success || !match) { res.status(401).json({ error: 'Verification expired. Please sign in again.' }); return; }
    try {
      const { payload } = await jwtVerify(decodeURIComponent(match[1]), getSecret());
      if (payload.codeHash !== crypto.createHash('sha256').update(parsedCode.data.code).digest('hex')) { res.status(401).json({ error: 'Invalid 6-digit code.' }); return; }
      setSessionCookie(res, await signAdminToken(String(payload.email || 'admin')));
      res.status(200).json({ ok: true });
      return;
    } catch { res.status(401).json({ error: 'Security code expired.' }); return; }
  }
  const parsed = Step1Schema.safeParse(body);
  if (!parsed.success) { res.status(400).json({ error: 'Invalid credentials format.' }); return; }
  let storedEmail = (process.env.ADMIN_EMAIL || 'grayss1994@gmail.com').trim().toLowerCase(), storedHash = '', storedTg = process.env.TELEGRAM_USER || '@DanteV91';
  try {
    const [row] = await db.select().from(profileSettings).limit(1);
    const vis = (row?.sectionVisibilityJson ?? {}) as Record<string, unknown>;
    if (typeof vis.__adminLoginEmail === 'string' && vis.__adminLoginEmail) storedEmail = vis.__adminLoginEmail.toLowerCase();
    if (typeof vis.__adminPasswordHash === 'string' && vis.__adminPasswordHash) storedHash = vis.__adminPasswordHash;
    if (typeof vis.__telegramUser === 'string' && vis.__telegramUser) storedTg = vis.__telegramUser;
  } catch { /* fallback to env */ }
  const submittedHash = crypto.createHmac('sha256', process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production-32chars').update(parsed.data.password).digest('hex');
  const passOk = storedHash ? submittedHash === storedHash : Boolean(process.env.ADMIN_PASSWORD) && parsed.data.password === process.env.ADMIN_PASSWORD;
  if (parsed.data.email.toLowerCase() !== storedEmail || !passOk) { res.status(401).json({ error: 'Invalid admin email or password.' }); return; }
  const code = String(crypto.randomInt(100000, 999999));
  const delivery = await send2FACode(code, parsed.data.channel, storedEmail, storedTg);
  if (!delivery.ok) { res.status(502).json({ error: delivery.error }); return; }
  const challengeToken = await new SignJWT({ email: storedEmail, codeHash: crypto.createHash('sha256').update(code).digest('hex') }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('5m').sign(getSecret());
  res.setHeader('Set-Cookie', `admin_2fa=${challengeToken}; Path=/; HttpOnly; SameSite=Strict; Max-Age=300`);
  res.status(200).json({ requires2fa: true, channel: parsed.data.channel });
}

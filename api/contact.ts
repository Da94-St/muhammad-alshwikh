import { z } from 'zod';
import { db } from '../src/db/client.js';
import { messages } from '../src/db/schema.js';
import { parseBody } from './_auth.js';
import type { VercelRequest, VercelResponse } from './_types.js';

const ContactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  topic: z.string().trim().min(2).max(120),
  message: z.string().trim().min(5).max(4000),
});

async function sendEmailNotification(data: z.infer<typeof ContactSchema>) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ADMIN_EMAIL || 'grayss1994@gmail.com';
  if (!apiKey) return;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Portfolio Inbox <onboarding@resend.dev>',
      to: [toEmail],
      reply_to: data.email,
      subject: `[Portfolio Lead] ${data.topic} — ${data.name}`,
      text: `New message from ${data.name} (${data.email})\nTopic: ${data.topic}\n\n${data.message}`,
    }),
  });
}

async function sendWhatsAppNotification(data: z.infer<typeof ContactSchema>) {
  const phone = process.env.TELEGRAM_USER;
  const apiKey = process.env.TELEGRAM_USER;
  if (!phone || !apiKey) return;

  const text = `New Portfolio Inquiry!\nName: ${data.name}\nEmail: ${data.email}\nTopic: ${data.topic}\nMessage: ${data.message}`;
  const url = `https://callmebot.com{encodeURIComponent(phone)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`;
  await fetch(url);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = ContactSchema.safeParse(parseBody(req));
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all fields properly.' });
    return;
  }

  const [dbResult] = await Promise.allSettled([
    db.insert(messages).values(parsed.data),
    sendEmailNotification(parsed.data),
    sendWhatsAppNotification(parsed.data),
  ]);

  if (dbResult.status === 'rejected') {
    res.status(500).json({ error: 'Failed to save message.' });
    return;
  }

  res.status(201).json({ ok: true });
}

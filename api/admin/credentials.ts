import crypto from 'node:crypto';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db } from '../../src/db/client.js';
import { profileSettings } from '../../src/db/schema.js';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

const CredsSchema = z.object({
  adminEmail: z.string().trim().email(),
  newPassword: z.string().min(8).max(128).optional().or(z.literal('')),
  telegramUser: z.string().trim().max(80).optional(),
});

export function hashAdminPassword(password: string): string {
  const salt = process.env.JWT_SECRET || 'fallback-dev-secret-change-in-production-32chars';
  return crypto.createHmac('sha256', salt).update(password).digest('hex');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (req.method !== 'PUT') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const parsed = CredsSchema.safeParse(parseBody(req));
  if (!parsed.success) {
    res.status(400).json({ error: 'Provide a valid email and at least 8 characters if changing password.' });
    return;
  }

  const [row] = await db.select().from(profileSettings).limit(1);
  if (!row) {
    res.status(404).json({ error: 'Profile settings not initialized.' });
    return;
  }

  const currentVis = (row.sectionVisibilityJson ?? {}) as Record<string, unknown>;
  const nextVis: Record<string, unknown> = {
    ...currentVis,
    __adminLoginEmail: parsed.data.adminEmail.toLowerCase(),
  };

  if (parsed.data.newPassword && parsed.data.newPassword.length >= 8) {
    nextVis.__adminPasswordHash = hashAdminPassword(parsed.data.newPassword);
  }
  if (parsed.data.telegramUser) {
    nextVis.__telegramUser = parsed.data.telegramUser.startsWith('@')
      ? parsed.data.telegramUser
      : `@${parsed.data.telegramUser}`;
  }

  await db
    .update(profileSettings)
    .set({ sectionVisibilityJson: nextVis as Record<string, boolean>, updatedAt: new Date() })
    .where(eq(profileSettings.id, row.id));

  res.status(200).json({ ok: true });
}

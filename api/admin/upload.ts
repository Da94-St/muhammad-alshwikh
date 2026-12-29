import fs from 'node:fs';
import path from 'node:path';
import { put } from '@vercel/blob';
import { parseBody, verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) { res.status(401).json({ error: 'Unauthorized' }); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  const body = parseBody<{ filename?: string; contentType?: string; dataBase64?: string }>(req);
  if (!body.filename || !body.dataBase64) {
    res.status(400).json({ error: 'Missing filename or dataBase64' });
    return;
  }

  const safeName = `${Date.now()}-${body.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const buffer = Buffer.from(body.dataBase64, 'base64');

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`portfolio/${safeName}`, buffer, {
      access: 'public',
      contentType: body.contentType || 'application/octet-stream',
    });
    res.status(200).json({ url: blob.url });
    return;
  }

  const uploadDir = path.join(process.cwd(), 'public', 'uploads');
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.writeFileSync(path.join(uploadDir, safeName), buffer);
  res.status(200).json({ url: `/uploads/${safeName}` });
}

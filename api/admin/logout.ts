import { clearSessionCookie } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default function handler(_req: VercelRequest, res: VercelResponse) {
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
}

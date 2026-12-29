import { verifyAdminRequest } from '../_auth.js';
import type { VercelRequest, VercelResponse } from '../_types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    res.status(200).json({ authenticated: false });
    return;
  }
  res.status(200).json({ authenticated: true, email: admin.email });
}

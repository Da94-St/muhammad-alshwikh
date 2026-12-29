import { config } from 'dotenv';
config({ path: '.env.local', override: true });
config();
import http from 'node:http';
import { URL } from 'node:url';
import portfolioHandler from '../api/portfolio.js';
import contactHandler from '../api/contact.js';
import loginHandler from '../api/admin/login.js';
import logoutHandler from '../api/admin/logout.js';
import meHandler from '../api/admin/me.js';
import profileHandler from '../api/admin/profile.js';
import projectsHandler from '../api/admin/projects.js';
import experienceHandler from '../api/admin/experience.js';
import skillsHandler from '../api/admin/skills.js';
import messagesHandler from '../api/admin/messages.js';
import restoreHandler from '../api/admin/restore.js';
import uploadHandler from '../api/admin/upload.js';
import type { VercelRequest, VercelResponse } from '../api/_types.js';

config({ path: '.env.local' });
config();

const ROUTES: Record<string, (req: VercelRequest, res: VercelResponse) => unknown> = {
  '/api/portfolio': portfolioHandler,
  '/api/contact': contactHandler,
  '/api/admin/login': loginHandler,
  '/api/admin/logout': logoutHandler,
  '/api/admin/me': meHandler,
  '/api/admin/profile': profileHandler,
  '/api/admin/projects': projectsHandler,
  '/api/admin/experience': experienceHandler,
  '/api/admin/skills': skillsHandler,
  '/api/admin/messages': messagesHandler,
  '/api/admin/restore': restoreHandler,
  '/api/admin/upload': uploadHandler,
};

const PORT = Number(process.env.API_PORT || 3001);

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url || '/', `http://localhost:${PORT}`);
  const handler = ROUTES[parsed.pathname];
  if (!handler) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(Buffer.from(chunk));
  const rawBody = Buffer.concat(chunks).toString('utf8');

  const query: Record<string, string | string[]> = {};
  parsed.searchParams.forEach((v, k) => { query[k] = v; });

  const vReq = Object.assign(req, { query, cookies: {}, body: rawBody }) as unknown as VercelRequest;
  const vRes: VercelResponse = {
    status(code: number) { res.statusCode = code; return vRes; },
    json(data: unknown) {
      if (!res.headersSent) res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(data));
      return vRes;
    },
    send(data: unknown) { res.end(typeof data === 'string' ? data : JSON.stringify(data)); return vRes; },
    setHeader(name: string, value: string | string[]) { res.setHeader(name, value); return vRes; }, end() { res.end(); },
  };

  try {
    await handler(vReq, vRes);
  } catch (err) {
    console.error(err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
  }
});

server.listen(PORT, () => console.log(`Local API server running at http://localhost:${PORT}`));


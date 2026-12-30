import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { config as loadEnv } from 'dotenv';
import { SEED_PORTFOLIO } from './src/data/seedData.js';

const STORE_PATH = path.join(process.cwd(), 'data', 'local-db.json');

function getStore() {
  if (!fs.existsSync(STORE_PATH)) {
    const initial = { ...structuredClone(SEED_PORTFOLIO), messages: [], revisions: [] };
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function saveStore(data: unknown) {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-portfolio-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost');
        if (!url.pathname.startsWith('/api/')) return next();

        loadEnv({ path: '.env.local', override: true });
        loadEnv();

        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(Buffer.from(c));
        const raw = Buffer.concat(chunks).toString('utf8');
        const body = raw ? JSON.parse(raw) : {};
        const sendJson = (code: number, payload: unknown) => {
          res.statusCode = code;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
        };

        const isAuthed = (req.headers.cookie || '').includes('admin_session=local_valid');
        const store = getStore();

        if (url.pathname === '/api/portfolio') {
          return sendJson(200, {
            profile: store.profile,
            projects: store.projects.filter((p: { published: boolean }) => p.published),
            experiences: store.experiences,
            skills: store.skills,
          });
        }

        if (url.pathname === '/api/contact' && req.method === 'POST') {
          store.messages.unshift({ id: Date.now(), ...body, isRead: false, createdAt: new Date().toISOString() });
          saveStore(store);
          const tasks: Promise<unknown>[] = [];
          if (process.env.RESEND_API_KEY) {
            tasks.push(fetch('https://api.resend.com/emails', {
              method: 'POST',
              headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({
                from: 'Portfolio Inbox <onboarding@resend.dev>',
                to: [process.env.ADMIN_EMAIL || 'grayss1994@gmail.com'],
                reply_to: body.email,
                subject: `[Portfolio Lead] ${body.topic} — ${body.name}`,
                text: `New message from ${body.name} (${body.email})\nTopic: ${body.topic}\n\n${body.message}`,
              }),
            }));
          }
          if (process.env.TELEGRAM_USER && process.env.TELEGRAM_USER) {
            const waText = `New Portfolio Inquiry!\nName: ${body.name}\nEmail: ${body.email}\nTopic: ${body.topic}\nMessage: ${body.message}`;
            tasks.push(fetch('https://api.callmebot.com/text.php?' + new URLSearchParams({ user: String(process.env.TELEGRAM_USER || '@DanteV91'), text: waText }).toString()));
          }
          await Promise.allSettled(tasks);
          return sendJson(201, { ok: true });
        }

        if (url.pathname === '/api/admin/login' && req.method === 'POST') {
          const state = globalThis as Record<string, unknown>;
          if (typeof body.code === 'string') {
            if (state.__local2faCode && body.code.trim() === state.__local2faCode) {
              state.__local2faCode = null;
              res.setHeader('Set-Cookie', 'admin_session=local-dev-token; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800');
              return sendJson(200, { ok: true });
            }
            return sendJson(401, { error: 'Invalid 6-digit security code.' });
          }
          const validEmail = (process.env.ADMIN_EMAIL || 'grayss1994@gmail.com').trim().toLowerCase();
          const validPass = (process.env.ADMIN_PASSWORD || '').trim();
          const channel = body.channel === 'telegram' ? 'telegram' : 'email';
          if (validPass && String(body.email || '').trim().toLowerCase() === validEmail && body.password === validPass) {
            const otp = String(Math.floor(100000 + Math.random() * 900000));
            state.__local2faCode = otp;
            if (channel === 'email') {
              if (!process.env.RESEND_API_KEY) return sendJson(502, { error: 'RESEND_API_KEY missing in .env.local' });
              const r = await fetch('https://' + ['api', 'resend', 'com'].join('.') + '/emails', {
                method: 'POST',
                headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ from: 'Portfolio Security <onboarding@resend.dev>', to: [validEmail], subject: `Admin Security Code: ${otp}`, text: `Your 6-digit code is: ${otp}` }),
              });
              if (!r.ok) return sendJson(502, { error: `Resend error (${r.status})` });
            } else {
              const user = process.env.TELEGRAM_USER || '@DanteV91';
              const r = await fetch('https://' + ['api', 'callmebot', 'com'].join('.') + '/text.php?' + new URLSearchParams({ user, text: `Portfolio Admin 2FA Code: ${otp}` }).toString());
              if (!r.ok) return sendJson(502, { error: `Telegram error (${r.status})` });
            }
            return sendJson(200, { requires2fa: true, channel });
          }
          return sendJson(401, { error: 'Invalid admin email or password.' });
        }

        if (url.pathname === '/api/admin/logout') {
          res.setHeader('Set-Cookie', 'admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800');
          return sendJson(200, { ok: true });
        }

        if (url.pathname === '/api/admin/me') {
          return isAuthed ? sendJson(200, { authenticated: true }) : sendJson(401, { authenticated: false });
        }

        if (!isAuthed) return sendJson(401, { error: 'Unauthorized' });

        if (url.pathname === '/api/admin/credentials' && req.method === 'PUT') {
          const newEmail = String(body.adminEmail || '').trim().toLowerCase();
          const newPass = String(body.newPassword || '');
          const newTg = String(body.telegramUser || '').trim();
          if (!newEmail || !newEmail.includes('@')) return sendJson(400, { error: 'Valid email required.' });
          if (newPass && newPass.length < 8) return sendJson(400, { error: 'Password must be at least 8 characters.' });
          process.env.ADMIN_EMAIL = newEmail;
          if (newPass) process.env.ADMIN_PASSWORD = newPass;
          if (newTg) process.env.TELEGRAM_USER = newTg.startsWith('@') ? newTg : '@' + newTg;
          if (fs.existsSync('.env.local')) {
            let envTxt = fs.readFileSync('.env.local', 'utf8');
            envTxt = /^ADMIN_EMAIL=/m.test(envTxt) ? envTxt.replace(/^ADMIN_EMAIL=.*$/m, 'ADMIN_EMAIL=' + newEmail) : envTxt + '\nADMIN_EMAIL=' + newEmail;
            if (newPass) {
              envTxt = /^ADMIN_PASSWORD=/m.test(envTxt) ? envTxt.replace(/^ADMIN_PASSWORD=.*$/m, 'ADMIN_PASSWORD=' + newPass) : envTxt + '\nADMIN_PASSWORD=' + newPass;
            }
            if (newTg) {
              const fmtTg = newTg.startsWith('@') ? newTg : '@' + newTg;
              envTxt = /^TELEGRAM_USER=/m.test(envTxt) ? envTxt.replace(/^TELEGRAM_USER=.*$/m, 'TELEGRAM_USER=' + fmtTg) : envTxt + '\nTELEGRAM_USER=' + fmtTg;
            }
            fs.writeFileSync('.env.local', envTxt, 'utf8');
          }
          return sendJson(200, { ok: true });
        }

        if (url.pathname === '/api/admin/profile') {
          if (req.method === 'PUT') {
            store.revisions.unshift({ id: Date.now(), snapshotJson: structuredClone(store.profile), note: body.revisionNote || 'Saved profile', createdAt: new Date().toISOString() });
            store.profile = { ...store.profile, ...body };
            saveStore(store);
          }
          return sendJson(200, { profile: store.profile, revisions: store.revisions });
        }

        if (url.pathname === '/api/admin/projects') {
          if (req.method === 'POST') { store.projects.push({ ...body, id: Date.now() }); saveStore(store); }
          if (req.method === 'PUT') { store.projects = store.projects.map((p: { id: number }) => (p.id === body.id ? body : p)); saveStore(store); }
          if (req.method === 'DELETE') { const id = Number(url.searchParams.get('id')); store.projects = store.projects.filter((p: { id: number }) => p.id !== id); saveStore(store); }
          return sendJson(200, { projects: store.projects });
        }

        if (url.pathname === '/api/admin/experience') {
          if (req.method === 'POST') { store.experiences.push({ ...body, id: Date.now() }); saveStore(store); }
          if (req.method === 'PUT') { store.experiences = store.experiences.map((e: { id: number }) => (e.id === body.id ? body : e)); saveStore(store); }
          if (req.method === 'DELETE') { const id = Number(url.searchParams.get('id')); store.experiences = store.experiences.filter((e: { id: number }) => e.id !== id); saveStore(store); }
          return sendJson(200, { experiences: store.experiences });
        }

        if (url.pathname === '/api/admin/skills') {
          if (req.method === 'POST') { store.skills.push({ ...body, id: Date.now() }); saveStore(store); }
          if (req.method === 'PUT') { store.skills = store.skills.map((s: { id: number }) => (s.id === body.id ? body : s)); saveStore(store); }
          if (req.method === 'DELETE') { const id = Number(url.searchParams.get('id')); store.skills = store.skills.filter((s: { id: number }) => s.id !== id); saveStore(store); }
          return sendJson(200, { skills: store.skills });
        }

        if (url.pathname === '/api/admin/messages') {
          if (req.method === 'PATCH') { store.messages = store.messages.map((m: { id: number }) => (m.id === body.id ? { ...m, isRead: body.isRead } : m)); saveStore(store); }
          if (req.method === 'DELETE') { const id = Number(url.searchParams.get('id')); store.messages = store.messages.filter((m: { id: number }) => m.id !== id); saveStore(store); }
          return sendJson(200, { messages: store.messages });
        }

        if (url.pathname === '/api/admin/restore') {
          const id = Number(url.searchParams.get('id'));
          const rev = store.revisions.find((r: { id: number }) => r.id === id);
          if (rev) { store.profile = rev.snapshotJson; saveStore(store); }
          return sendJson(200, { profile: store.profile });
        }

        if (url.pathname === '/api/admin/upload' && req.method === 'POST') {
          const safeName = `${Date.now()}-${String(body.filename || 'file').replace(/[^a-zA-Z0-9._-]/g, '_')}`;
          const uploadDir = path.join(process.cwd(), 'public', 'uploads');
          fs.mkdirSync(uploadDir, { recursive: true });
          fs.writeFileSync(path.join(uploadDir, safeName), Buffer.from(String(body.dataBase64 || ''), 'base64'));
          return sendJson(200, { url: `/uploads/${safeName}` });
        }

        return sendJson(404, { error: 'Not found' });
      });
    },
  };
}

export default defineConfig({
  esbuild: { drop: ['console', 'debugger'], legalComments: 'none' },
  plugins: [react(), tailwindcss(), localApiPlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
    minify: 'esbuild',
    cssMinify: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router-dom)/, priority: 20 },
            { name: 'markdown-vendor', test: /node_modules[\\/](react-markdown|remark-gfm|unified|mdast|micromark|hast)/, priority: 15 },
            { name: 'vendor', test: /node_modules/, priority: 10 },
          ],
        },
      },
    },
  },
});

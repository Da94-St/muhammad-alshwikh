import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { SiteBackground } from '../components/layout/SiteBackground';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { PhoenixMark } from '../components/icons/PhoenixMark';
import { GlassButton } from '../components/glass/GlassButton';
import { usePortfolio } from '../context/PortfolioContext';
import { AdminWorkspace } from '../components/admin/AdminWorkspace';

export default function AdminPage() {
  const { refresh } = usePortfolio();
  const [authState, setAuthState] = useState<'checking' | 'guest' | 'verify2fa' | 'authed'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [channel, setChannel] = useState<'email' | 'telegram'>('email');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLogout = useCallback(async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setPassword(''); setOtpCode(''); setAuthState('guest');
  }, []);

  useEffect(() => { fetch('/api/admin/me').then((r) => r.json()).then((d: { authenticated?: boolean; email?: string }) => setAuthState(d.authenticated || d.email ? 'authed' : 'guest')).catch(() => setAuthState('guest')); }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, channel }) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; requires2fa?: boolean; error?: string };
      if (res.ok && data.requires2fa) setAuthState('verify2fa');
      else if (res.ok && data.ok) setAuthState('authed');
      else setError(data.error ?? 'Invalid admin credentials.');
    } catch { setError('Connection error.'); } finally { setSubmitting(false); }
  }

  async function handleVerify2FA(e: FormEvent) {
    e.preventDefault(); setError(''); setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: otpCode.trim() }) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) { setOtpCode(''); setAuthState('authed'); }
      else setError(data.error ?? 'Invalid verification code.');
    } catch { setError('Verification failed.'); } finally { setSubmitting(false); }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteBackground /><div className="relative z-20"><Navbar /></div>
      <main className="relative z-10 flex-1 flex flex-col justify-center py-10">
        {authState === 'checking' && <div className="mx-auto w-[92vw] max-w-[440px] glass rounded-3xl p-10 text-center"><div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-cyan-500 border-t-transparent" /></div>}
        {authState === 'guest' && (
          <div className="mx-auto w-[92vw] max-w-[460px]">
            <form onSubmit={handleLogin} name="admin-login" autoComplete="on" className="admin-login-card rounded-3xl p-8 sm:p-10 space-y-6">
              <div className="flex flex-col items-center text-center"><PhoenixMark size={128} alt="Phoenix" /><h1 className="hero-brand-gradient mt-2 text-3xl font-black">Command Center</h1></div>
              <div className="space-y-4">
                <div><span className="mb-1.5 block text-md font-extrabold text-[var(--color-ink)]">Admin Email</span><input type="email" name="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@domain.com" className="glass-input px-4 py-3 text-base" /></div>
                <div><span className="mb-1.5 block text-md font-extrabold text-[var(--color-ink)]">Password</span><div className="relative"><input type={showPass ? 'text' : 'password'} name="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="glass-input py-3 pl-4 pr-12 text-base" /><button type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? 'Hide password' : 'Show password'} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-dim)] hover:text-[var(--color-ink)] transition-colors">{showPass ? (<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>) : (<svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>)}</button></div></div>
                <div><span className="mb-2 block text-md font-extrabold text-[var(--color-ink)]">Send Code Via</span><div className="grid grid-cols-2 gap-3"><GlassButton type="button" variant={channel === 'email' ? 'crimson' : 'gray'} size="md" wide onClick={() => setChannel('email')}>Email</GlassButton><GlassButton type="button" variant={channel === 'telegram' ? 'brand' : 'gray'} size="md" wide onClick={() => setChannel('telegram')}>Telegram</GlassButton></div></div>
              </div>
              {error && <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-600">{error}</div>}
              <GlassButton type="submit" variant="black" size="md" wide disabled={submitting}>{submitting ? 'Sending...' : 'Send 6-Digit Code →'}</GlassButton>
            </form>
          </div>
        )}
        {authState === 'verify2fa' && (
          <div className="mx-auto w-[92vw] max-w-[460px]">
            <form onSubmit={handleVerify2FA} className="admin-login-card rounded-3xl p-8 sm:p-10 space-y-6">
              <div className="text-center"><h1 className="hero-brand-gradient text-3xl font-black">Verify Identity</h1><p className="mt-1.5 text-sm text-[var(--color-dim)]">Enter the 6-digit code sent via {channel === 'telegram' ? 'Telegram' : 'Email'}.</p></div>
              <input type="text" inputMode="numeric" maxLength={6} required value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" className="glass-input px-4 py-3.5 text-center font-mono text-2xl font-black tracking-[0.4em]" />
              {error && <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-600">{error}</div>}
              <div className="space-y-3"><GlassButton type="submit" variant="black" size="md" wide disabled={submitting || otpCode.length !== 6}>Unlock Command Center</GlassButton><GlassButton type="button" variant="gray" size="md" wide onClick={() => setAuthState('guest')}>← Back</GlassButton></div>
            </form>
          </div>
        )}
        {authState === 'authed' && <AdminWorkspace onLogout={handleLogout} onSaved={refresh} />}
      </main>
      <div className="relative z-10"><Footer /></div>
    </div>
  );
}

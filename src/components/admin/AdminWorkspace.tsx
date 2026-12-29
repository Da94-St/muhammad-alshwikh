import { useCallback, useEffect, useState } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { PhoenixMark } from '../icons/PhoenixMark';
import { TabProfile } from './TabProfile';
import { TabProjects } from './TabProjects';
import { TabExperienceSkills } from './TabExperienceSkills';
import { TabFooterInbox } from './TabFooterInbox';
import { TabContact } from './TabContact';
import { TabAbout } from './TabAbout';
import { SEED_PORTFOLIO, type SeedPortfolioData } from '../../data/seedData';

type TabKey = 'profile' | 'about' | 'projects' | 'experience' | 'skills' | 'contact' | 'footer' | 'inbox';

const TABS: Array<{ key: TabKey; label: string; desc: string }> = [
  { key: 'profile', label: 'Identity & CV', desc: 'Bio, stats & PDF resume' },
  { key: 'about', label: 'About Page', desc: 'Headings, bio & languages' },
  { key: 'projects', label: 'Projects Lab', desc: 'Case studies & WebP media' },
  { key: 'experience', label: 'Timeline', desc: 'Work, education & certs' },
  { key: 'skills', label: 'Skills Matrix', desc: 'Proficiency & categories' },
  { key: 'contact', label: 'Contact Page', desc: 'Headings, channels & topics' },
  { key: 'footer', label: 'Footer & Links', desc: 'Social orbs & contacts' },
  { key: 'inbox', label: 'Inbox & Controls', desc: 'Messages, visibility & restore' },
];

export function AdminWorkspace({ onLogout, onSaved }: { onLogout: () => void; onSaved: () => Promise<void> }) {
  const [tab, setTab] = useState<TabKey>('profile');
  const [profile, setProfile] = useState<SeedPortfolioData['profile']>(SEED_PORTFOLIO.profile);
  const [revisions, setRevisions] = useState<Array<{ id: number; note: string; createdAt: string }>>([]);
  const [projects, setProjects] = useState<SeedPortfolioData['projects']>(SEED_PORTFOLIO.projects);
  const [experiences, setExperiences] = useState<SeedPortfolioData['experiences']>(SEED_PORTFOLIO.experiences);
  const [skills, setSkills] = useState<SeedPortfolioData['skills']>(SEED_PORTFOLIO.skills);
  const [messages, setMessages] = useState<Array<{ id: number; name: string; email: string; topic: string; message: string; isRead: boolean; createdAt: string }>>([]);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3500);
  }, []);

  const loadAll = useCallback(async () => {
    const [pRes, prRes, eRes, sRes, mRes] = await Promise.all([
      fetch('/api/admin/profile'),
      fetch('/api/admin/projects'),
      fetch('/api/admin/experience'),
      fetch('/api/admin/skills'),
      fetch('/api/admin/messages'),
    ]);
    if (pRes.ok) { const d = await pRes.json(); if (d.profile) setProfile(d.profile); if (d.revisions) setRevisions(d.revisions); }
    if (prRes.ok) { const d = await prRes.json(); if (d.projects) setProjects(d.projects); }
    if (eRes.ok) { const d = await eRes.json(); if (d.experiences) setExperiences(d.experiences); }
    if (sRes.ok) { const d = await sRes.json(); if (d.skills) setSkills(d.skills); }
    if (mRes.ok) { const d = await mRes.json(); if (d.messages) setMessages(d.messages); }
    await onSaved();
  }, [onSaved]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAll());
  }, [loadAll]);

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const publishedCount = projects.filter((p) => p.published).length;

  return (
    <div className="mx-auto w-[95vw] max-w-[1440px] space-y-5 overflow-x-clip sm:space-y-6">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-[9999] flex items-center gap-3 rounded-2xl border border-emerald-500/45 bg-white/95 px-5 py-3.5 text-base font-extrabold text-slate-900 shadow-[0_18px_45px_rgba(15,23,42,0.22)] backdrop-blur-xl dark:border-emerald-400/45 dark:bg-slate-900/95 dark:text-white"
        >
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-md font-black text-white">
            ✓
          </span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast('')}
            className="ml-2 text-md font-bold text-slate-400 hover:text-slate-700 dark:hover:text-white"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:px-8 sm:py-5">
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="shrink-0"><PhoenixMark size={44} alt="" className="h-11 w-11" /></div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-black tracking-tight text-[var(--color-ink)]">Command Center</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                <span className="online-heartbeat-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                LIVE
              </span>
            </div>
            <p className="text-md font-medium text-[var(--color-dim)]">Portfolio Content &amp; Telemetry Workspace</p>
          </div>
        </div>
        <div className="w-full sm:w-auto"><GlassButton type="button" variant="crimson" size="md" wide onClick={onLogout}>Logout</GlassButton></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`button-wrap button-wrap--wide button-wrap--kpi ${tab === 'projects' ? 'button-wrap--kpi--active' : ''}`} style={{ '--kpi-rgb': '6, 182, 212' } as React.CSSProperties}>
          <button type="button" onClick={() => setTab('projects')} className="glass-spec-btn glass-kpi-btn">
            <div className="glass-kpi-inner">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xl font-extrabold tracking-tight text-[var(--color-ink)]">Published Projects</p>
                <em className="not-italic kpi-arrow-pill">↗</em>
              </div>
              <p className="mt-2.5 text-4xl font-black text-[var(--color-ink)]">
                {publishedCount} <em className="not-italic text-lg font-bold text-[var(--color-dim)]">/ {projects.length}</em>
              </p>
            </div>
          </button>
          <div className="button-shadow" aria-hidden="true" />
        </div>

        <div className={`button-wrap button-wrap--wide button-wrap--kpi ${tab === 'experience' ? 'button-wrap--kpi--active' : ''}`} style={{ '--kpi-rgb': '139, 92, 246' } as React.CSSProperties}>
          <button type="button" onClick={() => setTab('experience')} className="glass-spec-btn glass-kpi-btn">
            <div className="glass-kpi-inner">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xl font-extrabold tracking-tight text-[var(--color-ink)]">Timeline Entries</p>
                <em className="not-italic kpi-arrow-pill">↗</em>
              </div>
              <p className="mt-2.5 text-4xl font-black text-[var(--color-ink)]">{experiences.length}</p>
            </div>
          </button>
          <div className="button-shadow" aria-hidden="true" />
        </div>

        <div className={`button-wrap button-wrap--wide button-wrap--kpi ${tab === 'skills' ? 'button-wrap--kpi--active' : ''}`} style={{ '--kpi-rgb': '20, 184, 166' } as React.CSSProperties}>
          <button type="button" onClick={() => setTab('skills')} className="glass-spec-btn glass-kpi-btn">
            <div className="glass-kpi-inner">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xl font-extrabold tracking-tight text-[var(--color-ink)]">Skills Indexed</p>
                <em className="not-italic kpi-arrow-pill">↗</em>
              </div>
              <p className="mt-2.5 text-4xl font-black text-[var(--color-ink)]">{skills.length}</p>
            </div>
          </button>
          <div className="button-shadow" aria-hidden="true" />
        </div>

        <div className={`button-wrap button-wrap--wide button-wrap--kpi ${tab === 'inbox' ? 'button-wrap--kpi--active' : ''}`} style={{ '--kpi-rgb': '245, 158, 11' } as React.CSSProperties}>
          <button type="button" onClick={() => setTab('inbox')} className="glass-spec-btn glass-kpi-btn">
            <div className="glass-kpi-inner">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xl font-extrabold tracking-tight text-[var(--color-ink)]">Unread Inbox</p>
                <em className="not-italic kpi-arrow-pill">↗</em>
              </div>
              <p className="mt-2.5 text-4xl font-black text-sky-700 dark:text-cyan-400">
                {unreadCount} <em className="not-italic text-lg font-bold text-[var(--color-dim)]">/ {messages.length}</em>
              </p>
            </div>
          </button>
          <div className="button-shadow" aria-hidden="true" />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass grid grid-cols-2 gap-2 rounded-3xl p-3.5 sm:grid-cols-4 sm:p-4 lg:sticky lg:top-6 lg:grid-cols-1 lg:gap-0 lg:space-y-2">
          {TABS.map((t) => {
            const active = tab === t.key;
            const badge = t.key === 'inbox' && unreadCount > 0 ? unreadCount : null;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`admin-tab-btn w-full rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-left ${active ? 'admin-tab-btn--active' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="admin-tab-title text-md font-extrabold text-[var(--color-ink)]">
                    {t.label}
                  </span>
                  {badge !== null && (
                    <span className="rounded-full bg-cyan-500 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="admin-tab-desc mt-0.5 text-sm font-semibold text-[var(--color-dim)]">{t.desc}</p>
              </button>
            );
          })}
        </aside>

        <div className="min-w-0">
          {tab === 'profile' && <TabProfile profile={profile} setProfile={setProfile} onReload={loadAll} notify={notify} />}
          {tab === 'about' && <TabAbout profile={profile} setProfile={setProfile} onReload={loadAll} notify={notify} />}
          {tab === 'projects' && <TabProjects projects={projects} onReload={loadAll} notify={notify} />}
          {(tab === 'experience' || tab === 'skills') && (
            <TabExperienceSkills mode={tab} experiences={experiences} skills={skills} onReload={loadAll} notify={notify} />
          )}
          {tab === 'contact' && <TabContact profile={profile} setProfile={setProfile} onReload={loadAll} notify={notify} />}
          {(tab === 'footer' || tab === 'inbox') && (
            <TabFooterInbox mode={tab} profile={profile} setProfile={setProfile} messages={messages} revisions={revisions} onReload={loadAll} notify={notify} />
          )}
        </div>
      </div>
    </div>
  );
}

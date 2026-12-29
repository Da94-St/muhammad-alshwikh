import { useState, type FormEvent } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { DEFAULT_ABOUT_CONFIG, type SeedPortfolioData } from '../../data/seedData';

interface Props {
  profile: SeedPortfolioData['profile'];
  setProfile: (p: SeedPortfolioData['profile']) => void;
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}

export function TabAbout({ profile, setProfile, onReload, notify }: Props) {
  const [saving, setSaving] = useState(false);
  const cfg = { ...DEFAULT_ABOUT_CONFIG, ...(profile.aboutConfigJson ?? {}) };

  function updateCfg(patch: Partial<typeof DEFAULT_ABOUT_CONFIG>) {
    setProfile({ ...profile, aboutConfigJson: { ...cfg, ...patch } });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, aboutConfigJson: cfg, revisionNote: 'Updated About page content' }),
      });
      if (res.ok) { await onReload(); notify('About page content saved!'); }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="border-b border-[var(--color-line)] pb-4">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">About Page Headings &amp; Overview</h2>
          <p className="mt-1 text-md font-medium text-[var(--color-dim)]">Customize all section eyebrows, titles, and your executive summary on /about.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Profile Eyebrow</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.profileEyebrow} onChange={(e) => updateCfg({ profileEyebrow: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Profile Section Title</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.profileTitle} onChange={(e) => updateCfg({ profileTitle: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Skills Eyebrow</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.skillsEyebrow} onChange={(e) => updateCfg({ skillsEyebrow: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Skills Section Title</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.skillsTitle} onChange={(e) => updateCfg({ skillsTitle: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Track Record Eyebrow</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.trackEyebrow} onChange={(e) => updateCfg({ trackEyebrow: e.target.value })} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Track Record Title</span>
            <input className="glass-input w-full min-w-0 px-4 py-3" value={cfg.trackTitle} onChange={(e) => updateCfg({ trackTitle: e.target.value })} />
          </div>
        </div>

        <div>
          <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">About Bio Paragraph</span>
          <textarea rows={3} className="glass-input w-full min-w-0 px-4 py-3" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
        </div>
      </div>

      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Multilingual Fluency</h2>
            <p className="mt-1 text-md font-medium text-[var(--color-dim)]">Add, edit, or remove spoken languages and proficiency levels (1–5 dots).</p>
          </div>
          <GlassButton
            type="button"
            variant="teal"
            size="md"
            onClick={() => updateCfg({ languages: [...cfg.languages, { name: 'French', level: 'Conversational', dots: 3 }] })}
          >
            + Add Language
          </GlassButton>
        </div>

        <div className="space-y-3">
          {cfg.languages.map((lang, idx) => (
            <div key={idx} className="glass-panel grid items-center gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_1.4fr_110px_auto]">
              <input
                className="glass-input px-4 py-2.5 font-bold"
                value={lang.name}
                onChange={(e) => {
                  const next = [...cfg.languages];
                  next[idx] = { ...lang, name: e.target.value };
                  updateCfg({ languages: next });
                }}
              />
              <input
                className="glass-input w-full min-w-0 px-4 py-2.5"
                value={lang.level}
                onChange={(e) => {
                  const next = [...cfg.languages];
                  next[idx] = { ...lang, level: e.target.value };
                  updateCfg({ languages: next });
                }}
              />
              <input
                type="number"
                min={1}
                max={5}
                className="glass-input px-3 py-2.5 text-center font-mono font-bold"
                value={lang.dots}
                onChange={(e) => {
                  const next = [...cfg.languages];
                  next[idx] = { ...lang, dots: Math.min(5, Math.max(1, Number(e.target.value))) };
                  updateCfg({ languages: next });
                }}
              />
              <GlassButton
                type="button"
                variant="crimson"
                size="md"
                onClick={() => updateCfg({ languages: cfg.languages.filter((_, i) => i !== idx) })}
               wide>Remove</GlassButton>
            </div>
          ))}
        </div>

        <GlassButton type="submit" variant="brand" size="md" disabled={saving}>
          {saving ? 'Saving...' : 'Save About Page'}
        </GlassButton>
      </div>
    </form>
  );
}

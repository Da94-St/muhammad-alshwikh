import { useState, type FormEvent } from 'react';
import { GlassButton, type GlassButtonVariant } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { DEFAULT_CONTACT_CONFIG, type SeedPortfolioData } from '../../data/seedData';

const VARIANT_OPTIONS = [
  { value: 'brand', label: 'Cyan / Brand' },
  { value: 'purple', label: 'Violet / Purple' },
  { value: 'teal', label: 'Emerald / Teal' },
  { value: 'amber', label: 'Amber / Gold' },
  { value: 'crimson', label: 'Crimson / Rose' },
];

interface Props {
  profile: SeedPortfolioData['profile'];
  setProfile: (p: SeedPortfolioData['profile']) => void;
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}

export function TabContact({ profile, setProfile, onReload, notify }: Props) {
  const [saving, setSaving] = useState(false);
  const cfg = { ...DEFAULT_CONTACT_CONFIG, ...(profile.contactConfigJson ?? {}) };

  function updateCfg(patch: Partial<typeof DEFAULT_CONTACT_CONFIG>) {
    setProfile({ ...profile, contactConfigJson: { ...cfg, ...patch } });
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, contactConfigJson: cfg, revisionNote: 'Updated Contact page content' }),
      });
      if (res.ok) { await onReload(); notify('Contact page content published!'); }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="border-b border-[var(--color-line)] pb-4">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Contact Page Header &amp; Channels</h2>
          <p className="text-base font-medium text-[var(--color-dim)]">Customize all headings, availability badge, and social card subtitles on /contact.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Page Eyebrow</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.eyebrow} onChange={(e) => updateCfg({ eyebrow: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Page Main Title</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.title} onChange={(e) => updateCfg({ title: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Response Badge</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.responseBadge} onChange={(e) => updateCfg({ responseBadge: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Location Badge</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.locationBadge ?? profile.location} onChange={(e) => { updateCfg({ locationBadge: e.target.value }); setProfile({ ...profile, location: e.target.value, contactConfigJson: { ...cfg, locationBadge: e.target.value } }); }} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Channels Card Title</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.channelsHeading} onChange={(e) => updateCfg({ channelsHeading: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Direct Email Label</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.directEmailLabel} onChange={(e) => updateCfg({ directEmailLabel: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Channels Intro Paragraph</span>
            <textarea rows={2} className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.channelsDescription} onChange={(e) => updateCfg({ channelsDescription: e.target.value })} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">WhatsApp Subtitle</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.whatsappSub} onChange={(e) => updateCfg({ whatsappSub: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Telegram Subtitle</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.telegramSub} onChange={(e) => updateCfg({ telegramSub: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">LinkedIn Subtitle</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.linkedinSub} onChange={(e) => updateCfg({ linkedinSub: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">GitHub Subtitle</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.githubSub} onChange={(e) => updateCfg({ githubSub: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
          <div>
            <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Project Brief Form &amp; Focus Topics</h2>
            <p className="text-base font-medium text-[var(--color-dim)]">Edit the right-hand form heading, subtitle, and clickable topic buttons.</p>
          </div>
          <GlassButton
            type="button"
            variant="teal"
            size="md"
            onClick={() => updateCfg({ topics: [...cfg.topics, { label: 'New Topic', activeVariant: 'brand' }] })}
          >
            + Add Topic
          </GlassButton>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Form Heading</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.formHeading} onChange={(e) => updateCfg({ formHeading: e.target.value })} />
          </div>
          <div>
            <span className="mb-1.5 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Form Subtitle</span>
            <input className="glass-input w-full min-w-0 px-4 py-2.5" value={cfg.formSubtitle} onChange={(e) => updateCfg({ formSubtitle: e.target.value })} />
          </div>
        </div>

        <div className="space-y-3">
          {cfg.topics.map((t, i) => (
            <div key={i} className="glass-panel grid items-center gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_200px_auto]">
              <input
                className="glass-input px-4 py-2.5 font-semibold"
                value={t.label}
                onChange={(e) => {
                  const next = [...cfg.topics];
                  next[i] = { ...t, label: e.target.value };
                  updateCfg({ topics: next });
                }}
              />
              <GlassSelect
                value={t.activeVariant}
                options={VARIANT_OPTIONS}
                onChange={(val) => {
                  const next = [...cfg.topics];
                  next[i] = { ...t, activeVariant: val as GlassButtonVariant };
                  updateCfg({ topics: next });
                }}
              />
              <GlassButton
                type="button"
                variant="crimson"
                size="md"
                onClick={() => updateCfg({ topics: cfg.topics.filter((_, idx) => idx !== i) })}
               wide>Remove</GlassButton>
            </div>
          ))}
        </div>

        <GlassButton type="submit" variant="brand" size="md" disabled={saving}>
          {saving ? 'Saving...' : 'Save Contact Page'}
        </GlassButton>
      </div>
    </form>
  );
}

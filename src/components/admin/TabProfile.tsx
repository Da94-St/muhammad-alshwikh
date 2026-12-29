import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { fileToBase64 } from '../../lib/webp';
import type { SeedPortfolioData } from '../../data/seedData';

interface Props {
  profile: SeedPortfolioData['profile'];
  setProfile: (p: SeedPortfolioData['profile']) => void;
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}

export function TabProfile({ profile, setProfile, onReload, notify }: Props) {
  const [saving, setSaving] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const cvInputRef = useRef<HTMLInputElement | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...profile, revisionNote: 'Updated Identity & Hero settings' }),
      });
      if (res.ok) { await onReload(); notify('Identity & Hero settings published!'); }
    } finally { setSaving(false); }
  }

  async function handleCvUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCv(true);
    try {
      const dataBase64 = await fileToBase64(file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: file.name, contentType: file.type || 'application/pdf', dataBase64 }),
      });
      if (res.ok) {
        const { url } = (await res.json()) as { url: string };
        setProfile({ ...profile, resumeUrl: url });
        notify('PDF Resume uploaded! Click Save Changes to publish.');
      }
    } finally { setUploadingCv(false); }
  }

  return (
    <form onSubmit={handleSave} className="glass rounded-3xl p-5 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Identity, Hero &amp; Resume</h2>
          <p className="text-base font-medium text-[var(--color-dim)]">Control your primary hero headline, availability pill, bio, and downloadable CV.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <span className="online-heartbeat-dot h-2 w-2 rounded-full bg-emerald-400" />
          {profile.availabilityText}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Full Name</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.fullName} onChange={(e) => setProfile({ ...profile, fullName: e.target.value })} />
        </div>
        <div>
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Availability Status</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.availabilityText} onChange={(e) => setProfile({ ...profile, availabilityText: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Role Headline</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Hero Subheadline</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.subheadline} onChange={(e) => setProfile({ ...profile, subheadline: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Executive Bio</label>
          <textarea rows={4} className="glass-input w-full min-w-0 px-4 py-3" value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
        </div>
        <div>
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Contact Email</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
        </div>
        <div>
          <label className="mb-2 block text-md font-bold text-shadow-md tracking-tight text-[var(--color-ink)]">Location</label>
          <input className="glass-input w-full min-w-0 px-4 py-3" value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
        </div>
      </div>

      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <p className="font-bold text-[var(--color-ink)]">Resume / CV Document (PDF)</p>
          <p className="font-mono text-sm font-medium text-[var(--color-dim)]">Active file: {profile.resumeUrl}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <GlassButton variant="teal" size="md" href={profile.resumeUrl} target="_blank" rel="noopener noreferrer">
            Preview PDF ↗
          </GlassButton>
          <GlassButton type="button" variant="purple" size="md" disabled={uploadingCv} onClick={() => cvInputRef.current?.click()}>
            {uploadingCv ? 'Uploading PDF...' : 'Upload Replacement PDF'}
          </GlassButton>
          <input ref={cvInputRef} type="file" accept="application/pdf" className="hidden" onChange={handleCvUpload} />
        </div>
      </div>

      <div className="pt-2">
        <GlassButton type="submit" variant="brand" size="md" disabled={saving}>
          {saving ? 'Publishing...' : 'Save Changes'}
        </GlassButton>
      </div>
    </form>
  );
}

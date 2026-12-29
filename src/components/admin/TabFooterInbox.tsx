import { useState, type FormEvent } from 'react';
import { GlassButton } from '../glass/GlassButton';
import { GlassSelect } from '../glass/GlassSelect';
import { GlassCheckbox } from '../glass/GlassCheckbox';
import type { SeedPortfolioData } from '../../data/seedData';

const SOCIAL_PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'github', label: 'GitHub' },
  { value: 'kaggle', label: 'Kaggle' },
  { value: 'x', label: 'X / Twitter' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'telegram', label: 'Telegram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'discord', label: 'Discord' },
  { value: 'email', label: 'Email' },
  { value: 'custom', label: 'Custom URL' },
];

interface Props {
  mode: 'footer' | 'inbox';
  profile: SeedPortfolioData['profile'];
  setProfile: (p: SeedPortfolioData['profile']) => void;
  messages: Array<{ id: number; name: string; email: string; topic: string; message: string; isRead: boolean; createdAt: string }>;
  revisions: Array<{ id: number; note: string; createdAt: string }>;
  onReload: () => Promise<void>;
  notify: (msg: string) => void;
}

export function TabFooterInbox({ mode, profile, setProfile, messages, revisions, onReload, notify }: Props) {
  const [adminEmail, setAdminEmail] = useState(profile.email || 'grayss1994@gmail.com');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [telegramUser, setTelegramUser] = useState('@DanteV91');
  const [savingCreds, setSavingCreds] = useState(false);

  async function saveCredentials(e: FormEvent) {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      notify('Passwords do not match!');
      return;
    }
    setSavingCreds(true);
    try {
      const res = await fetch('/api/admin/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, newPassword, telegramUser }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setNewPassword('');
        setConfirmPassword('');
        notify('Admin email, password & 2FA handle updated!');
      } else {
        notify(data.error || 'Could not update credentials.');
      }
    } finally { setSavingCreds(false); }
  }
  async function saveProfileSettings(note: string) {
    const res = await fetch('/api/admin/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...profile, revisionNote: note }),
    });
    if (res.ok) { await onReload(); notify(`${note} saved!`); }
  }

  async function toggleRead(id: number, isRead: boolean) {
    const res = await fetch('/api/admin/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isRead }),
    });
    if (res.ok) { await onReload(); notify(isRead ? 'Marked as read.' : 'Marked as unread.'); }
  }

  async function deleteMsg(id: number) {
    const res = await fetch(`/api/admin/messages?id=${id}`, { method: 'DELETE' });
    if (res.ok) { await onReload(); notify('Message deleted.'); }
  }

  async function restoreRevision(id: number) {
    const res = await fetch(`/api/admin/restore?id=${id}`, { method: 'POST' });
    if (res.ok) { await onReload(); notify(`Restored snapshot #${id}!`); }
  }

  if (mode === 'footer') {
    return (
      <div className="glass rounded-3xl p-5 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] pb-4">
          <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Dynamic Footer &amp; Social Accounts</h2>
          <GlassButton
            type="button"
            variant="teal"
            size="md"
            onClick={() => setProfile({
              ...profile,
              footerLinksJson: [...profile.footerLinksJson, { id: String(Date.now()), platform: 'custom', label: 'New Link', url: 'https://' }],
            })}
          >
            + Add Social Link
          </GlassButton>
        </div>

        <div className="space-y-3">
          {profile.footerLinksJson.map((link, idx) => (
            <div key={link.id} className="glass-panel grid items-center gap-3 rounded-2xl p-4 xl:grid-cols-[175px_1fr_1.6fr_auto]">
              <GlassSelect
                value={link.platform}
                options={SOCIAL_PLATFORMS}
                onChange={(val) => {
                  const next = [...profile.footerLinksJson];
                  next[idx] = { ...link, platform: val };
                  setProfile({ ...profile, footerLinksJson: next });
                }}
              />
              <input
                className="glass-input px-3.5 py-2.5 text-md"
                value={link.label}
                onChange={(e) => {
                  const next = [...profile.footerLinksJson];
                  next[idx] = { ...link, label: e.target.value };
                  setProfile({ ...profile, footerLinksJson: next });
                }}
              />
              <input
                className="glass-input px-3.5 py-2.5 text-md"
                value={link.url}
                onChange={(e) => {
                  const next = [...profile.footerLinksJson];
                  next[idx] = { ...link, url: e.target.value };
                  setProfile({ ...profile, footerLinksJson: next });
                }}
              />
              <GlassButton
                type="button"
                variant="crimson"
                size="md"
                onClick={() => setProfile({ ...profile, footerLinksJson: profile.footerLinksJson.filter((_, i) => i !== idx) })}
                wide
              >
                Remove
              </GlassButton>
            </div>
          ))}
        </div>

        <GlassButton type="button" variant="brand" size="md" onClick={() => saveProfileSettings('Updated footer & social links')}>
          Save Social Links
        </GlassButton>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="glass rounded-3xl p-5 sm:p-8 space-y-4">
        <h2 className="text-2xl font-extrabold text-[var(--color-ink)]">Contact Inbox ({messages.length})</h2>
        {messages.length === 0 ? (
          <p className="text-lg font-medium text-[var(--color-dim)]">No visitor messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="glass-panel rounded-2xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-[var(--color-ink)]">
                    {m.name} <span className=" text-md font-medium text-[var(--color-dim)]">({m.email})</span>
                  </p>
                  <span className="rounded-full border border-cyan-500/40 bg-cyan-500/15 px-3 py-0.5 font-mono text-xs font-bold text-sky-900 dark:text-cyan-300">
                    {m.topic}
                  </span>
                </div>
                <p className="text-md font-medium text-[var(--color-dim)]">{m.message}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <GlassButton type="button" variant={m.isRead ? 'gray' : 'teal'} size="md" onClick={() => toggleRead(m.id, !m.isRead)}>
                    {m.isRead ? 'Mark Unread' : 'Mark Read'}
                  </GlassButton>
                  <GlassButton type="button" variant="brand" size="md" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.topic)}`}>
                    Reply Email ↗
                  </GlassButton>
                  <GlassButton type="button" variant="crimson" size="md" onClick={() => deleteMsg(m.id)}>Delete</GlassButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <form onSubmit={saveCredentials} className="glass rounded-3xl p-5 sm:p-8 space-y-4">
          <div className="border-b border-[var(--color-line)] pb-3">
            <h2 className="text-xl font-extrabold text-[var(--color-ink)]">Admin Login &amp; 2FA Credentials</h2>
            <p className="mt-1 text-md font-medium text-[var(--color-dim)]">Update your login email, password, or Telegram handle.</p>
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Admin Login Email</span>
            <input type="email" required className="glass-input w-full min-w-0 px-4 py-2.5" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">New Password (min 8 chars)</span>
            <input type="password" autoComplete="new-password" placeholder="Leave blank to keep current" className="glass-input w-full min-w-0 px-4 py-2.5" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Confirm New Password</span>
            <input type="password" autoComplete="new-password" placeholder="Repeat new password" className="glass-input w-full min-w-0 px-4 py-2.5" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>
          <div>
            <span className="mb-2 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">2FA Telegram Username</span>
            <input placeholder="@DanteV91" className="glass-input w-full min-w-0 px-4 py-2.5" value={telegramUser} onChange={(e) => setTelegramUser(e.target.value)} />
          </div>
          <GlassButton type="submit" variant="black" size="md" wide disabled={savingCreds}>
            {savingCreds ? 'Updating...' : 'Update Credentials'}
          </GlassButton>
        </form>

        <div className="glass rounded-3xl p-5 sm:p-8 space-y-4">
          <h2 className="text-xl font-extrabold text-[var(--color-ink)]">Section Visibility</h2>
          {(['hero', 'projects', 'skills', 'experience', 'contact'] as const).map((sec) => (
            <div key={sec} className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3">
              <span className="text-base font-bold capitalize text-[var(--color-ink)]">{sec} Section</span>
              <GlassCheckbox
                checked={profile.sectionVisibilityJson[sec] !== false}
                onChange={(val) => setProfile({
                  ...profile,
                  sectionVisibilityJson: { ...profile.sectionVisibilityJson, [sec]: val },
                })}
              />
            </div>
          ))}
          <GlassButton type="button" variant="brand" size="md" onClick={() => saveProfileSettings('Updated section visibility')}>
            Save Visibility
          </GlassButton>
        </div>

        <div className="glass rounded-3xl p-5 sm:p-8 space-y-3">
          <h2 className="text-xl font-extrabold text-[var(--color-ink)]">Configuration Rollback</h2>
          {revisions.length === 0 ? (
            <p className="text-md font-medium text-[var(--color-dim)]">Snapshots appear here automatically whenever you save profile settings.</p>
          ) : (
            revisions.map((r) => (
              <div key={r.id} className="glass-panel flex items-center justify-between gap-2 rounded-2xl p-3">
                <div>
                  <p className="text-md font-bold text-[var(--color-ink)]">#{r.id} — {r.note}</p>
                  <p className="font-mono text-base font-medium text-[var(--color-dim)]">{new Date(r.createdAt).toLocaleString()}</p>
                </div>
                <GlassButton type="button" variant="amber" size="md" onClick={() => restoreRevision(r.id)}>Restore</GlassButton>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

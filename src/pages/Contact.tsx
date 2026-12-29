import { useState, type FormEvent } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolio } from '../context/PortfolioContext';
import { Section } from '../components/layout/Section';
import { GlassButton, type GlassButtonVariant } from '../components/glass/GlassButton';
import { DEFAULT_CONTACT_CONFIG } from '../data/seedData';
import { PLATFORM_STYLES, resolvePlatform, SocialPlatformIcon } from '../components/icons/SocialIconResolver';

export default function Contact() {
  usePageMeta({ title: 'Contact', description: 'Reach out for AI engineering, LLM/RAG pipelines, or full-stack development.' });
  const { data } = usePortfolio();
  const { profile } = data;
  const cfg = { ...DEFAULT_CONTACT_CONFIG, ...(profile.contactConfigJson ?? {}) };
  const topics = cfg.topics.length > 0 ? cfg.topics : DEFAULT_CONTACT_CONFIG.topics;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(topics[0]?.label ?? 'AI / RAG System');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle');

  const whatsappLink = profile.footerLinksJson.find((l) => l.platform === 'whatsapp')?.url ?? 'https://wa.me';

  function handleCopyEmail() {
    void navigator.clipboard?.writeText(profile.email);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setStatus('idle');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });
      if (res.ok) { setStatus('sent'); setName(''); setEmail(''); setMessage(''); }
      else { setStatus('error'); }
    } catch { setStatus('error'); }
    finally { setSending(false); }
  }
  return (
    <Section eyebrow={cfg.eyebrow} title={cfg.title}>
      <div className="grid items-stretch gap-8 lg:grid-cols-2">
        <div className="glass flex flex-col justify-between rounded-3xl p-7 sm:p-10">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300">
                <span className="online-heartbeat-dot h-2.5 w-2.5 rounded-full bg-emerald-400" />
                {cfg.responseBadge}
              </div>
              <span className="font-mono text-md font-bold uppercase tracking-wider text-[var(--color-dim)]">{cfg.locationBadge || profile.location}</span>
            </div>
            <div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--color-ink)]">{cfg.channelsHeading}</h3>
              <p className="mt-2 text-base leading-relaxed text-[var(--color-dim)]">Message me directly on WhatsApp, Telegram, LinkedIn, or GitHub—or send a detailed brief on the right.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {profile.footerLinksJson.filter((item) => item.platform !== 'email' && !item.url.startsWith('mailto:')).map((item) => {
                const key = resolvePlatform(item.platform, item.url, item.label);
                const st = PLATFORM_STYLES[key] ?? PLATFORM_STYLES.custom;
                const subMap: Record<string, string> = {
                  whatsapp: cfg.whatsappSub || profile.phone,
                  telegram: cfg.telegramSub,
                  linkedin: cfg.linkedinSub,
                  github: cfg.githubSub,
                };
                const subText = subMap[key] || item.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
                return (
                  <div
                    key={item.id}
                    className="button-wrap button-wrap--wide button-wrap--channel"
                    style={{ '--ch-rgb': st.rgb, '--ch-hex': st.hex } as React.CSSProperties}
                  >
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="glass-spec-btn glass-channel-btn">
                      <span className="glass-channel-inner">
                        <div className="flex items-center gap-3.5 min-w-0 text-left">
                          <span className="social-3d shrink-0" style={{ backgroundColor: st.bg, color: st.fg }}>
                            <SocialPlatformIcon platform={key} label={item.label} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-md font-extrabold tracking-tight text-[var(--color-ink)]">{item.label}</p>
                            <p className="truncate text-sm font-medium text-[var(--color-dim)]">{subText}</p>
                          </div>
                        </div>
                        <span className="channel-card__arrow shrink-0" aria-hidden="true">↗</span>
                      </span>
                    </a>
                    <div className="button-shadow" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="glass-panel mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-[var(--color-dim)]">{cfg.directEmailLabel}</p>
              <a href={`mailto:${profile.email}`} className="mt-0.5 block truncate text-base sm:text-lg font-extrabold text-[var(--color-accent-2)] hover:underline">{profile.email}</a>
            </div>
            <GlassButton type="button" variant={copied ? 'teal' : 'black'} size="md" onClick={handleCopyEmail}>{copied ? 'Copied ✓' : 'Copy Email'}</GlassButton>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass flex flex-col justify-between rounded-3xl p-7 sm:p-10">
          <div className="space-y-5">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--color-ink)]">{cfg.formHeading}</h3>
              <p className="mt-1.5 text-base text-[var(--color-dim)]">{cfg.formSubtitle}</p>
            </div>
            <div>
              <span className="mb-2.5 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Focus Area</span>
              <div className="grid gap-3 sm:grid-cols-2">
                {topics.map(({ label, activeVariant }) => (
                  <GlassButton key={label} type="button" variant={topic === label ? (activeVariant as GlassButtonVariant) : 'gray'} size="md" wide onClick={() => setTopic(label)}>
                    {label}
                  </GlassButton>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="mb-1.5 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Your Name</span>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Mercer" className="glass-input px-4 py-3.5 text-base font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500" />
              </div>
              <div>
                <span className="mb-1.5 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Email Address</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alex@company.com" className="glass-input px-4 py-3.5 text-base font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500" />
              </div>
            </div>
            <div>
              <span className="mb-1.5 block text-md font-extrabold tracking-tight text-[var(--color-ink)]">Project Details</span>
              <textarea rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Describe your AI pipeline, web application, timeline, or consulting needs..." className="glass-input px-4 py-3.5 text-base font-medium placeholder:text-slate-400 dark:placeholder:text-slate-500" />
            </div>
            {status === 'sent' && <p className="rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-700 dark:text-emerald-300">✓ Message sent! Saved to your inbox—I will respond within 24 hours.</p>}
            {status === 'error' && <p className="rounded-2xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-sm font-bold text-rose-600 dark:text-rose-300">Could not reach the database—use “Send via WhatsApp ↗” below for instant delivery.</p>}
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-[var(--color-line)] pt-5">
            <GlassButton type="submit" variant="brand" size="md" disabled={sending}>{sending ? 'Sending...' : 'Send Message'}</GlassButton>
            <GlassButton variant="teal" size="md" href={`${whatsappLink}?text=${encodeURIComponent(`Hi Muhammad (${topic}): ${message}`)}`} target="_blank" rel="noopener noreferrer">Send via WhatsApp ↗</GlassButton>
          </div>
        </form>
      </div>
    </Section>
  );
}

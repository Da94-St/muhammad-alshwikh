import { useMemo } from 'react';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolio } from '../context/PortfolioContext';
import { Section } from '../components/layout/Section';
import { GlassButton } from '../components/glass/GlassButton';
import { DEFAULT_ABOUT_CONFIG } from '../data/seedData';
import { routes } from '../lib/routes';

export default function About() {
  const { data } = usePortfolio();
  const { profile, skills, experiences } = data;
  const cfg = { ...DEFAULT_ABOUT_CONFIG, ...(profile.aboutConfigJson ?? {}) };

  usePageMeta({ title: 'About & Stack', description: profile.bio });

  const groupedSkills = useMemo(() => {
    const map = new Map<string, typeof skills>();
    for (const sk of skills) {
      const list = map.get(sk.category) ?? [];
      list.push(sk);
      map.set(sk.category, list);
    }
    return Array.from(map.entries());
  }, [skills]);

  return (
    <div>
      <Section eyebrow={cfg.profileEyebrow} title={cfg.profileTitle} className="!py-8 md:!py-10">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.45fr_1fr]">
          <div className="glass flex flex-col justify-between rounded-3xl p-7 sm:p-9 space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-sm font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  <span className="online-heartbeat-dot h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  {profile.availabilityText}
                </span>
                <span className="text-sm font-bold uppercase tracking-wider text-[var(--color-dim)]">{profile.location}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--color-ink)]">
                {profile.headline}
              </h3>

              <p className="text-base sm:text-lg leading-relaxed text-[var(--color-ink)]">
                {profile.bio}
              </p>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-accent-2)]">Enterprise Work</p>
                  <p className="mt-1 text-base font-extrabold text-[var(--color-ink)]">BCG · CBRE · Skyscanner</p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-accent-2)]">Core Focus</p>
                  <p className="mt-1 text-base font-extrabold text-[var(--color-ink)]">AI, Prompts &amp; Full-Stack</p>
                </div>
                <div className="glass-panel rounded-2xl p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--color-accent-2)]">Languages</p>
                  <p className="mt-1 text-base font-extrabold text-[var(--color-ink)]">{cfg.languages.length} Spoken</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 border-t border-[var(--color-line)] pt-5">
              <GlassButton variant="brand" size="md" href={routes.projects}>View Projects →</GlassButton>
              <GlassButton variant="teal" size="md" href={profile.resumeUrl || '/resume.pdf'} target="_blank" rel="noopener noreferrer">Download CV ↗</GlassButton>
            </div>
          </div>

          <div className="glass flex flex-col justify-between rounded-3xl p-7 sm:p-9 space-y-5">
            <div className="border-b border-[var(--color-line)] pb-4">
              <p className="text-sm font-extrabold uppercase tracking-wider text-[var(--color-accent-2)]">{cfg.languagesEyebrow}</p>
              <h3 className="mt-1 text-2xl font-black tracking-tight text-[var(--color-ink)]">{cfg.languagesTitle}</h3>
            </div>
            <ul className="space-y-3">
              {cfg.languages.map((lang, i) => (
                <li key={i} className="glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5">
                  <div>
                    <p className="text-base font-extrabold text-[var(--color-ink)]">{lang.name}</p>
                    <p className="text-sm font-semibold text-[var(--color-dim)]">{lang.level}</p>
                  </div>
                  <div className="flex items-center gap-2" aria-label={`${lang.dots} of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={`lang-pip ${n <= lang.dots ? 'lang-pip--on' : ''}`} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section eyebrow={cfg.skillsEyebrow} title={cfg.skillsTitle} className="!py-8 md:!py-10">
        <div className="grid gap-6 md:grid-cols-2">
          {groupedSkills.map(([category, items]) => (
            <div key={category} className="glass rounded-3xl p-7 sm:p-8 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-3.5">
                <h3 className="text-xl font-extrabold text-[var(--color-ink)]">{category}</h3>
                <span className="text-sm font-bold text-[var(--color-dim)]">
                  {items.length} {items.length === 1 ? 'skill' : 'skills'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {items.map((sk) => (
                  <span key={sk.id} className="tech-badge !text-sm">
                    <span className="tech-badge__dot" />
                    <span>{sk.name}</span>
                    <span className="opacity-80">· {sk.proficiency}%</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section eyebrow={cfg.trackEyebrow} title={cfg.trackTitle} className="!py-8 md:!py-10">
        <div className="grid gap-6 md:grid-cols-2">
          {experiences.map((exp) => {
            const badgeStyle =
              exp.type === 'work'
                ? 'border-cyan-500/35 bg-cyan-500/10 text-sky-900 dark:text-cyan-300'
                : exp.type === 'certification'
                ? 'border-violet-500/35 bg-violet-500/10 text-violet-900 dark:text-violet-300'
                : 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-300';
            return (
              <article key={exp.id} className="glass rounded-3xl p-7 sm:p-8 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`rounded-full border px-3.5 py-1 text-xs sm:text-sm font-extrabold uppercase ${badgeStyle}`}>
                    {exp.type}
                  </span>
                  <span className="text-sm font-bold text-[var(--color-dim)]">{exp.period}</span>
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-[var(--color-ink)]">{exp.title}</h3>
                  <p className="mt-1 text-base font-semibold text-[var(--color-dim)]">
                    {exp.organization} {exp.location ? `· ${exp.location}` : ''}
                  </p>
                </div>
                {exp.highlights.length > 0 && (
                  <ul className="space-y-2 pt-1 text-base leading-relaxed text-[var(--color-ink)]/85">
                    {exp.highlights.map((h, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

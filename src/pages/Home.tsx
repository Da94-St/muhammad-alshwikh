import { useNavigate } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolio } from '../context/PortfolioContext';
import { Section } from '../components/layout/Section';
import { GlassButton } from '../components/glass/GlassButton';
import { VectorBoundingBox } from '../components/glass/VectorBoundingBox';
import { PhoenixMark } from '../components/icons/PhoenixMark';
import { routes } from '../lib/routes';

const TITLES = [
  'AI Specialist and LLM Engineer',
  'Full-Stack TypeScript Developer',
  'Machine Learning and RAG Architect',
  'Data Science and Predictive Analytics',
  'Cybersecurity & Cloud Systems',
];

export default function Home() {
  const navigate = useNavigate();
  const { data } = usePortfolio();
  const { profile, projects } = data;
  const vis = profile.sectionVisibilityJson;

  usePageMeta({ title: `${profile.fullName} — ${profile.headline}`, description: profile.bio });
  const featured = projects.filter((p) => p.published && p.featured).slice(0, 3);

  return (
    <div className="space-y-6">
      {vis.hero !== false && (
        <section className="mx-auto w-[95vw] pt-6 md:pt-10">
          <div className="glass relative overflow-hidden rounded-3xl p-7 sm:p-10 lg:p-14">
            <PhoenixMark
              size={1200}
              alt=""
              className="pointer-events-none absolute inset-0 z-0 m-auto h-[94%] w-[94%] object-contain opacity-[0.14]"
            />
            <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[auto_1fr]">
              <div className="relative mx-auto lg:mx-0">
                <div className="rounded-full bg-gradient-to-tr from-cyan-500/40 via-violet-500/30 to-teal-400/40 p-1.5 shadow-[0_18px_45px_rgba(6,182,212,0.22)]">
                  <img src="/mine.png" alt={profile.fullName} width={220} height={220} className="hero-portrait block" />
                </div>
                <span
                  title={profile.availabilityText}
                  className="online-heartbeat-dot absolute bottom-3.5 right-3.5 h-4 w-4 rounded-full bg-emerald-400"
                />
              </div>

              <div className="text-center lg:text-start">
                <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  {profile.availabilityText}
                </div>

                <h1 className="hero-brand-gradient text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.3] py-1">
                  {profile.fullName}
                </h1>

                <p className="mt-3 bg-gradient-to-r from-cyan-600 via-sky-600 to-violet-600 bg-clip-text text-xl sm:text-3xl font-extrabold text-transparent dark:from-cyan-400 dark:via-sky-400 dark:to-violet-400">
                  {profile.headline}
                </p>

                <p className="mt-4 max-w-3xl text-lg sm:text-xl font-semibold leading-relaxed text-[var(--color-ink)]/85">
                  {profile.subheadline}
                </p>

                <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                  <GlassButton variant="brand" size="lg" onClick={() => navigate(routes.projects)}>View Projects</GlassButton>
                  <GlassButton variant="teal" size="lg" href={profile.resumeUrl || '/resume.pdf'} target="_blank" rel="noopener noreferrer">Download CV</GlassButton>
                  <GlassButton variant="purple" size="lg" onClick={() => navigate(routes.contact)}>Get in Touch</GlassButton>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-12 flex w-full justify-center pb-4">
              <div className="w-full max-w-3xl">
                <VectorBoundingBox
                  label={
                    <span className="inline-flex max-w-full items-center justify-center gap-2 sm:gap-5 md:gap-6">
                      <PhoenixMark
                        size={96}
                        alt=""
                        className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(6,182,212,0.35)] sm:h-16 sm:w-16 md:h-20 md:w-20"
                      />
                      <span className="whitespace-nowrap text-[clamp(1.18rem,4.9vw,2.25rem)]">{profile.fullName}</span>
                      <PhoenixMark
                        size={96}
                        alt=""
                        className="h-11 w-11 shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(168,85,247,0.35)] sm:h-16 sm:w-16 md:h-20 md:w-20"
                      />
                    </span>
                  }
                  hoverLabel={<span className="vbb-titles">{TITLES.map((t) => <span key={t}>{t}</span>)}</span>}
                  hint1="Hover to reveal specializations"
                  hint2="Click to start a conversation"
                  onClick={() => navigate(routes.contact)}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {vis.projects !== false && featured.length > 0 && (
        <Section eyebrow="Featured Work" title="Selected Projects">
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((proj) => (
              <article
                key={proj.slug}
                onClick={() => navigate(routes.projectDetail(proj.slug))}
                className="glass group cursor-pointer overflow-hidden rounded-3xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--color-line)]">
                    {proj.thumbnailUrl ? (
                      <img
                        src={proj.thumbnailUrl}
                        alt={proj.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-500/15 via-cyan-500/10 to-purple-500/15 px-6 text-center">
                        <div>
                          <span className="hero-brand-gradient text-2xl sm:text-4xl font-black tracking-tight">{proj.title}</span>
                          <p className="mt-1 text-md font-bold uppercase tracking-widest text-[var(--color-dim)]">{proj.metricsBadge || proj.category}</p>
                        </div>
                      </div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-slate-950/75 px-3 py-1 font-mono text-xs font-semibold text-cyan-300 backdrop-blur-md">
                      {proj.category}
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-base text-[var(--color-dim)]">
                      {proj.summary}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--color-line)] px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  <GlassButton variant="brand" size="md" onClick={() => navigate(routes.projectDetail(proj.slug))}>
                    View Details →
                  </GlassButton>
                  {proj.liveUrl && (
                    <GlassButton variant="teal" size="md" href={proj.liveUrl} target="_blank" rel="noopener noreferrer">
                      Live ↗
                    </GlassButton>
                  )}
                </div>
              </article>
            ))}
          </div>
          <div className="mt-10 flex justify-center">
            <GlassButton variant="purple" size="md" onClick={() => navigate(routes.projects)}>Explore All Projects →</GlassButton>
          </div>
        </Section>
      )}
    </div>
  );
}



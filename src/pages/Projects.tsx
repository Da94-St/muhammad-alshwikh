import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolio } from '../context/PortfolioContext';
import { Section } from '../components/layout/Section';
import { GlassButton, type GlassButtonVariant } from '../components/glass/GlassButton';
import { routes } from '../lib/routes';

const CATEGORY_CONFIG: Array<{ name: string; variant: GlassButtonVariant }> = [
  { name: 'All', variant: 'brand' },
  { name: 'Full-Stack', variant: 'teal' },
  { name: 'Prompt Engineering', variant: 'purple' },
  { name: 'Data Analysis', variant: 'amber' },
];

export default function Projects() {
  usePageMeta({
    title: 'Projects',
    description: 'AI, LLM/RAG pipelines, machine learning systems, and full-stack TypeScript applications.',
  });

  const navigate = useNavigate();
  const { data } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [modalSlug, setModalSlug] = useState<string | null>(null);

  const publishedProjects = useMemo(() => data.projects.filter((p) => p.published), [data.projects]);
  const filtered = useMemo(
    () => (selectedCategory === 'All' ? publishedProjects : publishedProjects.filter((p) => p.category === selectedCategory)),
    [publishedProjects, selectedCategory],
  );
  const activeModalProject = publishedProjects.find((p) => p.slug === modalSlug);

  return (
    <Section eyebrow="Engineering Showcase" title="AI & Full-Stack Projects">
      <div className="mb-10 flex flex-wrap gap-3.5">
        {CATEGORY_CONFIG.map(({ name, variant }) => {
          const isActive = selectedCategory === name;
          return (
            <GlassButton
              key={name}
              variant={variant}
              size="md"
              className={isActive ? 'scale-105' : 'opacity-65 hover:opacity-100'}
              onClick={() => setSelectedCategory(name)}
            >
              {name}
            </GlassButton>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="text-lg text-[var(--color-dim)]">No projects in this category yet.</p>
          <div className="mt-4">
            <GlassButton variant="brand" size="md" onClick={() => setSelectedCategory('All')}>Reset Filter</GlassButton>
          </div>
        </div>
      ) : (
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => (
            <article
              key={proj.slug}
              onClick={() => navigate(routes.projectDetail(proj.slug))}
              className="glass group cursor-pointer overflow-hidden rounded-3xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5"
            >
              <div>
                {proj.thumbnailUrl ? (
                  <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--color-line)]">
                    <img
                      src={proj.thumbnailUrl}
                      alt={proj.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-xs font-semibold text-cyan-300 backdrop-blur-md">
                      {proj.category}
                    </span>
                  </div>
                ) : (
                  <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden border-b border-[var(--color-line)] bg-gradient-to-br from-sky-500/15 via-cyan-500/10 to-purple-500/15 px-6">
                    <span className="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 font-mono text-xs font-semibold text-cyan-300 backdrop-blur-md">
                      {proj.category}
                    </span>
                    <div className="text-center">
                      <span className="hero-brand-gradient text-2xl sm:text-3xl font-black tracking-tight">
                        {proj.title}
                      </span>
                      <p className="mt-1 font-mono text-xs font-bold uppercase tracking-widest text-[var(--color-dim)]">
                        {proj.metricsBadge || proj.category}
                      </p>
                    </div>
                  </div>
                )}

                                <div className="px-6 pt-6 pb-4 sm:px-7 sm:pt-7 sm:pb-4 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-2xl font-black tracking-tight text-[var(--color-ink)] group-hover:text-[var(--color-accent)] transition-colors">
                      {proj.title}
                    </h3>
                    <span className="shrink-0 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-bold text-sky-900 dark:text-cyan-300">
                      {proj.year}
                    </span>
                  </div>

                  {proj.metricsBadge && (
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-500/35 bg-teal-500/10 px-3 py-0.5 font-mono text-xs font-bold text-teal-800 dark:text-teal-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                        {proj.metricsBadge}
                      </span>
                    </div>
                  )}

                  <p className="line-clamp-3 text-sm sm:text-base leading-relaxed text-[var(--color-dim)]">
                    {proj.summary}
                  </p>

                  <div className="border-t border-[var(--color-line)] pt-3.5">
                    <div className="flex flex-wrap gap-2">
                      {proj.techStack.map((tech) => (
                    <span key={tech} className="tech-badge">
                      <span className="tech-badge__dot" />
                      {tech}
                    </span>
                  ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--color-line)] px-6 py-4" onClick={(e) => e.stopPropagation()}>
                <GlassButton variant="purple" size="md" onClick={() => setModalSlug(proj.slug)}>Architecture</GlassButton>
                <GlassButton variant="brand" size="md" onClick={() => navigate(routes.projectDetail(proj.slug))}>Details</GlassButton>
                {proj.liveUrl && <GlassButton variant="teal" size="md" href={proj.liveUrl} target="_blank" rel="noopener noreferrer">Live ↗</GlassButton>}
              </div>
            </article>
          ))}
        </div>
      )}

      {activeModalProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md" onClick={() => setModalSlug(null)}>
          <div className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/95 bg-white/90 p-7 shadow-[0_24px_60px_rgba(15,23,42,0.32)] backdrop-blur-2xl dark:border-white/15 dark:bg-slate-900/92 sm:p-9" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-line)] pb-5">
              <div>
                <span className="inline-block rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--color-accent-2)]">
                  {activeModalProject.category} · {activeModalProject.year}
                </span>
                <h3 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-[var(--color-ink)]">
                  {activeModalProject.title}
                </h3>
              </div>
              <GlassButton variant="crimson" size="md" onClick={() => setModalSlug(null)}>Close ✕</GlassButton>
            </div>

            <p className="mt-5 text-base leading-relaxed text-[var(--color-dim)]">
              {activeModalProject.summary}
            </p>

            <div className="glass mt-5 rounded-2xl p-6 sm:p-7 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-[var(--color-line)] pb-3">
                <span className="h-2 w-2 rounded-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]" />
                <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--color-accent-2)]">
                  System Architecture &amp; Engineering Notes
                </span>
              </div>
              <div className="space-y-3 text-base leading-relaxed text-[var(--color-ink)] [&_h3]:text-lg [&_h3]:font-extrabold [&_h3]:text-[var(--color-ink)] [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-extrabold [&_strong]:text-[var(--color-ink)]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {activeModalProject.architectureNotes || activeModalProject.summary}
                </ReactMarkdown>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-5">
              <div className="flex flex-wrap gap-2">
                {activeModalProject.techStack.map((t) => (
                  <span key={t} className="tech-badge">
                    <span className="tech-badge__dot" />
                    {t}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-3">
                <GlassButton variant="brand" size="md" onClick={() => { const s = activeModalProject.slug; setModalSlug(null); navigate(routes.projectDetail(s)); }}>
                  Full Details →
                </GlassButton>
                {activeModalProject.liveUrl && (
                  <GlassButton variant="teal" size="md" href={activeModalProject.liveUrl} target="_blank" rel="noopener noreferrer">
                    Live Demo ↗
                  </GlassButton>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}


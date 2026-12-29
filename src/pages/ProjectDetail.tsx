import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { usePageMeta } from '../hooks/usePageMeta';
import { usePortfolio } from '../context/PortfolioContext';
import { Section } from '../components/layout/Section';
import { GlassButton } from '../components/glass/GlassButton';
import { routes } from '../lib/routes';

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data } = usePortfolio();
  const published = data.projects.filter((p) => p.published);
  const idx = published.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? published[idx] : undefined;
  const nextProject = idx >= 0 && published.length > 1 ? published[(idx + 1) % published.length] : undefined;

  usePageMeta({
    title: project ? project.title : 'Project Not Found',
    description: project?.summary ?? 'Project architecture and engineering details.',
  });

  if (!project) {
    return (
      <Section eyebrow="404" title="Project Not Found">
        <div className="glass rounded-3xl p-8 text-center">
          <p className="text-[var(--color-dim)]">The requested project does not exist or is currently unpublished.</p>
          <div className="mt-6">
            <GlassButton variant="brand" size="md" onClick={() => navigate(routes.projects)}>
              ← Back to Projects
            </GlassButton>
          </div>
        </div>
      </Section>
    );
  }

  return (
    <Section eyebrow={`${project.category} · ${project.year}`} title={project.title}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <GlassButton variant="black" size="md" onClick={() => navigate(routes.projects)}>
          ← All Projects
        </GlassButton>
        {project.liveUrl && (
          <GlassButton variant="brand" size="md" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
            Launch Live Demo ↗
          </GlassButton>
        )}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="glass overflow-hidden rounded-3xl">
          {project.thumbnailUrl && (
            <div className="aspect-video w-full overflow-hidden border-b border-[var(--color-line)]">
              <img src={project.thumbnailUrl} alt={project.title} className="h-full w-full object-cover" />
            </div>
          )}

          <div className="px-7 pt-7 pb-6 sm:px-9 sm:pt-9 sm:pb-7 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="glass-panel rounded-2xl p-4">
                <p className="font-mono text-sm font-extrabold uppercase tracking-wider text-[var(--color-ink)]">Domain</p>
                <p className="mt-1 text-base font-extrabold text-[var(--color-ink)]">{project.category}</p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="font-mono text-sm font-extrabold uppercase tracking-wider text-[var(--color-ink)]">Highlight &amp; Year</p>
                <p className="mt-1 text-base font-extrabold text-teal-700 dark:text-teal-300">
                  {project.metricsBadge ? `${project.metricsBadge} · ${project.year}` : project.year}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--color-ink)]">
                Project Overview
              </p>
              <p className="text-base sm:text-lg leading-relaxed text-[var(--color-ink)]">
                {project.summary}
              </p>
            </div>

            <div className="border-t border-[var(--color-line)] pt-5">
              <p className="mb-3 font-mono text-sm sm:text-base font-extrabold uppercase tracking-wider text-[var(--color-ink)]">
                Technology Stack
              </p>
              <div className="flex flex-wrap gap-2.5">
                {project.techStack.map((tech) => (
                    <span key={tech} className="tech-badge">
                      <span className="tech-badge__dot" />
                      {tech}
                    </span>
                  ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-3xl p-7 sm:p-9">
            <div className="space-y-4 text-base leading-relaxed text-[var(--color-dim)] [&_h3]:text-xl [&_h3]:font-extrabold [&_h3]:text-[var(--color-ink)] [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-[var(--color-ink)]">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {project.architectureNotes || project.summary}
              </ReactMarkdown>
            </div>

            {project.liveUrl && (
              <div className="mt-8 border-t border-[var(--color-line)] pt-6">
                <GlassButton variant="teal" size="md" wide href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  Open Live Application ↗
                </GlassButton>
              </div>
            )}
          </div>

          {nextProject && (
            <div className="glass-panel flex items-center justify-between gap-4 rounded-3xl p-6">
              <div>
                <p className="font-mono text-sm font-bold uppercase tracking-wider text-[var(--color-dim)]">Next Project</p>
                <p className="mt-0.5 text-lg font-extrabold text-[var(--color-ink)]">{nextProject.title}</p>
              </div>
              <GlassButton variant="purple" size="md" onClick={() => navigate(routes.projectDetail(nextProject.slug))}>
                Explore →
              </GlassButton>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

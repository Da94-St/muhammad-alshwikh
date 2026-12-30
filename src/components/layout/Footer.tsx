import { GlassButton } from '../glass/GlassButton';
import { Link } from 'react-router-dom';
import { routes } from '../../lib/routes';
import { PhoenixMark } from '../icons/PhoenixMark';
import { PLATFORM_STYLES, resolvePlatform, SocialPlatformIcon } from '../icons/SocialIconResolver';
import { usePortfolio } from '../../context/PortfolioContext';

const SERVICES = [
  'AI & LLM Pipelines',
  'Full-Stack Web Apps',
  'Data & ML Analytics',
  'Cybersecurity',
  'Freelance Consulting',
];

export function Footer() {
  const year = new Date().getFullYear();
  const { data } = usePortfolio();
  const { profile } = data;

  return (
    <footer className="mx-auto mb-8 mt-24 w-[95vw]">
      <div className="glass overflow-hidden rounded-3xl">
        <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-violet-500 to-teal-400 opacity-75" />

        <div className="px-7 py-11 sm:px-10 md:px-12">
          <div className="grid grid-cols-1 gap-10 text-center md:grid-cols-[1.75fr_1fr_1.15fr_1.5fr] md:gap-10 md:text-start">
            <div>
              <Link to={routes.home} className="group inline-flex items-center gap-3.5" aria-label="Home">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center">
                  <PhoenixMark
                    size={76}
                    alt=""
                    className="h-full w-full scale-[1.45] object-contain transition-transform duration-300 group-hover:rotate-6 group-hover:scale-[1.52]"
                  />
                </span>
                <span className="nav-brand-gradient">{profile.fullName}</span>
              </Link>

              <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--color-dim)] md:mx-0">
                {profile.headline}. End-to-end LLM/RAG pipelines, predictive analytics, and scalable TypeScript web systems.
              </p>

              <div className="mt-5 inline-flex items-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <span className="online-heartbeat-dot h-2 w-2 rounded-full bg-emerald-400" />
                {profile.availabilityText}
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-lg font-black tracking-tight text-[var(--color-ink)]">
                Navigate
              </h4>
              <ul className="space-y-3">
                <li><Link to={routes.home} className="footer-link">Home</Link></li>
                <li><Link to={routes.projects} className="footer-link">Projects</Link></li>
                <li><Link to={routes.about} className="footer-link">About</Link></li>
                <li><Link to={routes.contact} className="footer-link">Contact</Link></li>
                <li>
                  <a href={profile.resumeUrl || '/resume.pdf'} target="_blank" rel="noopener noreferrer" className="footer-link">
                    Resumé ↗
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-lg font-black tracking-tight text-[var(--color-ink)]">
                Services
              </h4>
              <ul className="flex flex-col items-center space-y-2.5 md:items-start">
                {SERVICES.map((srv) => (
                  <li key={srv} className="flex items-center gap-2.5 text-[15px] font-semibold text-[var(--color-dim)]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-4 text-lg font-black tracking-tight text-[var(--color-ink)]">
                Connect
              </h4>
              <ul className="space-y-3">
                <li>
                  <GlassButton
                href={`mailto:$<span className="notranslate">{profile.email}</span>`}
                variant="purple"
                size="md"
              >
                <em className="not-italic inline-flex items-center gap-2 normal-case tracking-normal text-[15px] font-extrabold">
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  {profile.email}
                </em>
              </GlassButton>
                </li>
                <li className="text-[15px] font-semibold text-[var(--color-dim)]">{profile.location}</li>
                <li className="text-[15px] font-semibold text-[var(--color-dim)]">Response time: &lt; 24h</li>
              </ul>

              <div className="footer-socials mt-6 justify-center md:justify-start">
                {profile.footerLinksJson.map((item) => {
                  const key = resolvePlatform(item.platform, item.url, item.label);
                  const st = PLATFORM_STYLES[key] ?? PLATFORM_STYLES.custom;
                  return (
                    <a
                      key={item.id}
                      href={item.url}
                      target={item.url.startsWith('mailto:') ? undefined : '_blank'}
                      rel={item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                      aria-label={item.label}
                      title={item.label}
                      className="social-3d"
                      style={{ backgroundColor: st.bg, color: st.fg }}
                    >
                      <SocialPlatformIcon platform={key} label={item.label} />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--color-line)] px-7 py-5 sm:px-10 md:px-12">
          <div className="flex flex-col items-center justify-between gap-2 text-center text-sm text-[var(--color-dim)] sm:flex-row sm:text-start">
            <p className="font-medium">© {year} {profile.fullName}. All rights reserved.</p>
            
          </div>
        </div>
      </div>
    </footer>
  );
}

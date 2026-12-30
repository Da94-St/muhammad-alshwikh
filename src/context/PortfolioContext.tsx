/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { SEED_PORTFOLIO, type SeedPortfolioData } from '../data/seedData';

const CACHE_KEY = 'muhammad_portfolio_v8';

interface PortfolioContextValue {
  data: SeedPortfolioData;
  loading: boolean;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: SEED_PORTFOLIO,
  loading: false,
  refresh: async () => undefined,
});

function resolveCanonicalLiveUrl(slug: string, title: string, current: string): string {
  const key = `${slug} ${title}`.toLowerCase();
  if (key.includes('visor')) return 'https://distro-visor.vercel.app/';
  if (key.includes('artec')) return 'https://artec-k.vercel.app/';
  if (key.includes('voltique')) return 'https://voltique-bay.vercel.app/';
  if (key.includes('nova')) return 'https://nova-tech-da.vercel.app/';
  if (key.includes('codenexus')) return 'https://codenexus-da.vercel.app/';
  return current;
}

function normalizeData(raw: SeedPortfolioData): SeedPortfolioData {
  const list = Array.isArray(raw.projects) && raw.projects.length > 0 ? raw.projects : SEED_PORTFOLIO.projects;
  const hasCodeNexus = list.some((p) => p.slug === 'codenexus' || p.title.toLowerCase().includes('codenexus'));
  const codeNexusSeed = SEED_PORTFOLIO.projects.find((p) => p.slug === 'codenexus');
  const merged = !hasCodeNexus && codeNexusSeed ? [...list, codeNexusSeed] : list;
  const rawHead = raw.profile?.headline || SEED_PORTFOLIO.profile.headline;
  const fixedHead = /cyber/i.test(rawHead) ? rawHead : `${rawHead} · Cybersecurity`;
  const rawSub = raw.profile?.subheadline || SEED_PORTFOLIO.profile.subheadline;
  const fixedSub = /cyber/i.test(rawSub)
    ? rawSub
    : rawSub.replace('Scalable TypeScript Web Applications', 'Cybersecurity & Scalable TypeScript Web Applications');
  return {
    ...raw,
    profile: {
      ...raw.profile,
      headline: fixedHead,
      subheadline: fixedSub,
    },
    projects: merged
      .map((p) => ({
        ...p,
        sortOrder: p.slug === 'codenexus' ? 4 : p.slug === 'distrovisor' ? 5 : p.sortOrder,
        liveUrl: resolveCanonicalLiveUrl(p.slug, p.title, p.liveUrl),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
  };
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SeedPortfolioData>(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) return normalizeData(JSON.parse(cached) as SeedPortfolioData);
    } catch {
      /* ignore */
    }
    return normalizeData(SEED_PORTFOLIO);
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio', { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const fresh = (await res.json()) as SeedPortfolioData;
        if (fresh?.profile) {
          const normalized = normalizeData(fresh);
          setData(normalized);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(normalized));
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      /* fallback to seed/cached */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => refresh());
  }, [refresh]);

  return (
    <PortfolioContext.Provider value={{ data, loading, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  return useContext(PortfolioContext);
}

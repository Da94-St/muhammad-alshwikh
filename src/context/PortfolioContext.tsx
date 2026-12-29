/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { SEED_PORTFOLIO, type SeedPortfolioData } from '../data/seedData';

const CACHE_KEY = 'muhammad_portfolio_v2';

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

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SeedPortfolioData>(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) return JSON.parse(cached) as SeedPortfolioData;
    } catch {
      /* ignore */
    }
    return SEED_PORTFOLIO;
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/portfolio', { headers: { Accept: 'application/json' } });
      if (res.ok) {
        const fresh = (await res.json()) as SeedPortfolioData;
        if (fresh?.profile) {
          setData(fresh);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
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

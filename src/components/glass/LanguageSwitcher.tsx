import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { GlassButton } from './GlassButton';

const MAIN_LANGUAGES = [
  { code: 'ar', native: 'العربية', variant: 'teal' as const },
  { code: 'de', native: 'Deutsch', variant: 'purple' as const },
  { code: 'tr', native: 'Türkçe', variant: 'crimson' as const },
  { code: 'ru', native: 'Русский', variant: 'amber' as const },
];

const originalTexts = new WeakMap<Text, string>();
const memoryCache = new Map<string, string>();

function readCached(key: string): string | null {
  if (memoryCache.has(key)) return memoryCache.get(key)!;
  try {
    const val = localStorage.getItem(`tr_v4_${key}`);
    if (val) { memoryCache.set(key, val); return val; }
  } catch { /* ignore */ }
  return null;
}

function writeCached(key: string, val: string) {
  memoryCache.set(key, val);
  try { localStorage.setItem(`tr_v4_${key}`, val); } catch { /* ignore */ }
}

function getBrowserLang(): { code: string; shortLabel: string } {
  if (typeof navigator === 'undefined') return { code: 'en', shortLabel: 'English' };
  const base = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase().split('-')[0];
  const names: Record<string, string> = {
    en: 'English', ar: 'العربية', de: 'Deutsch', tr: 'Türkçe',
    ru: 'Русский', fr: 'Français', es: 'Español', nl: 'Nederlands', it: 'Italiano',
  };
  return { code: base || 'en', shortLabel: names[base] || base.toUpperCase() };
}

function collectTextNodes(root: Node): Text[] {
  const nodes: Text[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest('.notranslate, script, style, code, pre, svg, input, textarea')) {
        return NodeFilter.FILTER_REJECT;
      }
      const val = node.nodeValue?.trim() || '';
      if (!val || /^[\d\s.,/+-:%↗✕✓•·|—–-]+$/.test(val)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let current: Node | null;
  while ((current = walker.nextNode())) {
    const t = current as Text;
    if (!originalTexts.has(t) && t.nodeValue) originalTexts.set(t, t.nodeValue);
    nodes.push(t);
  }
  return nodes;
}

async function translateStrings(sources: string[], targetLang: string): Promise<string[]> {
  const results: string[] = new Array(sources.length);
  const uniqueMap = new Map<string, number[]>();

  sources.forEach((raw, idx) => {
    const trimmed = raw.trim();
    const cached = readCached(`${targetLang}::${trimmed}`);
    if (cached) {
      results[idx] = raw.replace(trimmed, cached);
    } else {
      const arr = uniqueMap.get(trimmed) || [];
      arr.push(idx);
      uniqueMap.set(trimmed, arr);
    }
  });

  const uniqueList = Array.from(uniqueMap.keys());
  if (uniqueList.length === 0) return results;

  const endpoint = 'https://' + ['translate', 'googleapis', 'com'].join('.') + '/translate_a/single';

  await Promise.all(
    uniqueList.map(async (trimmed) => {
      try {
        const url = `${endpoint}?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(trimmed)}`;
        const res = await fetch(url);
        const data = (await res.json()) as unknown[][];
        const translated = Array.isArray(data?.[0])
          ? data[0].map((seg) => (Array.isArray(seg) ? String(seg[0] ?? '') : '')).join('').trim()
          : trimmed;
        const finalStr = translated || trimmed;
        writeCached(`${targetLang}::${trimmed}`, finalStr);
        for (const idx of uniqueMap.get(trimmed) || []) {
          results[idx] = sources[idx].replace(trimmed, finalStr);
        }
      } catch {
        for (const idx of uniqueMap.get(trimmed) || []) results[idx] = sources[idx];
      }
    })
  );

  return results;
}
export function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [activeLang, setActiveLang] = useState<string>(() => localStorage.getItem('portfolio-lang') || 'en');
  const [translating, setTranslating] = useState(false);
  const [browserLang] = useState(() => getBrowserLang());
  const { pathname } = useLocation();

  useEffect(() => {
    document.documentElement.dir = activeLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = activeLang;
    document.documentElement.setAttribute('translate', 'no');

    if (pathname.startsWith('/admin')) return;
    let cancelled = false;

    async function runTranslation() {
      const nodes = collectTextNodes(document.body);
      const sources = nodes.map((n) => {
        const orig = originalTexts.get(n) ?? n.nodeValue ?? '';
        n.nodeValue = orig;
        return orig;
      });

      if (activeLang === 'en') {
        setTranslating(false);
        return;
      }

      setTranslating(true);
      const translated = await translateStrings(sources, activeLang);
      if (!cancelled) {
        nodes.forEach((n, i) => {
          if (translated[i]) n.nodeValue = translated[i];
        });
        setTranslating(false);
      }
    }

    void runTranslation();

    let mutTimer = 0;
    const observer = new MutationObserver(() => {
      if (activeLang === 'en' || cancelled) return;
      window.clearTimeout(mutTimer);
      mutTimer = window.setTimeout(() => { void runTranslation(); }, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      window.clearTimeout(mutTimer);
      observer.disconnect();
    };
  }, [activeLang, pathname]);

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    let cancelled = false;
    const warmTimer = window.setTimeout(() => {
      if (cancelled) return;
      const nodes = collectTextNodes(document.body);
      const sources = nodes.map((n) => originalTexts.get(n) ?? n.nodeValue ?? '');
      const targets = Array.from(new Set([browserLang.code, 'ar', 'de', 'tr', 'ru'])).filter((c) => c !== 'en');
      void (async () => {
        for (const code of targets) {
          if (cancelled) break;
          await translateStrings(sources, code);
        }
      })();
    }, 1000);
    return () => { cancelled = true; window.clearTimeout(warmTimer); };
  }, [pathname, browserLang.code]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function selectLanguage(code: string) {
    localStorage.setItem('portfolio-lang', code);
    setActiveLang(code);
    setOpen(false);
  }

  return (
    <div className="relative inline-flex items-center">
      <div className="button-wrap" style={{ width: '44px', height: '44px' }}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-label="Translate page"
          title="Translate Page"
          style={{ width: '44px', height: '44px', padding: 0, borderRadius: '9999px' }}
          className="glass-spec-btn flex items-center justify-center"
        >
          <em className="not-italic flex items-center justify-center text-[var(--color-ink)]">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 8 6 6" /><path d="m4 14 6-6 2-3" /><path d="M2 5h12" /><path d="M7 2h1" /><path d="m22 22-5-10-5 10" /><path d="M14 18h6" />
            </svg>
          </em>
        </button>
        <div className="button-shadow" style={{ borderRadius: '9999px' }} aria-hidden="true" />
      </div>

      {(activeLang !== 'en' || translating) && (
        <i
          style={{
            position: 'absolute',
            bottom: '-4px',
            right: '-4px',
            zIndex: 20,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '18px',
            minWidth: '24px',
            padding: '0 5px',
            borderRadius: '9999px',
            fontSize: '10px',
            fontWeight: 900,
            fontStyle: 'normal',
            lineHeight: 1,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: '#67e8f9',
            backgroundColor: '#090d16',
            border: '1.5px solid rgba(34, 211, 238, 0.75)',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
            pointerEvents: 'none',
          }}
          className="notranslate font-mono"
        >
          {translating ? '•••' : activeLang}
        </i>
      )}

      {open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select Language"
          onClick={() => setOpen(false)}
          className="notranslate fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] rounded-3xl border border-white/95 bg-white/92 p-6 sm:p-7 shadow-[0_24px_60px_rgba(15,23,42,0.32)] backdrop-blur-2xl dark:border-white/15 dark:bg-slate-900/92 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--color-line)] pb-4">
              <div>
                <h3 className="text-xl font-black tracking-tight text-[var(--color-ink)]">Translate Portfolio</h3>
                <p className="mt-1 text-sm sm:text-base font-semibold text-[var(--color-dim)]">Choose a language or reset to English</p>
              </div>
              <div className="button-wrap shrink-0" style={{ width: '40px', height: '40px' }}>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  title="Close"
                  style={{ width: '40px', height: '40px', padding: 0, borderRadius: '9999px' }}
                  className="glass-spec-btn glass-spec-btn--crimson flex items-center justify-center"
                >
                  <em className="not-italic text-base font-black text-white">✕</em>
                </button>
                <div className="button-shadow" style={{ borderRadius: '9999px' }} aria-hidden="true" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {MAIN_LANGUAGES.map((lang) => (
                <GlassButton
                  key={lang.code}
                  type="button"
                  variant={activeLang === lang.code ? lang.variant : 'gray'}
                  size="md"
                  wide
                  onClick={() => selectLanguage(lang.code)}
                >
                  <em className="not-italic whitespace-nowrap normal-case tracking-normal text-base sm:text-lg font-extrabold">
                    {lang.native}
                  </em>
                </GlassButton>
              ))}
            </div>

            <div className="border-t border-[var(--color-line)] pt-4 space-y-3">
              <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[var(--color-dim)]">
                Default &amp; Browser Options
              </p>
              <div className="grid grid-cols-2 gap-3">
                <GlassButton
                  type="button"
                  variant="black"
                  size="md"
                  wide
                  onClick={() => selectLanguage(browserLang.code)}
                >
                  <em className="not-italic inline-flex items-center gap-1.5 whitespace-nowrap normal-case tracking-normal text-sm sm:text-base font-extrabold">
                    🌐 {browserLang.shortLabel}
                  </em>
                </GlassButton>
                <GlassButton
                  type="button"
                  variant={activeLang === 'en' ? 'brand' : 'gray'}
                  size="md"
                  wide
                  onClick={() => selectLanguage('en')}
                >
                  <em className="not-italic whitespace-nowrap normal-case tracking-normal text-base sm:text-lg font-extrabold">
                    English
                  </em>
                </GlassButton>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

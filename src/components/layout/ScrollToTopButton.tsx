import { useEffect, useState } from 'react';

export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const top = window.scrollY || document.documentElement.scrollTop || 0;
      setVisible(top > 200);
    };
    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="scroll-top-dock button-wrap" style={{ width: '54px', height: '54px' }}>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        title="Scroll to top"
        style={{ width: '54px', height: '54px', padding: 0, borderRadius: '9999px' }}
        className="glass-spec-btn flex items-center justify-center"
      >
        <em className="not-italic flex items-center justify-center text-[var(--color-ink)]">
          <svg className="h-6 w-6 stroke-[2.75]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </em>
      </button>
      <div className="button-shadow" style={{ borderRadius: '9999px' }} aria-hidden="true" />
    </div>
  );
}

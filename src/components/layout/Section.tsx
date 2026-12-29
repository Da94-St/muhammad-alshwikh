import type { ReactNode } from 'react';
import { Container } from './Container';

interface SectionProps {
  children: ReactNode;
  title?: string;
  eyebrow?: string;
  id?: string;
  className?: string;
  size?: 'narrow' | 'default' | 'wide';
  containerClassName?: string;
}

export function Section({
  children,
  title,
  eyebrow,
  id,
  className,
  size = 'default',
  containerClassName,
}: SectionProps) {
  const classes = ['py-14 md:py-20', className].filter(Boolean).join(' ');
  return (
    <section id={id} className={classes}>
      <Container size={size} className={containerClassName}>
        {(eyebrow || title) && (
          <header className="mb-8 md:mb-10">
            {eyebrow && (
              <p className="mb-2 font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-accent)]">
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--color-ink)]">
                {title}
              </h2>
            )}
          </header>
        )}
        {children}
      </Container>
    </section>
  );
}

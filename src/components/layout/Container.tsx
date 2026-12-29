import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  size?: 'narrow' | 'default' | 'wide';
}

export function Container({ children, className }: ContainerProps) {
  const classes = ['mx-auto w-[95vw]', className].filter(Boolean).join(' ');
  return <div className={classes}>{children}</div>;
}

import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';

export type GlassButtonVariant = 'brand' | 'crimson' | 'purple' | 'teal' | 'amber' | 'black' | 'gray';
export type GlassButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  children: ReactNode;
  variant?: GlassButtonVariant;
  tone?: string;
  size?: GlassButtonSize;
  wide?: boolean;
  className?: string;
}

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { to?: never; href?: never };
type RouterLinkProps = BaseProps & LinkProps & { href?: never };
type ExternalLinkProps = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: never };

export type GlassButtonProps = ButtonProps | RouterLinkProps | ExternalLinkProps;

function resolveVariant(variant?: GlassButtonVariant, tone?: string): GlassButtonVariant {
  if (variant) return variant;
  if (tone === 'crimson') return 'crimson';
  if (tone === 'warm') return 'amber';
  if (tone === 'accent') return 'brand';
  if (tone === 'neutral') return 'gray';
  return 'brand';
}

export function GlassButton(props: GlassButtonProps) {
  const {
    children,
    variant,
    tone,
    size = 'md',
    wide = false,
    className,
    ...rest
  } = props;

  const activeVariant = resolveVariant(variant, tone);
  const wrapClass = ['button-wrap', wide ? 'button-wrap--wide' : null, className].filter(Boolean).join(' ');
  const innerClass = ['glass-spec-btn', `glass-spec-btn--${activeVariant}`, `glass-spec-btn--${size}`].join(' ');

  if ('to' in props && props.to !== undefined) {
    const { to, ...linkRest } = rest as Omit<RouterLinkProps, keyof BaseProps>;
    return (
      <div className={wrapClass}>
        <Link to={to} className={innerClass} {...linkRest}>
          <span>{children}</span>
        </Link>
        <div className="button-shadow" aria-hidden="true" />
      </div>
    );
  }

  if ('href' in props && props.href !== undefined) {
    const rawHref = props.href.trim();
    const safeHref = /^https?:\/\//i.test(rawHref) || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.startsWith('/') ? rawHref : `https://${rawHref}`;
    const { href: _h, target = "_blank", rel = "noopener noreferrer", ...anchorRest } = rest as Omit<ExternalLinkProps, keyof BaseProps>; void _h;
    return (
      <div className={wrapClass}>
        <a href={safeHref} target={target} rel={rel} className={innerClass} {...anchorRest}>
          <span>{children}</span>
        </a>
        <div className="button-shadow" aria-hidden="true" />
      </div>
    );
  }

  const { type = 'button', ...btnRest } = rest as Omit<ButtonProps, keyof BaseProps>;
  return (
    <div className={wrapClass}>
      <button type={type} className={innerClass} {...btnRest}>
        <span>{children}</span>
      </button>
      <div className="button-shadow" aria-hidden="true" />
    </div>
  );
}

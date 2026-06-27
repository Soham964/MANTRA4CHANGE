'use client';
import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size    = 'sm' | 'md';

const V: Record<Variant, React.CSSProperties> = {
  primary:   { background: 'var(--ink)', color: '#fff' },
  secondary: { background: 'var(--surface-raised)', color: 'var(--text-hi)', border: '1px solid var(--border-strong)' },
  ghost:     { background: 'transparent', color: 'var(--text-md)' },
  danger:    { background: 'rgba(248,113,113,0.12)', color: 'var(--red)', border: '1px solid rgba(248,113,113,0.2)' },
};

const S: Record<Size, string> = {
  sm: 'h-7 px-3 text-xs gap-1.5',
  md: 'h-8 px-4 text-sm gap-2',
};

export default function Button({
  children, variant = 'secondary', size = 'md', className = '', disabled, ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-md font-medium transition-opacity select-none cursor-pointer ${S[size]} ${className}`}
      style={{ ...V[variant], opacity: disabled ? 0.4 : 1 }}
      onMouseEnter={e => { if (!disabled && variant === 'ghost') (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface)'; }}
      onMouseLeave={e => { if (!disabled && variant === 'ghost') (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
    >
      {children}
    </button>
  );
}

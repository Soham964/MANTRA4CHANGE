import React from 'react';

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden>
      {/* M — white strokes */}
      <path d="M3 28V8l7 12 7-12v20" stroke="var(--text-hi)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* P — ink blue */}
      <path d="M21 8h7a5 5 0 0 1 0 10h-7V8z" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 18v10" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function LogoFull({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={26} />
      <span style={{
        fontFamily: 'DM Sans, sans-serif',
        fontWeight: 700,
        fontSize: 16,
        letterSpacing: '-0.02em',
        color: 'var(--text-hi)',
        lineHeight: 1,
      }}>
        Mission<span style={{ color: 'var(--ink)' }}>Pilot</span>
      </span>
    </span>
  );
}

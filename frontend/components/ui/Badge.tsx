import React from 'react';

type Tone = 'neutral' | 'blue' | 'green' | 'amber' | 'red';

const T: Record<Tone, React.CSSProperties> = {
  neutral: { background: 'var(--overlay)',               color: 'var(--text-md)' },
  blue:    { background: 'rgba(59,130,246,0.12)',        color: '#60a5fa' },
  green:   { background: 'rgba(52,211,153,0.12)',        color: '#34d399' },
  amber:   { background: 'rgba(251,191,36,0.12)',        color: '#fbbf24' },
  red:     { background: 'rgba(248,113,113,0.12)',       color: '#f87171' },
};

export default function Badge({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: Tone }) {
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-2xs font-medium"
      style={T[tone]}
    >
      {children}
    </span>
  );
}

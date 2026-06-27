import React from 'react';

export default function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-10 h-10 rounded-xl mb-4 flex items-center justify-center" style={{ background: 'var(--surface-raised)' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: 'var(--text-lo)' }}>
          <rect x="1" y="1" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.3"/>
          <path d="M5 8h6M8 5v6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </div>
      <p className="text-sm font-medium" style={{ color: 'var(--text-md)' }}>{title}</p>
      {description && <p className="mt-1 text-sm" style={{ color: 'var(--text-lo)' }}>{description}</p>}
    </div>
  );
}

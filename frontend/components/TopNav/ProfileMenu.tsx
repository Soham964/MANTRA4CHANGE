'use client';
import React from 'react';

export default function ProfileMenu() {
  return (
    <button
      className="flex items-center gap-3 rounded-xl transition-colors"
      style={{
        height: 46,
        paddingLeft: 14,
        paddingRight: 14,
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        color: 'var(--text-md)',
        transition: 'border-color 0.15s',
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
    >
      {/* Avatar */}
      <div
        className="rounded-full flex items-center justify-center flex-shrink-0 font-bold"
        style={{
          width: 32,
          height: 32,
          background: 'var(--ink)',
          color: '#fff',
          fontSize: 12,
          letterSpacing: '0.02em',
        }}
      >
        JD
      </div>

      {/* Name + role */}
      <div className="hidden sm:block text-left">
        <p className="font-semibold leading-tight" style={{ fontSize: 14, color: 'var(--text-hi)' }}>Jane Doe</p>
        <p className="leading-tight mt-0.5" style={{ fontSize: 11.5, color: 'var(--text-lo)' }}>Administrator</p>
      </div>

      {/* Chevron */}
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ color: 'var(--text-lo)', marginLeft: 2, flexShrink: 0 }}>
        <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  );
}

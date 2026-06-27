'use client';
import React, { useState } from 'react';

export default function Search() {
  const [focused, setFocused] = useState(false);
  return (
    <div
      className="hidden sm:flex items-center gap-3 rounded-xl transition-all"
      style={{
        height: 46,
        paddingLeft: 14,
        paddingRight: 14,
        background: 'var(--surface)',
        border: `1px solid ${focused ? 'var(--border-strong)' : 'var(--border)'}`,
        width: focused ? 280 : 210,
        transition: 'width 0.2s ease, border-color 0.15s',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: 'var(--text-lo)', flexShrink: 0 }}>
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M11.5 11.5l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <input
        className="bg-transparent outline-none w-full font-medium"
        style={{ fontSize: 14.5, color: 'var(--text-hi)' }}
        placeholder="Search anything…"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {!focused && (
        <kbd style={{
          fontSize: 11,
          background: 'var(--surface-raised)',
          color: 'var(--text-lo)',
          borderRadius: 5,
          padding: '2px 6px',
          flexShrink: 0,
          border: '1px solid var(--border)',
          fontFamily: 'DM Mono, monospace',
        }}>/</kbd>
      )}
    </div>
  );
}

'use client';
import React from 'react';
import { LogoFull } from './Logo';
import Search from './TopNav/Search';
import ProfileMenu from './TopNav/ProfileMenu';

export default function NavBar() {
  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between flex-shrink-0"
      style={{ height: 64, background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)',
        paddingLeft: 16, paddingRight: 16 }}
    >
      {/* Mobile: space for hamburger on left, logo in center */}
      <div className="md:hidden flex items-center" style={{ width: 44 }} /> {/* hamburger spacer */}
      <div className="md:hidden absolute left-1/2 -translate-x-1/2">
        <LogoFull />
      </div>

      {/* Desktop: empty left side (sidebar has logo) */}
      <div className="hidden md:block" />

      <div className="flex items-center gap-2">
        <Search />
        <NotifButton />
        <ProfileMenu />
      </div>
    </header>
  );
}

function NotifButton() {
  return (
    <button
      className="relative rounded-lg flex items-center justify-center transition-colors"
      style={{ width: 40, height: 40, color: 'var(--text-lo)', background: 'transparent', border: 'none', cursor: 'pointer' }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--surface)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
      aria-label="Notifications"
    >
      <svg width="19" height="19" viewBox="0 0 20 20" fill="none">
        <path d="M10 2.5a5 5 0 0 1 5 5v3.5l1.5 3H3.5L5 11V7.5A5 5 0 0 1 10 2.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
        <path d="M8 16a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
      <span className="absolute top-2 right-2 w-2 h-2 rounded-full border-2"
        style={{ background: 'var(--ink)', borderColor: 'var(--bg-subtle)' }} />
    </button>
  );
}

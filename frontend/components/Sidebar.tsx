'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LogoFull, LogoMark } from './Logo';

const NAV = [
  { href: '/dashboard', label: 'Overview',  icon: Overview   },
  { href: '/school',    label: 'Schools',   icon: Schools    },
  { href: '/district',  label: 'Districts', icon: Districts  },
  { href: '/grant',     label: 'Grants',    icon: Grants     },
  { href: '/evidence',  label: 'Evidence',  icon: Evidence   },
  { href: '/copilot',   label: 'Copilot',   icon: Copilot    },
  { href: '/import',    label: 'Import',    icon: ImportIcon },
];

const W_OPEN   = 256;
const W_CLOSED = 60;

export default function Sidebar() {
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const NavLinks = ({ onNav }: { onNav?: () => void }) => (
    <>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            onClick={onNav}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 8, position: 'relative',
              textDecoration: 'none',
              background: active ? 'var(--surface-raised)' : 'transparent',
              color: active ? 'var(--text-hi)' : 'var(--text-md)',
              transition: 'background 0.12s',
              userSelect: 'none', flexShrink: 0,
            }}
            onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--surface)'; }}
            onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
          >
            {active && (
              <motion.div
                layoutId="nav-pill"
                style={{ position: 'absolute', left: 0, top: 6, bottom: 6, width: 3, borderRadius: 99, background: 'var(--ink)' }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span style={{ color: active ? 'var(--ink)' : 'inherit', opacity: active ? 1 : 0.6, flexShrink: 0 }}>
              <Icon size={18} />
            </span>
            <span style={{ fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden' }}>
              {label}
            </span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      {/* ── Desktop sidebar ──────────────────────────────── */}
      <motion.aside
        animate={{ width: collapsed ? W_CLOSED : W_OPEN }}
        transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
        className="hidden md:flex flex-col h-screen flex-shrink-0 overflow-hidden"
        style={{ background: 'var(--bg-subtle)', borderRight: '1px solid var(--border)' }}
      >
        {/* Logo row */}
        <div className="flex items-center justify-between px-4 flex-shrink-0"
          style={{ height: 64, borderBottom: '1px solid var(--border)' }}>
          <AnimatePresence mode="wait" initial={false}>
            {collapsed
              ? <motion.div key="mark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
                  <LogoMark size={24} />
                </motion.div>
              : <motion.div key="full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }}>
                  <LogoFull />
                </motion.div>
            }
          </AnimatePresence>
          {!collapsed && (
            <button onClick={() => setCollapsed(true)}
              style={{ width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-lo)', flexShrink: 0 }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              aria-label="Collapse sidebar">
              <ChevronLeft />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 px-2 pt-3 flex-1 overflow-y-auto overflow-x-hidden">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
            return (
              <Link key={href} href={href}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                  borderRadius: 8, position: 'relative', textDecoration: 'none',
                  background: active ? 'var(--surface-raised)' : 'transparent',
                  color: active ? 'var(--text-hi)' : 'var(--text-md)',
                  transition: 'background 0.12s', userSelect: 'none',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--surface)'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
              >
                {active && (
                  <motion.div layoutId="nav-pill"
                    style={{ position: 'absolute', left: 0, top: 6, bottom: 6, width: 3, borderRadius: 99, background: 'var(--ink)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span style={{ color: active ? 'var(--ink)' : 'inherit', opacity: active ? 1 : 0.6, flexShrink: 0 }}>
                  <Icon size={18} />
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {!collapsed && (
                    <motion.span key="lbl"
                      initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.13 }}
                      style={{ fontSize: 15, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-2 pb-3 pt-2 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
          {collapsed && (
            <button onClick={() => setCollapsed(false)}
              className="w-full flex justify-center py-2 rounded-md mb-1"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-lo)' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <ChevronRight />
            </button>
          )}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-md cursor-pointer"
            style={{ color: 'var(--text-md)', transition: 'background 0.12s' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
            <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--ink)',
              color: '#fff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center',
              justifyContent: 'center', flexShrink: 0 }}>JD</div>
            <AnimatePresence mode="wait" initial={false}>
              {!collapsed && (
                <motion.div key="usr" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="min-w-0 flex-1">
                  <p style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-hi)', lineHeight: 1 }}>Jane Doe</p>
                  <p style={{ fontSize: 12, color: 'var(--text-lo)', marginTop: 2 }}>Administrator</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>

      {/* ── Mobile hamburger button (shown in NavBar slot via portal trick, placed here for simplicity) ── */}
      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileOpen(false)}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 40 }}
            className="md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
            style={{
              position: 'fixed', top: 0, left: 0, bottom: 0, width: 260, zIndex: 50,
              background: 'var(--bg-subtle)', borderRight: '1px solid var(--border)',
              display: 'flex', flexDirection: 'column',
            }}
            className="md:hidden"
          >
            {/* Mobile logo + close */}
            <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '0 16px', borderBottom: '1px solid var(--border)' }}>
              <LogoFull />
              <button onClick={() => setMobileOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-lo)',
                  width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 6 }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              </button>
            </div>

            {/* Mobile nav links */}
            <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
              <NavLinks onNav={() => setMobileOpen(false)} />
            </nav>

            {/* Mobile user */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--ink)',
                color: '#fff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>JD</div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-hi)' }}>Jane Doe</p>
                <p style={{ fontSize: 12, color: 'var(--text-lo)' }}>Administrator</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile hamburger — rendered as a fixed button so NavBar can use it */}
      <button
        onClick={() => setMobileOpen(true)}
        id="mobile-menu-btn"
        className="md:hidden"
        style={{
          position: 'fixed', top: 14, left: 16, zIndex: 39,
          width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)',
          background: 'var(--surface)', color: 'var(--text-md)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
        }}
        aria-label="Open menu"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </button>
    </>
  );
}

/* ── Icons ── */
function Overview({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="1.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="10.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="1.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><rect x="10.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4"/></svg>;
}
function Schools({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 1.5L16.5 6v1H1.5V6L9 1.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/><rect x="3" y="7" width="3.5" height="9.5" rx="0.75" stroke="currentColor" strokeWidth="1.4"/><rect x="11.5" y="7" width="3.5" height="9.5" rx="0.75" stroke="currentColor" strokeWidth="1.4"/><rect x="6.75" y="11" width="4.5" height="5.5" rx="0.75" stroke="currentColor" strokeWidth="1.4"/></svg>;
}
function Districts({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 1.5a5 5 0 0 1 5 5c0 3.5-5 10-5 10S4 10 4 6.5a5 5 0 0 1 5-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="9" cy="6.5" r="1.75" stroke="currentColor" strokeWidth="1.4"/></svg>;
}
function Grants({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="2.5" y="1.5" width="13" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><path d="M6 6h6M6 9h6M6 12h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
function Evidence({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="1.5" y="3" width="15" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4"/><circle cx="6" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/><path d="M1.5 13l4-4 3 3 3.5-4 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
}
function Copilot({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M3 13.5V9a6 6 0 1 1 12 0v4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M1.5 10.5h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-3zM16.5 10.5h-2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-3z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
}
function ImportIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 11V3M5 7l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 13v1.5A1.5 1.5 0 0 0 3.5 16h11a1.5 1.5 0 0 0 1.5-1.5V13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
function ChevronLeft() {
  return <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M10 3L6 7.5l4 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function ChevronRight() {
  return <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M5 3l4 4.5-4 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

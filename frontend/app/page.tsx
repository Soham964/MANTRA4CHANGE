'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../lib/api';
import Link from 'next/link';

const MODULES = [
  { href: '/dashboard', label: 'Overview',   sub: 'KPIs & program activity',       icon: DashIcon   },
  { href: '/school',    label: 'Schools',    sub: 'Manage your school network',     icon: SchoolIcon },
  { href: '/district',  label: 'Districts',  sub: 'Geographic reach & coverage',    icon: MapIcon    },
  { href: '/grant',     label: 'Grants',     sub: 'Funding pipelines & status',     icon: DocIcon    },
  { href: '/evidence',  label: 'Evidence',   sub: 'Documentation & media records',  icon: ImgIcon    },
  { href: '/copilot',   label: 'Copilot',    sub: 'AI-assisted program analysis',   icon: AiIcon     },
  { href: '/import',    label: 'Import',     sub: 'Upload CSV data files',          icon: UploadIcon },
];

const ACTIVITY = [
  { time: '2 hrs ago',  text: 'Grant #G-041 status updated to Active',    tag: 'Grants',    href: '/grant'    },
  { time: '5 hrs ago',  text: 'New school registered: Kibo Primary',      tag: 'Schools',   href: '/school'   },
  { time: 'Yesterday',  text: 'District boundary report imported',         tag: 'Districts', href: '/district' },
  { time: '2 days ago', text: 'Evidence batch #12 uploaded (34 records)',  tag: 'Evidence',  href: '/evidence' },
  { time: '3 days ago', text: 'Q3 program analytics refreshed',            tag: 'Overview',  href: '/dashboard'},
];

const QUICK = [
  { label: 'Import data',     sub: 'Upload CSV files',            href: '/import'   },
  { label: 'Add school',      sub: 'Register a new school',       href: '/school'   },
  { label: 'New grant entry', sub: 'Log a funding record',        href: '/grant'    },
  { label: 'Upload evidence', sub: 'Add program documentation',   href: '/evidence' },
  { label: 'Ask Copilot',     sub: 'Chat with AI assistant',      href: '/copilot'  },
];

export default function HomePage() {
  const { data, isLoading, error } = useQuery({ queryKey: ['ping'], queryFn: () => fetcher('/api/health/ping') });

  return (
    <div className="w-full space-y-8">

      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 style={{ fontSize: 'clamp(24px, 4vw, 34px)', fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Good morning
            </h1>
            <p style={{ marginTop: 10, fontSize: 15, color: 'var(--text-md)', maxWidth: 520, lineHeight: 1.6 }}>
              MissionPilot — one operational view for your NGO programs.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-lg font-medium flex-shrink-0"
            style={{ padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border)', fontSize: 13,
              color: isLoading ? 'var(--text-lo)' : error ? 'var(--red)' : 'var(--green)' }}>
            <span className="w-2 h-2 rounded-full dot-live flex-shrink-0"
              style={{ background: isLoading ? 'var(--text-lo)' : error ? 'var(--red)' : 'var(--green)' }} />
            {isLoading ? 'Connecting…' : error ? 'Backend offline' : 'All systems live'}
          </span>
        </div>
      </motion.div>

      {/* Module grid */}
      <div>
        <p className="label mb-4">Modules</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {MODULES.map(({ href, label, sub, icon: Icon }, i) => (
            <motion.div key={href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.22 }}>
              <Link href={href} style={{
                display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 18px', borderRadius: 12,
                background: 'var(--surface)', border: '1px solid var(--border)', textDecoration: 'none', transition: 'border-color 0.15s',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--surface-raised)',
                  color: 'var(--text-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={18} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-hi)' }}>{label}</p>
                  <p style={{ marginTop: 3, fontSize: 12.5, color: 'var(--text-lo)', lineHeight: 1.4 }}>{sub}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Activity + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Activity */}
        <div className="lg:col-span-2 rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>Recent activity</p>
          </div>
          {ACTIVITY.map((a, i) => (
            <Link key={i} href={a.href} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
              textDecoration: 'none', borderBottom: i < ACTIVITY.length - 1 ? '1px solid var(--border)' : 'none',
              transition: 'background 0.1s', flexWrap: 'wrap',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-raised)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--overlay)', flexShrink: 0 }} />
              <p style={{ flex: 1, fontSize: 13.5, color: 'var(--text-hi)', minWidth: 120 }}>{a.text}</p>
              <span style={{ padding: '2px 8px', borderRadius: 5, background: 'var(--surface-raised)', color: 'var(--text-lo)', fontSize: 11.5, flexShrink: 0 }}>{a.tag}</span>
              <span style={{ fontSize: 12, color: 'var(--text-lo)', flexShrink: 0, minWidth: 70, textAlign: 'right' }}>{a.time}</span>
            </Link>
          ))}
        </div>

        {/* Quick actions */}
        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>Quick actions</p>
          </div>
          <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {QUICK.map(({ label, sub, href }) => (
              <Link key={label} href={href} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 14px', borderRadius: 10, background: 'var(--surface-raised)',
                border: '1px solid var(--border)', textDecoration: 'none', transition: 'border-color 0.12s',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                <div>
                  <p style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-hi)' }}>{label}</p>
                  <p style={{ marginTop: 1, fontSize: 12, color: 'var(--text-lo)' }}>{sub}</p>
                </div>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ color: 'var(--text-lo)', flexShrink: 0 }}>
                  <path d="M3 6.5h7M7.5 4l3 2.5-3 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DashIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="1.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="10.5" y="1.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="1.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><rect x="10.5" y="10.5" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/></svg>;
}
function SchoolIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 1.5L16.5 6v1H1.5V6L9 1.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><rect x="3" y="7" width="3.5" height="9.5" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="11.5" y="7" width="3.5" height="9.5" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="6.75" y="11" width="4.5" height="5.5" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>;
}
function MapIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 1.5a5 5 0 0 1 5 5c0 3.5-5 10-5 10S4 10 4 6.5a5 5 0 0 1 5-5z" stroke="currentColor" strokeWidth="1.5"/><circle cx="9" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.5"/></svg>;
}
function DocIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="2.5" y="1.5" width="13" height="15" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><path d="M6 6h6M6 9h6M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function ImgIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><rect x="1.5" y="3" width="15" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.5"/><circle cx="6" cy="8" r="2" stroke="currentColor" strokeWidth="1.5"/><path d="M1.5 13l4-4 3 3 3.5-4 5 5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;
}
function AiIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M3 13.5V9a6 6 0 1 1 12 0v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><path d="M1.5 10.5h2a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-3zM16.5 10.5h-2a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;
}
function UploadIcon({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 18 18" fill="none"><path d="M9 11V3M5 7l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M2 13v1.5A1.5 1.5 0 0 0 3.5 16h11a1.5 1.5 0 0 0 1.5-1.5V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}

'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import { Skeleton } from '../../components/ui/Skeleton';
import Link from 'next/link';

const STAT_CARDS = [
  { key: 'total_schools',   label: 'Schools',       href: '/school',   sub: 'In network'         },
  { key: 'total_districts', label: 'Districts',     href: '/district', sub: 'Geographic areas'   },
  { key: 'total_reports',   label: 'Monthly Reports', href: '/school', sub: 'PBL submissions'    },
  { key: 'avg_attendance_rate', label: 'Avg Attendance', href: '/dashboard', sub: '% across all reports', pct: true },
];

export default function DashboardPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => fetcher('/api/dashboard/summary') });

  const bars = [40, 55, 45, 70, 50, 85, 60, 72, 80, 48, 68, 92];

  return (
    <div className="w-full space-y-7">

      {/* Title */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Overview</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>
          {isLoading ? 'Loading…' : `${data?.total_reports ?? 0} PBL reports across ${data?.total_schools ?? 0} schools`}
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ key, label, href, sub, pct }, i) => (
          <motion.div key={key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <Link href={href} style={{
              display: 'block', padding: '20px 22px', borderRadius: 12, textDecoration: 'none',
              background: 'var(--surface)', border: '1px solid var(--border)', transition: 'border-color 0.15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
              <p className="label">{label}</p>
              <div style={{ marginTop: 16 }}>
                {isLoading
                  ? <Skeleton h={40} w={80} rounded="md" />
                  : <p style={{ fontFamily: 'DM Mono, monospace', fontWeight: 600, fontSize: 40,
                      color: 'var(--text-hi)', lineHeight: 1, letterSpacing: '-0.04em' }}>
                      {data?.[key] != null
                        ? pct
                          ? `${data[key]}%`
                          : data[key]
                        : '—'}
                    </p>
                }
              </div>
              <p style={{ marginTop: 8, fontSize: 13, color: 'var(--text-lo)' }}>{sub}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Risk breakdown + chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Activity chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
          className="lg:col-span-2 rounded-xl"
          style={{ padding: '22px 26px', background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div className="flex items-start justify-between" style={{ marginBottom: 24 }}>
            <div>
              <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>PBL Activity</p>
              <p style={{ marginTop: 3, fontSize: 12.5, color: 'var(--text-lo)' }}>Jul — Sep 2025</p>
            </div>
            {!isLoading && data?.pbl_conducted_count != null && (
              <span style={{ fontSize: 13, color: 'var(--text-md)', fontFamily: 'DM Mono, monospace' }}>
                {data.pbl_conducted_count} conducted
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 120 }}>
            {bars.map((h, i) => (
              <motion.div key={i}
                initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                transition={{ delay: 0.3 + i * 0.04, duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
                style={{ flex: 1, height: `${h}%`, borderRadius: 4, minWidth: 0, transformOrigin: 'bottom',
                  background: i === bars.length - 1 ? 'var(--ink)' : 'var(--surface-raised)' }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
            {['Jul', 'Aug', 'Sep'].map(m => (
              <span key={m} style={{ fontSize: 11, color: 'var(--text-lo)' }}>{m}</span>
            ))}
          </div>
        </motion.div>

        {/* Risk breakdown */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="rounded-xl overflow-hidden"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)' }}>
            <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>Risk Status</p>
          </div>
          {isLoading ? (
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3].map(i => <Skeleton key={i} h={14} w="full" />)}
            </div>
          ) : data?.risk_breakdown && Object.keys(data.risk_breakdown).length > 0 ? (
            Object.entries(data.risk_breakdown as Record<string, number>)
              .sort((a, b) => b[1] - a[1])
              .map(([status, count]) => {
                const total = Object.values(data.risk_breakdown as Record<string, number>).reduce((a, b) => a + b, 0);
                const pct = Math.round((count / total) * 100);
                const color = status === 'At Risk' ? 'var(--red)' : status === 'On Track' ? 'var(--green)' : 'var(--amber)';
                return (
                  <div key={status} style={{ padding: '14px 22px', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-hi)' }}>{status}</span>
                      <span style={{ fontSize: 13, fontFamily: 'DM Mono, monospace', color: 'var(--text-md)' }}>
                        {count} <span style={{ color: 'var(--text-lo)' }}>({pct}%)</span>
                      </span>
                    </div>
                    <div style={{ height: 4, borderRadius: 2, background: 'var(--surface-raised)' }}>
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.4, duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
                        style={{ height: '100%', borderRadius: 2, background: color }}
                      />
                    </div>
                  </div>
                );
              })
          ) : (
            <div style={{ padding: '32px 22px', textAlign: 'center' }}>
              <p style={{ fontSize: 13, color: 'var(--text-lo)' }}>No data yet — import CSVs</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* District attendance table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
        className="rounded-xl overflow-hidden"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 22px', borderBottom: '1px solid var(--border)' }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>District Attendance</p>
          <Link href="/district" style={{ fontSize: 13, color: 'var(--ink)', textDecoration: 'none', fontWeight: 500 }}>
            View all →
          </Link>
        </div>

        {/* Header */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr',
          padding: '10px 22px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
          {['District', 'Enrollment', 'Attendance', 'Rate'].map(h => (
            <span key={h} className="label" style={{ fontSize: 11 }}>{h}</span>
          ))}
        </div>

        {isLoading ? (
          [1,2,3,4].map(i => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr',
              padding: '14px 22px', borderBottom: '1px solid var(--border)', gap: 12 }}>
              {[1,2,3,4].map(j => <Skeleton key={j} h={12} w="full" />)}
            </div>
          ))
        ) : data?.district_attendance?.length > 0 ? (
          data.district_attendance.map((row: any, i: number) => (
            <div key={row.district} style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', alignItems: 'center',
              padding: '13px 22px', borderBottom: '1px solid var(--border)', transition: 'background 0.1s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-raised)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)' }}>{row.district}</span>
              <span style={{ fontSize: 14, fontFamily: 'DM Mono, monospace', color: 'var(--text-md)' }}>{row.enrollment.toLocaleString()}</span>
              <span style={{ fontSize: 14, fontFamily: 'DM Mono, monospace', color: 'var(--text-md)' }}>{row.attendance.toLocaleString()}</span>
              <span style={{ fontSize: 14, fontFamily: 'DM Mono, monospace',
                color: row.rate >= 75 ? 'var(--green)' : row.rate >= 50 ? 'var(--amber)' : 'var(--red)' }}>
                {row.rate != null ? `${row.rate}%` : '—'}
              </span>
            </div>
          ))
        ) : (
          <div style={{ padding: '40px 22px', textAlign: 'center' }}>
            <p style={{ fontSize: 14, color: 'var(--text-md)' }}>No data yet</p>
            <Link href="/import" style={{ fontSize: 13, color: 'var(--ink)', textDecoration: 'none', marginTop: 6, display: 'block' }}>
              Import CSV files to populate →
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  );
}

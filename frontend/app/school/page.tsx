'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonRow } from '../../components/ui/Skeleton';

export default function SchoolsPage() {
  const [q, setQ] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['schools'], queryFn: () => fetcher('/api/schools') });
  const { data: reportsData } = useQuery({ 
    queryKey: ['school-reports', expanded], 
    queryFn: () => fetcher(`/api/dashboard/schools/${expanded}`),
    enabled: !!expanded
  });
  const rows = (data ?? []).filter((s: any) => s.name?.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="w-full space-y-6">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Schools</h1>
          <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>
            {isLoading ? 'Loading…' : `${data?.length ?? 0} schools in network`}
          </p>
        </div>
        <input
          value={q} onChange={e => setQ(e.target.value)}
          placeholder="Filter schools…"
          style={{ height: 40, padding: '0 14px', borderRadius: 10, fontSize: 14, outline: 'none',
            background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-hi)', width: 220 }}
          onFocus={e => (e.target.style.borderColor = 'var(--border-strong)')}
          onBlur={e => (e.target.style.borderColor = 'var(--border)')}
        />
      </div>

      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', padding: '12px 20px',
          background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
          {['Name', 'District', 'Status'].map(h => <span key={h} className="label">{h}</span>)}
        </div>

        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
          : rows.length
            ? rows.map((s: any, i: number) => {
                const isExpanded = expanded === s.id;
                const reports = isExpanded ? (reportsData ?? []) : [];
                return (
                  <React.Fragment key={s.id}>
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.025, duration: 0.2 }}
                      style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', alignItems: 'center',
                        padding: '14px 20px', borderBottom: isExpanded ? 'none' : '1px solid var(--border)', 
                        transition: 'background 0.1s', cursor: 'pointer',
                        background: isExpanded ? 'var(--surface-raised)' : 'transparent' }}
                      onMouseEnter={e => { if (!isExpanded) e.currentTarget.style.background = 'var(--surface-raised)'; }}
                      onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.background = 'transparent'; }}
                      onClick={() => setExpanded(isExpanded ? null : s.id)}
                    >
                      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>›</span>
                        {s.name}
                      </span>
                      <span style={{ fontSize: 14, color: 'var(--text-md)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.district_name || '—'}</span>
                      <span style={{ display: 'inline-flex' }}>
                        <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 6, background: 'rgba(52,211,153,0.1)', color: 'var(--green)' }}>Active</span>
                      </span>
                    </motion.div>
                    
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        style={{ padding: '0 20px 20px 52px', borderBottom: '1px solid var(--border)', background: 'var(--surface-raised)' }}
                      >
                        {reports.length === 0 ? (
                          <p style={{ fontSize: 14, color: 'var(--text-md)', padding: '12px 0' }}>No monthly reports available</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, padding: '8px 0', fontSize: 12, color: 'var(--text-md)', fontWeight: 600 }}>
                              <span>Month</span>
                              <span>Enrollment</span>
                              <span>Attendance</span>
                              <span>Rate</span>
                            </div>
                            {reports.map((r: any, ri: number) => (
                              <motion.div key={ri}
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ri * 0.05 }}
                                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8, padding: '10px 12px', 
                                  background: 'var(--surface)', borderRadius: 8, fontSize: 14 }}
                              >
                                <span style={{ color: 'var(--text-hi)', fontWeight: 500 }}>{r.reporting_month}</span>
                                <span style={{ color: 'var(--text-md)' }}>{r.derived_total_enrollment ?? '—'}</span>
                                <span style={{ color: 'var(--text-md)' }}>{r.derived_total_attendance ?? '—'}</span>
                                <span style={{ color: r.derived_attendance_rate >= 0.8 ? 'var(--green)' : r.derived_attendance_rate >= 0.6 ? 'var(--yellow)' : 'var(--red)' }}>
                                  {r.derived_attendance_rate != null ? `${(r.derived_attendance_rate * 100).toFixed(1)}%` : '—'}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })
            : <EmptyState title="No schools found" description="Import data to populate this list." />
        }
      </div>
    </div>
  );
}

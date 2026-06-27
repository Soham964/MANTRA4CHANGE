'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import EmptyState from '../../components/ui/EmptyState';
import { SkeletonRow } from '../../components/ui/Skeleton';

export default function GrantsPage() {
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['grants'], queryFn: () => fetcher('/api/grants') });
  const { data: performanceData } = useQuery({
    queryKey: ['grant-performance', expanded],
    queryFn: () => fetcher(`/api/grants/${expanded}/performance`),
    enabled: !!expanded
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Grants</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>Funding pipelines and allocations</p>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', padding: '12px 20px',
          background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
          {['Grant', 'Amount', 'Type', 'Status'].map(h => <span key={h} className="label">{h}</span>)}
        </div>

        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
          : data?.length
            ? data.map((g: any, i: number) => {
                const isExpanded = expanded === g.id;
                const metrics = isExpanded ? (performanceData ?? []) : [];
                return (
                  <React.Fragment key={g.id}>
                    <motion.div
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr 1fr', alignItems: 'center',
                        padding: '14px 20px', borderBottom: isExpanded ? 'none' : '1px solid var(--border)', 
                        transition: 'background 0.1s', cursor: 'pointer',
                        background: isExpanded ? 'var(--surface-raised)' : 'transparent' }}
                      onMouseEnter={e => { if (!isExpanded) e.currentTarget.style.background = 'var(--surface-raised)'; }}
                      onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.background = 'transparent'; }}
                      onClick={() => setExpanded(isExpanded ? null : g.id)}
                    >
                      <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>›</span>
                        {g.grant_name || g.title || g.name}
                      </span>
                      <span style={{ fontSize: 14, fontFamily: 'DM Mono, monospace', color: 'var(--text-md)' }}>
                        {g.budget ? `₹${Number(g.budget).toLocaleString()}` : '—'}
                      </span>
                      <span style={{ fontSize: 14, color: 'var(--text-md)' }}>{g.currency || 'INR'}</span>
                      <span style={{ display: 'inline-flex' }}>
                        <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 6,
                          background: 'rgba(59,130,246,0.1)', color: 'var(--ink)' }}>Active</span>
                      </span>
                    </motion.div>

                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        style={{ padding: '0 20px 20px 52px', borderBottom: '1px solid var(--border)', background: 'var(--surface-raised)' }}
                      >
                        {metrics.length === 0 ? (
                          <p style={{ fontSize: 14, color: 'var(--text-md)', padding: '12px 0' }}>No performance data available</p>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {Object.entries(
                              metrics.reduce((acc: any, m: any) => {
                                if (!acc[m.reporting_month]) acc[m.reporting_month] = [];
                                acc[m.reporting_month].push(m);
                                return acc;
                              }, {})
                            ).map(([month, monthMetrics]: [string, any], mi: number) => (
                              <motion.div key={mi}
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: mi * 0.05 }}
                                style={{ padding: 16, background: 'var(--surface)', borderRadius: 10 }}
                              >
                                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-hi)', marginBottom: 12 }}>{month}</p>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                                  {monthMetrics.map((m: any, idx: number) => (
                                    <div key={idx} style={{ padding: 10, background: 'var(--bg-subtle)', borderRadius: 6 }}>
                                      <p style={{ fontSize: 11, color: 'var(--text-lo)', marginBottom: 4, textTransform: 'capitalize' }}>
                                        {m.indicator.replace(/_/g, ' ')}
                                      </p>
                                      <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-hi)', fontFamily: 'DM Mono, monospace' }}>
                                        {m.value != null ? (m.value < 1 ? `${(m.value * 100).toFixed(1)}%` : m.value.toLocaleString()) : '—'}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })
            : <EmptyState title="No grants found" description="Import grant data to get started." />
        }
      </div>
    </div>
  );
}

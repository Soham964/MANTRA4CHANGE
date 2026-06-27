'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import EmptyState from '../../components/ui/EmptyState';

export default function DistrictsPage() {
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ['districts'], queryFn: () => fetcher('/api/districts') });
  const { data: districtSchools } = useQuery({
    queryKey: ['district-schools', expanded],
    queryFn: () => fetcher(`/api/dashboard/districts/${expanded}`),
    enabled: !!expanded
  });

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Districts</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>
          {isLoading ? 'Loading…' : `${data?.length ?? 0} districts tracked`}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 12, padding: 20, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <div className="skel" style={{ height: 14, width: '70%', borderRadius: 6 }} />
                <div className="skel" style={{ height: 10, width: '40%', borderRadius: 4, marginTop: 10 }} />
              </div>
            ))
          : data?.length
            ? data.map((d: any, i: number) => {
                const isExpanded = expanded === d.id;
                const schools = isExpanded ? (districtSchools ?? []) : [];
                return (
                  <motion.div key={d.id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.22 }}
                    style={{ borderRadius: 12, padding: 20, background: 'var(--surface)', border: '1px solid var(--border)',
                      cursor: 'pointer', transition: 'border-color 0.15s', gridColumn: isExpanded ? '1 / -1' : 'auto' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                    onClick={() => setExpanded(isExpanded ? null : d.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 16, transition: 'transform 0.2s', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>›</span>
                          {d.name}
                        </p>
                        <p style={{ fontSize: 13, color: 'var(--text-lo)', marginTop: 6, fontFamily: 'DM Mono, monospace' }}>
                          {d.schools_count ?? 0} schools
                        </p>
                      </div>
                    </div>

                    {isExpanded && schools.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
                          {schools.map((s: any, si: number) => (
                            <motion.div key={si}
                              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: si * 0.03 }}
                              style={{ padding: 12, background: 'var(--bg-subtle)', borderRadius: 8 }}
                            >
                              <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)' }}>{s.name}</p>
                              <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: 12, color: 'var(--text-md)' }}>
                                <span>{s.report_count} reports</span>
                                {s.rate != null && (
                                  <span style={{ color: s.rate >= 80 ? 'var(--green)' : s.rate >= 60 ? 'var(--yellow)' : 'var(--red)' }}>
                                    {s.rate.toFixed(1)}% attendance
                                  </span>
                                )}
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                );
              })
            : <div className="col-span-full">
                <EmptyState title="No districts" description="Import district data to get started." />
              </div>
        }
      </div>
    </div>
  );
}

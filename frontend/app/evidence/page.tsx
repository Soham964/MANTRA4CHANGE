'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import EmptyState from '../../components/ui/EmptyState';

export default function EvidencePage() {
  const { data, isLoading } = useQuery({ queryKey: ['evidence'], queryFn: () => fetcher('/api/evidence') });

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Evidence</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>Program documentation and media records</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="skel" style={{ height: 180 }} />
              <div style={{ padding: 14 }}>
                <div className="skel" style={{ height: 12, width: '75%', borderRadius: 4 }} />
                <div className="skel" style={{ height: 10, width: '40%', borderRadius: 4, marginTop: 8 }} />
              </div>
            </div>
          ))}
        </div>
      ) : data?.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.map((e: any, i: number) => {
            const metadata = e.metadata || {};
            const imgPath = e.media_path ? `/evidence/${e.media_path}` : null;
            const title = metadata.title || e.evidence_key;
            const summary = metadata.summary_or_caption || '';
            const recordType = metadata.record_type || 'Document';
            
            return (
              <motion.div key={e.id}
                initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.22 }}
                style={{ borderRadius: 12, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)',
                  cursor: 'pointer', transition: 'border-color 0.15s, transform 0.15s' }}
                onMouseEnter={el => {
                  el.currentTarget.style.borderColor = 'var(--border-strong)';
                  el.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={el => {
                  el.currentTarget.style.borderColor = 'var(--border)';
                  el.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  background: 'var(--surface-raised)', overflow: 'hidden', position: 'relative' }}>
                  {imgPath ? (
                    <img 
                      src={imgPath} 
                      alt={title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement!.innerHTML += `
                          <svg width="32" height="32" viewBox="0 0 28 28" fill="none" style="color: var(--text-lo)">
                            <rect x="2" y="4" width="24" height="20" rx="2" stroke="currentColor" stroke-width="1.6"/>
                            <circle cx="9" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/>
                            <path d="M2 20l7-7 5 5 5.5-6 7 8" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
                          </svg>
                        `;
                      }}
                    />
                  ) : (
                    <svg width="32" height="32" viewBox="0 0 28 28" fill="none" style={{ color: 'var(--text-lo)' }}>
                      <rect x="2" y="4" width="24" height="20" rx="2" stroke="currentColor" strokeWidth="1.6"/>
                      <circle cx="9" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/>
                      <path d="M2 20l7-7 5 5 5.5-6 7 8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <div style={{ padding: 14 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-hi)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 4 }}>
                    {title}
                  </p>
                  {summary && (
                    <p style={{ fontSize: 12, color: 'var(--text-md)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 8 }}>
                      {summary}
                    </p>
                  )}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4,
                      background: 'var(--surface-raised)', color: 'var(--text-lo)' }}>{recordType}</span>
                    {metadata.reporting_month && (
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4,
                        background: 'var(--surface-raised)', color: 'var(--text-lo)', fontFamily: 'DM Mono, monospace' }}>
                        {metadata.reporting_month}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No evidence found" description="Import evidence records to get started." />
      )}
    </div>
  );
}

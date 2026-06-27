'use client';
import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher } from '../../lib/api';

type Job = {
  id: string;
  filename: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  created_at: string;
  total_rows?: number;
  imported_rows?: number;
  rejected_rows?: number;
};

const STATUS_COLOR: Record<string, string> = {
  PENDING:   'var(--amber)',
  RUNNING:   'var(--ink)',
  COMPLETED: 'var(--green)',
  FAILED:    'var(--red)',
};

const STATUS_BG: Record<string, string> = {
  PENDING:   'rgba(251,191,36,0.1)',
  RUNNING:   'rgba(59,130,246,0.1)',
  COMPLETED: 'rgba(52,211,153,0.1)',
  FAILED:    'rgba(248,113,113,0.1)',
};

export default function ImportPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();

  const { data: jobs, isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ['import-jobs'],
    queryFn: () => fetcher('/api/import/jobs'),
    refetchInterval: 3000, // poll every 3s to catch job updates
  });

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const csvs = Array.from(incoming).filter(f => f.name.toLowerCase().endsWith('.csv'));
    if (csvs.length !== incoming.length) setUploadError('Only CSV files are supported.');
    else setUploadError('');
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...csvs.filter(f => !names.has(f.name))];
    });
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
  }, []);

  const removeFile = (name: string) => setFiles(f => f.filter(x => x.name !== name));

  const upload = async () => {
    if (!files.length) return;
    setUploading(true);
    setUploadError('');
    const form = new FormData();
    files.forEach(f => form.append('files', f));
    try {
      const res = await fetch(`${API_BASE}/api/import/upload`, { method: 'POST', body: form });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
        throw new Error(err.detail || 'Upload failed');
      }
      setFiles([]);
      qc.invalidateQueries({ queryKey: ['import-jobs'] });
    } catch (e: any) {
      setUploadError(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full space-y-8" style={{ maxWidth: 860 }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Import Data</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>
          Upload CSV files — schools, districts, grants, or evidence records
        </p>
      </motion.div>

      {/* Drop zone */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? 'var(--ink)' : 'var(--border-strong)'}`,
            borderRadius: 14,
            padding: '48px 32px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragOver ? 'rgba(59,130,246,0.04)' : 'var(--surface)',
            transition: 'border-color 0.15s, background 0.15s',
          }}
        >
          <input ref={inputRef} type="file" accept=".csv" multiple className="hidden"
            onChange={e => addFiles(e.target.files)} style={{ display: 'none' }} />

          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--surface-raised)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ color: 'var(--text-md)' }}>
              <path d="M11 14V4M7 8l4-4 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 15v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
          </div>

          <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-hi)' }}>
            Drop CSV files here or click to browse
          </p>
          <p style={{ marginTop: 6, fontSize: 13, color: 'var(--text-lo)' }}>
            Supported: monthly PBL reports, grants, evidence index
          </p>
        </div>
      </motion.div>

      {/* File queue */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--bg-subtle)' }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-hi)' }}>
                {files.length} file{files.length > 1 ? 's' : ''} ready
              </p>
              <button onClick={() => setFiles([])}
                style={{ fontSize: 13, color: 'var(--text-lo)', background: 'none', border: 'none', cursor: 'pointer' }}>
                Clear all
              </button>
            </div>
            {files.map(f => (
              <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 20px', borderBottom: '1px solid var(--border)',
                background: 'var(--surface)' }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: 'var(--text-lo)', flexShrink: 0 }}>
                  <rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
                  <path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
                <span style={{ flex: 1, fontSize: 14, color: 'var(--text-hi)' }}>{f.name}</span>
                <span style={{ fontSize: 12, color: 'var(--text-lo)' }}>
                  {(f.size / 1024).toFixed(1)} KB
                </span>
                <button onClick={() => removeFile(f.name)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-lo)', padding: 4 }}>
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M2 2l9 9M11 2L2 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                </button>
              </div>
            ))}

            {/* Upload error */}
            {uploadError && (
              <div style={{ padding: '10px 20px', background: 'rgba(248,113,113,0.08)',
                borderTop: '1px solid var(--border)', color: 'var(--red)', fontSize: 13 }}>
                ⚠ {uploadError}
              </div>
            )}

            {/* Upload button */}
            <div style={{ padding: '14px 20px', background: 'var(--bg-subtle)' }}>
              <button
                onClick={upload}
                disabled={uploading}
                style={{
                  height: 40, paddingLeft: 24, paddingRight: 24, borderRadius: 10,
                  background: uploading ? 'var(--overlay)' : 'var(--ink)',
                  color: '#fff', fontWeight: 600, fontSize: 14, border: 'none',
                  cursor: uploading ? 'not-allowed' : 'pointer', transition: 'background 0.15s',
                  display: 'flex', alignItems: 'center', gap: 8,
                }}
              >
                {uploading && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: 'spin 1s linear infinite' }}>
                    <circle cx="7" cy="7" r="5.5" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/>
                    <path d="M7 1.5A5.5 5.5 0 0 1 12.5 7" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
                {uploading ? 'Uploading…' : `Upload ${files.length} file${files.length > 1 ? 's' : ''}`}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jobs table */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 500, letterSpacing: '0.07em', textTransform: 'uppercase',
          color: 'var(--text-lo)', marginBottom: 14 }}>Import history</p>

        <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
          {/* Head */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
            padding: '10px 20px', background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)' }}>
            {['File', 'Status', 'Total', 'Imported', 'Rejected'].map(h => (
              <span key={h} style={{ fontSize: 11.5, fontWeight: 500, letterSpacing: '0.07em',
                textTransform: 'uppercase', color: 'var(--text-lo)' }}>{h}</span>
            ))}
          </div>

          {jobsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                padding: '14px 20px', borderBottom: '1px solid var(--border)', gap: 12 }}>
                {Array.from({ length: 5 }).map((_, j) => (
                  <div key={j} className="skel" style={{ height: 12, borderRadius: 4 }} />
                ))}
              </div>
            ))
          ) : jobs?.length ? (
            [...jobs].reverse().map((job, i) => (
              <JobRow key={job.id} job={job} isLast={i === jobs.length - 1} />
            ))
          ) : (
            <div style={{ padding: '48px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 14, color: 'var(--text-md)' }}>No imports yet</p>
              <p style={{ fontSize: 13, color: 'var(--text-lo)', marginTop: 4 }}>Upload a CSV file above to get started</p>
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function JobRow({ job, isLast }: { job: Job; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const { data: logs } = useQuery({
    queryKey: ['job-logs', job.id],
    queryFn: () => fetcher(`/api/import/jobs/${job.id}/logs`),
    enabled: expanded,
  });

  return (
    <>
      <div
        onClick={() => setExpanded(e => !e)}
        style={{
          display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
          padding: '14px 20px', borderBottom: '1px solid var(--border)',
          alignItems: 'center', cursor: 'pointer', transition: 'background 0.1s',
          background: expanded ? 'var(--surface-raised)' : 'var(--surface)',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-raised)')}
        onMouseLeave={e => (e.currentTarget.style.background = expanded ? 'var(--surface-raised)' : 'var(--surface)')}
      >
        <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--text-hi)', overflow: 'hidden',
          textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{job.filename}</span>
        <span style={{ display: 'inline-flex' }}>
          <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 6,
            background: STATUS_BG[job.status], color: STATUS_COLOR[job.status] }}>
            {job.status === 'RUNNING' ? '⟳ ' : ''}{job.status}
          </span>
        </span>
        <span style={{ fontSize: 13.5, fontFamily: 'DM Mono, monospace', color: 'var(--text-md)' }}>
          {job.total_rows ?? '—'}
        </span>
        <span style={{ fontSize: 13.5, fontFamily: 'DM Mono, monospace', color: 'var(--green)' }}>
          {job.imported_rows ?? '—'}
        </span>
        <span style={{ fontSize: 13.5, fontFamily: 'DM Mono, monospace', color: job.rejected_rows ? 'var(--red)' : 'var(--text-lo)' }}>
          {job.rejected_rows ?? '—'}
        </span>
      </div>

      {/* Expandable logs */}
      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden', borderBottom: '1px solid var(--border)',
              background: 'var(--bg)', padding: '0 20px' }}>
            <div style={{ padding: '12px 0', maxHeight: 200, overflowY: 'auto' }}>
              {logs?.length ? logs.map((l: any) => (
                <div key={l.id} style={{ display: 'flex', gap: 12, padding: '4px 0',
                  fontSize: 12, fontFamily: 'DM Mono, monospace' }}>
                  <span style={{ color: l.level === 'ERROR' ? 'var(--red)' : 'var(--text-lo)', flexShrink: 0, width: 40 }}>
                    {l.level}
                  </span>
                  <span style={{ color: 'var(--text-md)' }}>{l.message}</span>
                </div>
              )) : (
                <p style={{ fontSize: 12, color: 'var(--text-lo)' }}>No logs yet</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

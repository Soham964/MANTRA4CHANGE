'use client';
import React from 'react';
import Icon from './Icon';

export default function Pagination({ page, total, onPage }: { page: number; total: number; onPage: (p: number) => void }) {
  return (
    <div className="flex items-center justify-between py-3 px-1">
      <button
        onClick={() => onPage(Math.max(1, page - 1))}
        disabled={page <= 1}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm glass border border-white/5 text-slate-400 hover:text-white hover:border-primary/30 disabled:opacity-30 transition-all"
      >
        <Icon name="ChevronLeft" size={14} /> Prev
      </button>
      <span className="text-xs text-slate-500 font-display">{page} / {total}</span>
      <button
        onClick={() => onPage(Math.min(total, page + 1))}
        disabled={page >= total}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm glass border border-white/5 text-slate-400 hover:text-white hover:border-primary/30 disabled:opacity-30 transition-all"
      >
        Next <Icon name="ChevronRight" size={14} />
      </button>
    </div>
  );
}

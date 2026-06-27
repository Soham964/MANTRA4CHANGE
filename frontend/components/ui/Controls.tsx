'use client';
import React from 'react';
import clsx from 'clsx';
import Icon from './Icon';

export function Input({ placeholder = '', className = '', icon, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { icon?: string }) {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
          <Icon name={icon} size={15} />
        </div>
      )}
      <input
        className={clsx(
          'w-full px-3 py-2.5 rounded-xl glass border border-white/8 text-sm text-slate-200 placeholder-slate-600',
          'focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition-all',
          icon && 'pl-9',
          className
        )}
        placeholder={placeholder}
        {...props}
      />
    </div>
  );
}

export function Select({ children, className = '', ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        'w-full px-3 py-2.5 rounded-xl glass border border-white/8 text-sm text-slate-200',
        'focus:outline-none focus:border-primary/40 transition-all appearance-none',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

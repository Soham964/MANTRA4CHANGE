'use client';
import React from 'react';
import clsx from 'clsx';

export default function Avatar({ src, name, size = 36 }: { src?: string; name?: string; size?: number }) {
  const initials = (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div
      className={clsx('rounded-full overflow-hidden ring-2 ring-primary/30 flex items-center justify-center flex-shrink-0')}
      style={{ width: size, height: size }}
    >
      {src
        ? <img src={src} alt={name || 'avatar'} className="w-full h-full object-cover" />
        : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary to-accent text-white font-bold text-xs">
            {initials}
          </div>
        )
      }
    </div>
  );
}

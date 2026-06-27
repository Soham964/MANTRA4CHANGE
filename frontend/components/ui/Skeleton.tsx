import React from 'react';

export function Skeleton({ h = 12, w = 'full', rounded = 'md' }: { h?: number; w?: string | number; rounded?: string }) {
  const width = typeof w === 'number' ? w : undefined;
  const widthClass = typeof w === 'string' ? `w-${w}` : '';
  return <div className={`skel ${widthClass} rounded-${rounded}`} style={{ height: h, width }} />;
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Skeleton h={28} w={28} rounded="full" />
      <div className="flex-1 space-y-1.5">
        <Skeleton h={10} w="2/5" />
        <Skeleton h={8} w="1/4" />
      </div>
      <Skeleton h={18} w={48} rounded="full" />
    </div>
  );
}

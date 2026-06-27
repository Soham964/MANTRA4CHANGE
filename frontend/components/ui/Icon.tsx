import React from 'react';
import * as Lucide from 'lucide-react';

export default function Icon({ name, size = 18, className = '' }: { name: string; size?: number; className?: string }) {
  const Comp = (Lucide as Record<string, any>)[name] as React.ElementType | undefined;
  if (!Comp) return <Lucide.Circle size={size} className={className} />;
  return <Comp size={size} className={className} />;
}

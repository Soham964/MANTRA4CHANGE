'use client';
import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'primary' | 'accent' | 'cyan' | 'none';
  hover?: boolean;
  animate?: boolean;
}

export default function Card({ children, className, glow = 'none', hover = true, animate = true }: CardProps) {
  const glowMap = {
    primary: 'hover:shadow-glow hover:border-primary/30',
    accent:  'hover:shadow-accent-glow hover:border-accent/30',
    cyan:    'hover:shadow-cyan-glow hover:border-cyan/30',
    none:    '',
  };
  return (
    <motion.div
      initial={animate ? { opacity: 0, y: 16 } : false}
      animate={animate ? { opacity: 1, y: 0 } : false}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      whileHover={hover ? { y: -2 } : undefined}
      className={clsx(
        'glass rounded-2xl shadow-card transition-all duration-300',
        glowMap[glow],
        className
      )}
    >
      {children}
    </motion.div>
  );
}

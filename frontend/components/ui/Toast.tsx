'use client';
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Toast({ message, type = 'info' }: { message: string; type?: 'info' | 'success' | 'error' }) {
  const colors = {
    info:    'border-primary/30 bg-primary/10 text-primary',
    success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    error:   'border-red-500/30 bg-red-500/10 text-red-400',
  };
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.96 }}
        className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl glass border text-sm font-medium ${colors[type]}`}
      >
        {message}
      </motion.div>
    </AnimatePresence>
  );
}

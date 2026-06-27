'use client';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_BASE } from '../../lib/api';

type Message = { role: 'user' | 'assistant'; content: string };

const STARTERS = [
  'Summarize grant performance this quarter',
  'Which districts have the most active schools?',
  'Show evidence gaps across programs',
  'What is the current funding overview?',
  'How many schools are in the network?',
  'What should I focus on this week?',
];

export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || loading) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: msg }];
    setMessages(newMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/copilot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Unknown error' }));
        const msg = err.detail || `Error ${res.status}`;
        throw new Error(res.status === 429 ? `Rate limited — ${msg}` : msg);
      }

      const data = await res.json();
      setMessages(m => [...m, { role: 'assistant', content: data.reply }]);
    } catch (e: any) {
      setError(e.message || 'Failed to reach Copilot');
      // Remove the user message if we failed
      setMessages(messages);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, height: 'calc(100vh - 120px)', width: '100%', maxWidth: 860 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-hi)', letterSpacing: '-0.03em' }}>Copilot</h1>
        <p style={{ marginTop: 6, fontSize: 15, color: 'var(--text-md)' }}>Powered by Gemini · AI-assisted program analysis</p>
      </div>

      {/* Chat pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', borderRadius: 14,
        overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', minHeight: 0 }}>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {messages.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ paddingTop: 32, textAlign: 'center' }}>
              {/* Logo */}
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(59,130,246,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" style={{ color: 'var(--ink)' }}>
                  <path d="M4 17V11a7 7 0 1 1 14 0v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
                  <path d="M2 13h3a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V13zM20 13h-3a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V13z"
                    stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/>
                </svg>
              </div>
              <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-hi)', marginBottom: 6 }}>How can I help?</p>
              <p style={{ fontSize: 14, color: 'var(--text-lo)', marginBottom: 24 }}>
                Ask about grants, schools, districts or program insights.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, maxWidth: 520, margin: '0 auto' }}>
                {STARTERS.map(s => (
                  <button key={s} onClick={() => send(s)} style={{
                    textAlign: 'left', fontSize: 13.5, padding: '11px 14px', borderRadius: 10,
                    background: 'var(--surface-raised)', color: 'var(--text-md)',
                    border: '1px solid var(--border)', cursor: 'pointer', lineHeight: 1.4,
                    transition: 'border-color 0.12s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-strong)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                  >{s}</button>
                ))}
              </div>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {messages.map((m, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
                style={{ display: 'flex', gap: 12, justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}
              >
                {m.role === 'assistant' && (
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(59,130,246,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2,
                    fontSize: 9, fontWeight: 700, color: 'var(--ink)' }}>MP</div>
                )}
                <div style={{
                  maxWidth: '72%', padding: '10px 14px', borderRadius: 12, fontSize: 14.5,
                  lineHeight: 1.65, whiteSpace: 'pre-wrap',
                  ...(m.role === 'user'
                    ? { background: 'var(--surface-raised)', color: 'var(--text-hi)', border: '1px solid var(--border)', borderTopRightRadius: 4 }
                    : { background: 'var(--bg)', color: 'var(--text-hi)', border: '1px solid var(--border)', borderTopLeftRadius: 4 }
                  ),
                }}>
                  {m.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing indicator */}
          {loading && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(59,130,246,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                fontSize: 9, fontWeight: 700, color: 'var(--ink)' }}>MP</div>
              <div style={{ padding: '10px 14px', borderRadius: 12, borderTopLeftRadius: 4,
                background: 'var(--bg)', border: '1px solid var(--border)', display: 'flex', gap: 5, alignItems: 'center' }}>
                {[0, 0.18, 0.36].map(d => (
                  <motion.span key={d} animate={{ opacity: [0.25, 1, 0.25] }}
                    transition={{ repeat: Infinity, duration: 1.1, delay: d }}
                    style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--text-lo)', display: 'block' }} />
                ))}
              </div>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 10, background: 'rgba(248,113,113,0.08)',
              border: '1px solid rgba(248,113,113,0.2)', color: 'var(--red)', fontSize: 13.5 }}>
              ⚠ {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input bar */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '14px 16px' }}>
          <form onSubmit={e => { e.preventDefault(); send(input); }}
            style={{ display: 'flex', alignItems: 'center', gap: 10,
              background: 'var(--surface-raised)', borderRadius: 12, padding: '8px 8px 8px 16px',
              border: '1px solid var(--border)' }}>
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask anything about your programs…"
              disabled={loading}
              style={{ flex: 1, background: 'transparent', outline: 'none',
                fontSize: 14.5, color: 'var(--text-hi)', border: 'none' }}
            />
            <button type="submit" disabled={!input.trim() || loading}
              style={{ width: 36, height: 36, borderRadius: 10, border: 'none', cursor: 'pointer',
                background: (!input.trim() || loading) ? 'var(--overlay)' : 'var(--ink)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.15s', flexShrink: 0 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 12V2M3 6l4-4 4 4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </form>
          <p style={{ marginTop: 8, fontSize: 12, color: 'var(--text-lo)', textAlign: 'center' }}>
            Gemini 2.0 Flash · Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}

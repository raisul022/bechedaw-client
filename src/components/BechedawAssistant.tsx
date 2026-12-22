'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { apiFetch, formatBDT } from '@/lib/api';

interface RecommendedListing {
  id: string;
  title: string;
  priceBDT: number;
  condition: string;
  location: string;
  image?: string;
  url: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  listings?: RecommendedListing[];
}

const SAMPLE_PROMPTS = [
  'I need a used iPhone under 30,000 BDT in Dhaka',
  'Show me laptops or headphones available right now',
  'How does seller verification & payment work?',
];

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hi! I am **Bechedaw Assistant**, your AI shopping guide. Ask me to find verified pre-owned listings by budget, category, or location, or ask anything about buying & selling on Bechedaw.com!',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{ reply: string; recommendedListings: RecommendedListing[] }>(
        '/api/ai/assistant',
        {
          method: 'POST',
          auth: false,
          body: JSON.stringify({
            message: trimmed,
            history: nextMessages.slice(-6).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.data.reply,
          listings: res.data.recommendedListings || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error
              ? err.message
              : 'Sorry, I encountered a connection issue. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 no-print">
      {open && (
        <div className="mb-3 flex h-[500px] w-[350px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[390px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-teal-700 px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">Bechedaw Assistant</h3>
                <p className="text-[11px] text-teal-100">AI Shopping &amp; Platform Guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded-lg p-1 text-teal-100 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-teal-700 text-white'
                      : 'border border-slate-200 bg-white text-slate-800 shadow-xs'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.listings && msg.listings.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-2">
                    {msg.listings.map((item) => (
                      <Link
                        key={item.id}
                        href={item.url}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 shadow-xs transition hover:border-teal-400"
                      >
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=120&q=80'}
                          alt={item.title}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-900">{item.title}</p>
                          <p className="text-xs font-bold text-teal-700">{formatBDT(item.priceBDT)}</p>
                          <p className="truncate text-[11px] text-slate-500">
                            {item.condition} · {item.location}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
                <span>Searching live marketplace listings...</span>
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="space-y-1.5 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  Try asking:
                </p>
                {SAMPLE_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 transition hover:border-teal-400 hover:text-teal-700"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, prices..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-teal-600 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white transition hover:bg-teal-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-xl transition hover:scale-105 hover:bg-teal-800"
      >
        <Sparkles className="h-4 w-4 text-amber-300" />
        <span>Bechedaw AI</span>
      </button>
    </div>
  );
}

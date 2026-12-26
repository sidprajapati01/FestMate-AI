import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bot,
  Copy,
  Loader2,
  MessageSquarePlus,
  RotateCw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { SEED_FAQS, SEED_VENUES } from '../data/seed';
import type { ChatMessage, ChatThread } from '../types';

const SUGGESTED_PROMPTS = [
  'Which Day 1 events match my AI & Coding skills without overlapping?',
  'What is the team size and venue for eMUlate 24H Hackathon?',
  'How do I get to Seminar Hall B from Main Auditorium?',
  'Give me a relaxed afternoon plan for Day 2.',
];

export default function AiFestmateChat() {
  const {
    chatThreads,
    setChatThreads,
    events,
    profile,
    navigate,
    showToast,
  } = useApp();

  const [activeThreadId, setActiveThreadId] = useState<string>(chatThreads[0]?.id || '');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === activeThreadId) || chatThreads[0],
    [chatThreads, activeThreadId]
  );

  const publicEvents = useMemo(
    () => events.filter((e) => e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live'),
    [events]
  );

  const createNewThread = () => {
    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      title: 'New Festival Chat',
      subtitle: 'Just now',
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          text: 'Hi! I’m FestMate AI. Ask me about eMUlate 2027 events, non-overlapping schedules, team rules, or campus venues.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };
    setChatThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  };

  const clearActiveThread = () => {
    if (!activeThread) return;
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                {
                  id: `cleared-${Date.now()}`,
                  role: 'assistant',
                  text: 'Thread cleared. What would you like to explore for eMUlate 2027?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }
          : t
      )
    );
    showToast('Conversation cleared.', 'info');
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending || !activeThread) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: now,
    };

    const updatedHistory = [...activeThread.messages, userMsg];
    setInput('');
    setSending(true);

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              title: t.title === 'New Festival Chat' ? trimmed.slice(0, 28) : t.title,
              subtitle: 'Active thread',
              messages: [...t.messages, userMsg],
            }
          : t
      )
    );

    setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory,
          events: publicEvents,
          venues: SEED_VENUES,
          faqs: SEED_FAQS,
          userProfile: profile,
        }),
      });
      const data = await res.json();
      const assistantMsg: ChatMessage = !res.ok
        ? {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: data.error || 'Unable to reach FestMate AI right now.',
            isError: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          }
        : {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply,
            recommendedEventIds: Array.isArray(data.recommendedEventIds) ? data.recommendedEventIds : [],
            toolSummary: data.toolSummary,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

      setChatThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? { ...t, messages: [...t.messages, assistantMsg] } : t))
      );
    } catch {
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        text: 'Network error while connecting to FestMate AI. Please check your connection and try again.',
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? { ...t, messages: [...t.messages, errMsg] } : t))
      );
    } finally {
      setSending(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleFeedback = (msgId: string, vote: 'up' | 'down') => {
    if (!activeThread) return;
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === msgId ? { ...m, feedback: m.feedback === vote ? null : vote } : m
              ),
            }
          : t
      )
    );
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Response copied.');
    } catch {
      showToast('Unable to copy text.', 'error');
    }
  };

  const retryLastUserMessage = () => {
    if (!activeThread) return;
    const lastUser = [...activeThread.messages].reverse().find((m) => m.role === 'user');
    if (lastUser) void sendMessage(lastUser.text);
  };

  return (
    <PortalShell
      portal="student"
      activeKey="ai-chat"
      headerTitle="FestMate AI Assistant"
      headerSubtitle="eMUlate 2027 Concierge"
      fullBleed
      headerRight={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearActiveThread}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-on-surface-variant hover:text-error cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Clear</span>
          </button>
          <button
            type="button"
            onClick={createNewThread}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      }
    >
      <div className="flex-1 flex min-h-[calc(100vh-4rem)]">
        {/* Thread History Sidebar */}
        <aside className="hidden md:flex md:flex-col w-72 border-r border-light-outline-variant bg-light-surface-container-lowest shrink-0">
          <div className="p-4 border-b border-light-outline-variant">
            <h2 className="font-headline text-xs font-bold uppercase tracking-wider text-light-on-surface-variant">
              Conversations
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
            {chatThreads.map((thread) => {
              const isActive = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveThreadId(thread.id)}
                  className={`text-left p-3 rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-light-accent-container text-light-on-accent-container'
                      : 'hover:bg-light-surface-container-low text-light-on-surface'
                  }`}
                >
                  <p className="text-xs font-bold truncate">{thread.title}</p>
                  <p className="text-[11px] opacity-75 mt-0.5">{thread.subtitle}</p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Chat Area */}
        <section className="flex-1 flex flex-col bg-light-surface min-w-0">
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 flex flex-col gap-4 max-w-4xl w-full mx-auto">
            {activeThread?.messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] sm:max-w-lg rounded-2xl rounded-br-sm bg-light-accent text-light-on-accent px-4 py-3 text-sm leading-relaxed">
                      <p>{msg.text}</p>
                      <p className="text-[10px] text-white/75 text-right mt-1">{msg.timestamp}</p>
                    </div>
                  </div>
                );
              }

              const linkedEvents = (msg.recommendedEventIds || [])
                .map((id) => events.find((e) => e.id === id))
                .filter(Boolean);

              return (
                <div key={msg.id} className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-deep-navy text-highlight-cyan flex items-center justify-center shrink-0 mt-0.5">
                    {msg.isError ? <AlertCircle className="w-4 h-4 text-error" /> : <Bot className="w-4 h-4" />}
                  </span>
                  <div className="flex-1 max-w-2xl flex flex-col gap-2 min-w-0">
                    <div
                      className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 text-sm leading-relaxed ${
                        msg.isError
                          ? 'bg-error-container border-error/30 text-on-error-container'
                          : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      {msg.toolSummary && (
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-light-accent mb-2">
                          <Sparkles className="w-3 h-3" />
                          <span>{msg.toolSummary}</span>
                        </p>
                      )}
                      <p className="whitespace-pre-line">{msg.text}</p>

                      {linkedEvents.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-light-outline-variant">
                          {linkedEvents.map((ev) =>
                            ev ? (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() => navigate('event-details', { eventId: ev.id })}
                                className="text-left p-3 rounded-xl bg-light-surface-container-low border border-light-outline-variant hover:border-light-accent transition-colors cursor-pointer"
                              >
                                <span className="text-[10px] font-semibold uppercase text-light-accent">
                                  {ev.category}
                                </span>
                                <p className="text-xs font-bold text-light-primary mt-0.5">{ev.title}</p>
                                <p className="text-[11px] text-light-on-surface-variant mt-0.5">
                                  Day {ev.day} • {ev.timeSlot}
                                </p>
                                <p className="text-[11px] text-light-on-surface-variant truncate">{ev.venue}</p>
                              </button>
                            ) : null
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-light-on-surface-variant px-1">
                      <span>{msg.timestamp}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.text)}
                        className="p-1 hover:text-light-primary cursor-pointer"
                        aria-label="Copy message"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={retryLastUserMessage}
                        className="p-1 hover:text-light-primary cursor-pointer"
                        aria-label="Retry response"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'up')}
                        className={`p-1 cursor-pointer ${msg.feedback === 'up' ? 'text-success' : 'hover:text-light-primary'}`}
                        aria-label="Helpful"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeedback(msg.id, 'down')}
                        className={`p-1 cursor-pointer ${msg.feedback === 'down' ? 'text-error' : 'hover:text-light-primary'}`}
                        aria-label="Not helpful"
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-center gap-3 text-xs font-semibold text-light-on-surface-variant">
                <span className="w-8 h-8 rounded-lg bg-deep-navy text-highlight-cyan flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </span>
                <span>FestMate AI is checking eMUlate 2027 events &amp; schedule...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Suggested Prompts + Composer */}
          <div className="border-t border-light-outline-variant bg-light-surface-container-lowest p-4">
            <div className="max-w-4xl mx-auto flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(prompt)}
                    className="px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-[11px] font-semibold text-light-on-surface-variant hover:border-light-accent hover:text-light-primary cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={sending}
                  placeholder="Ask FestMate AI about events, rules, venues, or conflicts..."
                  className="flex-1 px-4 py-3 rounded-xl border border-light-outline-variant bg-light-surface text-sm focus:outline-none focus:border-light-accent"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </div>
    </PortalShell>
  );
}

import { useMemo, useState } from 'react';
import { Bot, HelpCircle, Search } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { SEED_FAQS } from '../data/seed';

const FAQ_CATEGORIES = [
  'All',
  'Festival Information',
  'Event Registration',
  'Participation Rules',
  'Venues & Schedule',
  'AI Assistant',
] as const;

export default function FaqSupport() {
  const { navigate } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<(typeof FAQ_CATEGORIES)[number]>('All');

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SEED_FAQS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicHeader active="faq" />

      <section className="bg-deep-navy text-dark-on-surface border-b border-dark-outline-variant">
        <div className="max-w-4xl mx-auto px-4 lg:px-6 py-10 text-center flex flex-col items-center gap-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-indigo border border-dark-outline-variant text-xs font-semibold text-highlight-cyan">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Help Center &amp; FAQs</span>
          </span>
          <h1 className="font-headline text-3xl font-extrabold">How can we help you?</h1>
          <p className="text-sm text-dark-on-surface-variant max-w-xl">
            Find quick answers about registrations, team eligibility, campus venues, badges, and FestMate AI.
          </p>
          <div className="w-full max-w-lg flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-dark-indigo border border-dark-outline-variant">
            <Search className="w-4 h-4 text-dark-on-surface-variant shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. badge, team, overlap)..."
              className="w-full bg-transparent text-sm text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none"
            />
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-2">
          {FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-light-accent text-light-on-accent border-light-accent'
                  : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-accent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl divide-y divide-light-outline-variant overflow-hidden">
          {filteredFaqs.length === 0 ? (
            <div className="p-8 text-center text-sm text-light-on-surface-variant">
              No FAQs match your search. Try asking FestMate AI directly below.
            </div>
          ) : (
            filteredFaqs.map((faq, idx) => (
              <details key={faq.id} className="p-5 group" open={idx === 0}>
                <summary className="flex items-start justify-between gap-4 cursor-pointer list-none">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-light-accent">
                      {faq.category}
                    </span>
                    <h2 className="font-headline text-base font-bold text-light-primary mt-0.5">
                      {faq.question}
                    </h2>
                  </div>
                  <span className="text-light-accent text-lg font-bold shrink-0 group-open:hidden">+</span>
                  <span className="text-light-accent text-lg font-bold shrink-0 hidden group-open:inline">−</span>
                </summary>
                <p className="text-sm text-light-on-surface-variant mt-3 leading-relaxed">
                  {faq.answer}
                </p>
              </details>
            ))
          )}
        </div>

        {/* Still Need Help */}
        <div className="bg-dark-indigo text-dark-on-surface rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-bold">Still need help?</h2>
            <p className="text-xs text-dark-on-surface-variant mt-1">
              Ask FestMate AI for real-time answers about events, rules, schedule conflicts, and campus directions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('ai-chat')}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            <span>Ask FestMate AI</span>
          </button>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

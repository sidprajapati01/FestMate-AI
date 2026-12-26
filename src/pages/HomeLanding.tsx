import {
  ArrowRight,
  Bell,
  Bot,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Grid,
  Megaphone,
  MessageSquare,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useApp } from '../context/AppContext';
import { FESTIVAL_CATEGORIES, STITCH_IMAGES } from '../data/seed';

export function HomeLanding() {
  const { events, navigate } = useApp();
  const featuredEvents = events.filter((e) => e.isFeatured).slice(0, 4);

  const features = [
    {
      icon: <Search className="w-5 h-5" />,
      iconWrap: 'bg-light-accent-container text-light-on-accent-container',
      title: 'Smart Event Discovery',
      desc: 'Search events using natural language, department filters, skill level, and registration status.',
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      iconWrap: 'bg-light-ai-container text-light-on-ai-container',
      title: 'AI Festival Assistant',
      desc: 'Ask FestMate AI about event rules, venue directions, eligibility, and team requirements.',
    },
    {
      icon: <CalendarCheck className="w-5 h-5" />,
      iconWrap: 'bg-light-accent-container text-light-on-accent-container',
      title: 'Personalized Festival Schedule',
      desc: 'Build your personal multi-day plan with automatic overlap and time-conflict indicators.',
    },
    {
      icon: <UserCheck className="w-5 h-5" />,
      iconWrap: 'bg-success-container text-on-success-container',
      title: 'Event Registration',
      desc: 'Streamlined individual and team registration workflows with clear status tracking.',
    },
    {
      icon: <Compass className="w-5 h-5" />,
      iconWrap: 'bg-light-ai-container text-light-on-ai-container',
      title: 'Smart Recommendations',
      desc: 'Discover competitions and workshops matched to your department, skills, and interests.',
    },
    {
      icon: <Bell className="w-5 h-5" />,
      iconWrap: 'bg-warning-container text-on-warning-container',
      title: 'Festival Updates',
      desc: 'Stay informed on venue updates, schedule reminders, and organizer announcements.',
    },
  ];

  const steps = [
    { step: 'Step 1', accent: 'text-light-accent', title: 'Explore the Festival', desc: 'Browse tracks, venues, and festival highlights without logging in.' },
    { step: 'Step 2', accent: 'text-light-accent', title: 'Discover Events', desc: 'Filter by department, day, team size, or natural language query.' },
    { step: 'Step 3', accent: 'text-light-ai-violet', title: 'Ask AI for Recommendations', desc: 'Get tailored suggestions based on your skills and free slots.' },
    { step: 'Step 4', accent: 'text-light-accent', title: 'Register and Plan', desc: 'Submit your registration and lock in a conflict-free schedule.' },
    { step: 'Step 5', accent: 'text-on-success-container', title: 'Enjoy Your Festival', desc: 'Navigate venues smoothly with reminders and live updates.' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <PublicHeader active="home" />

      <main className="flex-1">
        {/* HERO */}
        <section className="bg-deep-navy text-dark-on-surface border-b border-dark-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <div className="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full bg-dark-indigo border border-dark-outline-variant">
                <span className="text-xs font-semibold text-dark-primary">
                  Marwadi University • eMUlate 2027 • Demo Preview
                </span>
              </div>

              <h1 className="font-display text-4xl lg:text-[48px] lg:leading-[56px] font-extrabold tracking-tight text-dark-on-surface text-balance">
                Experience Your Festival Smarter with AI
              </h1>

              <p className="text-base text-dark-on-surface-variant max-w-prose leading-relaxed">
                Discover events, plan your festival journey, connect with opportunities, and get instant answers with your intelligent festival assistant.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary transition-colors text-sm font-semibold cursor-pointer"
                >
                  <span>Explore Events</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('ai-chat')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-dark-indigo border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container transition-colors text-sm font-semibold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-highlight-cyan" />
                  <span>Ask FestMate AI</span>
                </button>
              </div>

              <p className="text-xs text-dark-on-surface-variant">
                “Your Fest. Your AI. Your Experience.” • Sample data shown for eMUlate 2027 prototype.
              </p>
            </div>

            {/* HERO VISUAL */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 bg-dark-surface-container border border-dark-outline-variant rounded-2xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-ai-violet text-light-on-ai-violet">
                      <Bot className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-dark-on-surface">FestMate AI Assistant</p>
                      <p className="text-xs text-dark-on-surface-variant">Smart Discovery &amp; Conflict-Free Planning</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-highlight-cyan">Live AI</span>
                </div>
                <div className="bg-dark-surface-container-low border border-dark-outline-variant rounded-xl p-3.5 flex flex-col gap-1.5">
                  <p className="text-xs text-dark-on-surface-variant">
                    Student: “Find AI &amp; coding events on Day 1 without time overlap.”
                  </p>
                  <p className="text-sm text-dark-on-surface">
                    FestMate AI: Found 2 matches — AI Innovation Challenge (09:00 AM) and Competitive Coding Sprint (02:00 PM).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('event-details', { eventId: 'ai-innovation-challenge' })}
                className="bg-dark-surface-container border border-dark-outline-variant rounded-2xl overflow-hidden flex flex-col text-left hover:border-highlight-cyan/60 transition-colors cursor-pointer"
              >
                <ImageWithFallback
                  src={STITCH_IMAGES.aiChallenge}
                  alt="Students collaborating at the AI Innovation Challenge"
                  className="w-full h-32 object-cover"
                  fallbackLabel="AI Innovation Challenge"
                />
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-highlight-cyan">AI &amp; Data Science</span>
                  <p className="font-headline text-sm font-bold text-dark-on-surface">AI Innovation Challenge</p>
                  <p className="text-xs text-dark-on-surface-variant tabular-nums">Feb 18 • 09:00 AM • Main Auditorium</p>
                </div>
              </button>

              <div className="bg-dark-surface-container border border-dark-outline-variant rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-dark-on-surface">My Schedule Preview</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-brand" />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="p-2.5 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
                    <p className="text-xs font-semibold text-dark-on-surface tabular-nums">09:00 AM • AI Challenge</p>
                    <p className="text-[11px] text-dark-on-surface-variant">Registered • Sample Slot</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
                    <p className="text-xs font-semibold text-dark-on-surface tabular-nums">02:00 PM • Coding Sprint</p>
                    <p className="text-[11px] text-dark-on-surface-variant">No Conflicts Detected</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HIGHLIGHTS STRIP */}
        <section className="bg-light-surface-container-lowest border-b border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: <Grid className="w-4 h-4 text-light-accent" />, label: '11+ Categories' },
              { icon: <Megaphone className="w-4 h-4 text-light-accent" />, label: 'Live Festival Info' },
              { icon: <Compass className="w-4 h-4 text-light-accent" />, label: 'Event Discovery' },
              { icon: <Sparkles className="w-4 h-4 text-light-ai-violet" />, label: 'AI Recommendations' },
              { icon: <Bot className="w-4 h-4 text-light-ai-violet" />, label: '24/7 AI Assistant' },
              { icon: <Calendar className="w-4 h-4 text-success" />, label: 'Smart Schedules' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                {item.icon}
                <span className="text-xs font-semibold text-light-primary whitespace-nowrap">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
          <div className="flex flex-col gap-2 mb-8 max-w-2xl">
            <h2 className="font-headline text-3xl font-bold text-light-primary text-balance">
              Everything You Need for eMUlate 2027
            </h2>
            <p className="text-base text-light-on-surface-variant">
              Built for students, event organizers, and university administrators on one unified platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {features.map((f) => (
              <article
                key={f.title}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col gap-3 h-full"
              >
                <span className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${f.iconWrap}`}>
                  {f.icon}
                </span>
                <h3 className="font-headline text-lg font-semibold text-light-primary">{f.title}</h3>
                <p className="text-sm text-light-on-surface-variant leading-relaxed">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="bg-light-surface-container-low border-y border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
            <div className="flex flex-col gap-1.5 mb-8">
              <h2 className="font-headline text-2xl font-bold text-light-primary">How FestMate AI Works</h2>
              <p className="text-sm text-light-on-surface-variant">
                Five simple steps from exploring eMUlate 2027 to enjoying your personalized campus festival.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {steps.map((s) => (
                <div
                  key={s.step}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-1.5"
                >
                  <span className={`text-xs font-semibold ${s.accent}`}>{s.step}</span>
                  <h3 className="font-headline text-base font-bold text-light-primary">{s.title}</h3>
                  <p className="text-xs text-light-on-surface-variant leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* UPCOMING EVENTS */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-2xl font-bold text-light-primary">Upcoming Events (Sample Demo)</h2>
              <p className="text-sm text-light-on-surface-variant">
                Sample eMUlate 2027 events for prototype demonstration. Official university schedules will sync once published.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-light-accent hover:underline cursor-pointer"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {featuredEvents.map((ev) => (
              <article
                key={ev.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between h-full"
              >
                <div>
                  <ImageWithFallback
                    src={ev.image}
                    alt={ev.title}
                    className="w-full h-40 object-cover"
                    fallbackLabel={ev.title}
                  />
                  <div className="p-4 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-light-accent truncate">{ev.category}</span>
                      <span className={ev.status === 'Closing Soon' ? 'text-warning' : 'text-success'}>
                        {ev.status}
                      </span>
                    </div>
                    <h3 className="font-headline text-base font-bold text-light-primary">{ev.title}</h3>
                    <p className="text-xs text-light-on-surface-variant leading-relaxed">{ev.shortDesc}</p>
                    <p className="text-xs text-light-on-surface-variant tabular-nums">
                      {ev.date} • {ev.timeSlot.split(' – ')[0]} • {ev.venue.split(',')[0]}
                    </p>
                  </div>
                </div>
                <footer className="px-4 py-3 bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('event-details', { eventId: ev.id })}
                    className="px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('event-details', { eventId: ev.id, tab: 'register' })}
                    className="px-3.5 py-1.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary text-xs font-semibold cursor-pointer"
                  >
                    Register
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="bg-light-surface-container-lowest border-y border-light-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
            <h2 className="font-headline text-2xl font-bold text-light-primary mb-6">Explore Festival Categories</h2>
            <div className="flex flex-wrap gap-2.5">
              {FESTIVAL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => navigate('explore', { category: cat })}
                  className={`px-4 py-2 rounded-full border text-sm font-semibold transition-colors cursor-pointer ${
                    cat === 'AI & Data Science'
                      ? 'bg-light-ai-container border-light-outline-variant text-light-on-ai-container hover:border-light-ai-violet'
                      : 'bg-light-surface-container border-light-outline-variant text-light-primary hover:border-light-accent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* AI PROMO & CTA */}
        <section className="max-w-7xl mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-dark-indigo text-dark-on-surface rounded-3xl p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-highlight-cyan">AI Festival Concierge</span>
              <h2 className="font-headline text-2xl font-bold text-dark-on-surface">
                Meet Your Personal Festival AI
              </h2>
              <p className="text-sm text-dark-on-surface-variant leading-relaxed">
                Ask questions, discover events, plan your schedule, and get personalized recommendations.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => navigate('ai-chat')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-light-ai-violet text-light-on-ai-violet hover:bg-electric-blue transition-colors text-sm font-semibold cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat with FestMate</span>
              </button>
            </div>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-3xl p-8 flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-light-accent">Marwadi University • Rajkot</span>
              <h2 className="font-headline text-2xl font-bold text-light-primary">
                Ready to Explore eMUlate 2027?
              </h2>
              <p className="text-sm text-light-on-surface-variant leading-relaxed">
                Jump into the event catalog or switch between Student, Organizer, and Admin portals.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary transition-colors text-sm font-semibold cursor-pointer"
              >
                <span>Discover the Festival</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('organizer-dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low text-sm font-semibold cursor-pointer"
              >
                Organizer Portal
              </button>
              <button
                type="button"
                onClick={() => navigate('admin-dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low text-sm font-semibold cursor-pointer"
              >
                Admin Console
              </button>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

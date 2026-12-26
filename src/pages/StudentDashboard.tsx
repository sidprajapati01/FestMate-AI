import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';

export default function StudentDashboard() {
  const {
    profile,
    events,
    registrations,
    savedEventIds,
    scheduleEventIds,
    notifications,
    navOpts,
    navigate,
    cancelRegistration,
    toggleSavedEvent,
    markNotificationRead,
  } = useApp();

  const initialTab =
    navOpts.tab === 'registrations' || navOpts.tab === 'saved' ? navOpts.tab : 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'registrations' | 'saved'>(initialTab);

  useEffect(() => {
    if (navOpts.tab === 'registrations' || navOpts.tab === 'saved' || navOpts.tab === 'overview') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const savedEvents = useMemo(
    () => events.filter((e) => savedEventIds.includes(e.id)),
    [events, savedEventIds]
  );

  const recommendedEvents = useMemo(
    () =>
      events
        .filter(
          (e) =>
            (e.status === 'Open' || e.status === 'Closing Soon') &&
            !registrations.some((r) => r.eventId === e.id)
        )
        .sort((a, b) => b.popularityScore - a.popularityScore)
        .slice(0, 3),
    [events, registrations]
  );

  const day1Schedule = useMemo(
    () =>
      events
        .filter((e) => e.day === 1 && scheduleEventIds.includes(e.id))
        .sort((a, b) => a.startHour - b.startHour),
    [events, scheduleEventIds]
  );

  const scheduleCompletion = Math.min(100, Math.round((scheduleEventIds.length / 4) * 100));

  const headerTitle =
    activeTab === 'registrations'
      ? 'My Registrations'
      : activeTab === 'saved'
      ? 'Saved Events'
      : `Welcome, ${profile.name.split(' ')[0]}`;

  return (
    <PortalShell
      portal="student"
      activeKey={activeTab}
      onSelectKey={(k) => {
        if (k === 'overview' || k === 'registrations' || k === 'saved') setActiveTab(k);
      }}
      headerTitle={headerTitle}
      headerSubtitle="eMUlate 2027 • Feb 18–20"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('ai-chat')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-deep-navy text-dark-on-surface text-xs font-semibold hover:bg-dark-indigo cursor-pointer"
        >
          <Bot className="w-4 h-4 text-highlight-cyan" />
          <span className="hidden sm:inline">Ask FestMate AI</span>
        </button>
      }
    >
      {/* Inline Sub-tab Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        {(
          [
            { key: 'overview', label: 'Overview' },
            { key: 'registrations', label: `My Registrations (${registrations.length})` },
            { key: 'saved', label: `Saved Events (${savedEvents.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? 'bg-light-accent text-light-on-accent'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Registered Events</span>
                <Ticket className="w-4 h-4 text-light-accent" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {registrations.length}
              </p>
              <p className="text-xs text-success font-semibold">Active festival passes</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Upcoming Events</span>
                <Calendar className="w-4 h-4 text-highlight-cyan" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {scheduleEventIds.length}
              </p>
              <p className="text-xs text-light-on-surface-variant">In your personal plan</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Saved Events</span>
                <Bookmark className="w-4 h-4 text-light-ai-violet" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {savedEvents.length}
              </p>
              <p className="text-xs text-light-on-surface-variant">Bookmarked for review</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Schedule Completion</span>
                <CheckCircle2 className="w-4 h-4 text-success" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums">
                {scheduleCompletion}%
              </p>
              <div className="w-full h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
                <div className="h-full bg-light-accent rounded-full" style={{ width: `${scheduleCompletion}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Main Column */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* Upcoming Registered Events */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-base font-bold text-light-primary">
                    Upcoming Registered Events
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('registrations')}
                    className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                {registrations.length === 0 ? (
                  <p className="text-xs text-light-on-surface-variant py-4">
                    No active registrations yet. Explore events to grab your first pass!
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-light-outline-variant">
                    {registrations.slice(0, 3).map((reg) => (
                      <div key={reg.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate('event-details', { eventId: reg.eventId })}
                              className="text-sm font-bold text-light-primary hover:text-light-accent text-left cursor-pointer"
                            >
                              {reg.eventTitle}
                            </button>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                reg.status === 'Confirmed'
                                  ? 'bg-success-container text-on-success-container'
                                  : 'bg-warning-container text-on-warning-container'
                              }`}
                            >
                              {reg.status}
                            </span>
                          </div>
                          <p className="text-xs text-light-on-surface-variant mt-0.5 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {reg.date} • {reg.timeSlot}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              {reg.venue}
                            </span>
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-light-on-surface-variant tabular-nums">
                          ID: {reg.id}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Personalized Event Recommendations */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-light-ai-violet" />
                    <h2 className="font-headline text-base font-bold text-light-primary">
                      Personalized Event Recommendations
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('ai-recommendations')}
                    className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                  >
                    Open AI Match
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="border border-light-outline-variant rounded-xl overflow-hidden flex flex-col"
                    >
                      <div className="h-24 bg-deep-navy">
                        <ImageWithFallback src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-3 flex-1 flex flex-col gap-1.5">
                        <span className="text-[10px] font-semibold uppercase text-light-accent">{ev.category}</span>
                        <h3 className="text-xs font-bold text-light-primary line-clamp-1">{ev.title}</h3>
                        <p className="text-[11px] text-light-on-surface-variant">Day {ev.day} • {ev.timeSlot}</p>
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: ev.id })}
                          className="mt-auto pt-2 text-xs font-semibold text-light-accent hover:underline text-left cursor-pointer"
                        >
                          View Details →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Sidebar Cards */}
            <div className="lg:col-span-4 flex flex-col gap-5">
              {/* Ask FestMate AI */}
              <div className="bg-dark-indigo text-dark-on-surface rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-highlight-cyan text-xs font-semibold">
                  <Bot className="w-4 h-4" />
                  <span>Ask FestMate AI</span>
                </div>
                <h2 className="font-headline text-base font-bold">Need help optimizing Day 1?</h2>
                <p className="text-xs text-dark-on-surface-variant leading-relaxed">
                  Check for overlaps between your hackathons and workshops, or discover events matching your {profile.department} skills.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => navigate('ai-chat')}
                    className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                  >
                    Open AI Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('ai-recommendations', { tab: 'schedule' })}
                    className="w-full py-2 rounded-lg border border-dark-outline-variant text-xs font-semibold text-dark-on-surface hover:border-highlight-cyan cursor-pointer"
                  >
                    Build Conflict-Free Plan
                  </button>
                </div>
              </div>

              {/* Day 1 Schedule Preview */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-sm font-bold text-light-primary">Day 1 Schedule Preview</h2>
                  <button
                    type="button"
                    onClick={() => navigate('schedule')}
                    className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                  >
                    Full Grid
                  </button>
                </div>
                {day1Schedule.length === 0 ? (
                  <p className="text-xs text-light-on-surface-variant">No Day 1 events in your plan yet.</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {day1Schedule.map((ev) => (
                      <div key={ev.id} className="p-3 rounded-lg bg-light-surface-container-low flex flex-col gap-0.5">
                        <span className="text-[11px] font-semibold text-light-accent tabular-nums">{ev.timeSlot}</span>
                        <span className="text-xs font-bold text-light-primary">{ev.title}</span>
                        <span className="text-[11px] text-light-on-surface-variant">{ev.venue}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Notifications */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-light-accent" />
                    <h2 className="font-headline text-sm font-bold text-light-primary">Recent Notifications</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('student-profile', { tab: 'notifications' })}
                    className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                  >
                    All
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {notifications.slice(0, 3).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        n.read
                          ? 'border-light-outline-variant bg-light-surface-container-lowest'
                          : 'border-light-accent/30 bg-light-accent-container/40'
                      }`}
                    >
                      <p className="text-xs font-bold text-light-primary">{n.title}</p>
                      <p className="text-[11px] text-light-on-surface-variant mt-0.5">{n.timestamp}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'registrations' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="p-5 border-b border-light-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-base font-bold text-light-primary">Event Registrations &amp; Passes</h2>
              <p className="text-xs text-light-on-surface-variant">Sample prototype passes stored locally in your browser.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="px-3.5 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
            >
              Browse More Events
            </button>
          </div>

          {registrations.length === 0 ? (
            <div className="p-10 text-center text-sm text-light-on-surface-variant">
              You have no active registrations.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-light-surface-container-low text-light-on-surface-variant uppercase tracking-wide">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Pass ID</th>
                    <th className="px-5 py-3 font-semibold">Event</th>
                    <th className="px-5 py-3 font-semibold">Schedule</th>
                    <th className="px-5 py-3 font-semibold">Team</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-light-surface-container-low/40">
                      <td className="px-5 py-3.5 font-semibold text-light-primary tabular-nums whitespace-nowrap">{reg.id}</td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: reg.eventId })}
                          className="font-bold text-light-primary hover:text-light-accent cursor-pointer text-left"
                        >
                          {reg.eventTitle}
                        </button>
                        <p className="text-[11px] text-light-on-surface-variant">{reg.venue}</p>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-light-on-surface-variant">
                        {reg.date}
                        <p className="text-[11px]">{reg.timeSlot}</p>
                      </td>
                      <td className="px-5 py-3.5 text-light-on-surface-variant whitespace-nowrap">{reg.teamName}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            reg.status === 'Confirmed'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => cancelRegistration(reg.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-error/30 text-error hover:bg-error-container text-xs font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="flex flex-col gap-4">
          {savedEvents.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <Bookmark className="w-8 h-8 text-light-on-surface-variant" />
              <p className="text-sm font-semibold text-light-primary">No saved events yet</p>
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
              >
                Explore Events
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {savedEvents.map((event) => (
                <article
                  key={event.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col"
                >
                  <div className="h-36 bg-deep-navy">
                    <ImageWithFallback src={event.image} alt={event.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <span className="text-[11px] font-semibold text-light-accent">{event.category}</span>
                    <h3 className="font-headline text-base font-bold text-light-primary">{event.title}</h3>
                    <p className="text-xs text-light-on-surface-variant line-clamp-2">{event.shortDesc}</p>
                    <p className="text-xs text-light-on-surface-variant mt-auto pt-2">
                      Day {event.day} • {event.timeSlot}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleSavedEvent(event.id)}
                        className="py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-error hover:bg-error-container cursor-pointer"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('event-details', { eventId: event.id, tab: 'register' })}
                        className="py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                      >
                        Register
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </PortalShell>
  );
}

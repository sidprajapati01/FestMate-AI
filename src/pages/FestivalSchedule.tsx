import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  Clock,
  MapPin,
  MinusCircle,
  PlusCircle,
  Sparkles,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { useApp } from '../context/AppContext';
import type { FestivalEvent } from '../types';

function eventsOverlap(a: FestivalEvent, b: FestivalEvent): boolean {
  if (a.id === b.id || a.day !== b.day) return false;
  return a.startHour < b.endHour && a.endHour > b.startHour;
}

export default function FestivalSchedule() {
  const { events, scheduleEventIds, toggleScheduleEvent, navigate, showToast } = useApp();
  const [selectedDay, setSelectedDay] = useState<1 | 2 | 3>(1);
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  const publicEvents = useMemo(
    () => events.filter((e) => e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live'),
    [events]
  );

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publicEvents.map((e) => e.category))).sort();
    return ['All Categories', ...unique];
  }, [publicEvents]);

  const dayEvents = useMemo(() => {
    return publicEvents
      .filter((e) => e.day === selectedDay)
      .filter((e) => categoryFilter === 'All Categories' || e.category === categoryFilter)
      .sort((a, b) => a.startHour - b.startHour);
  }, [publicEvents, selectedDay, categoryFilter]);

  const plannedDayEvents = useMemo(() => {
    return publicEvents
      .filter((e) => e.day === selectedDay && scheduleEventIds.includes(e.id))
      .sort((a, b) => a.startHour - b.startHour);
  }, [publicEvents, selectedDay, scheduleEventIds]);

  const conflictIds = useMemo(() => {
    const set = new Set<string>();
    for (let i = 0; i < plannedDayEvents.length; i += 1) {
      for (let j = i + 1; j < plannedDayEvents.length; j += 1) {
        if (eventsOverlap(plannedDayEvents[i], plannedDayEvents[j])) {
          set.add(plannedDayEvents[i].id);
          set.add(plannedDayEvents[j].id);
        }
      }
    }
    return set;
  }, [plannedDayEvents]);

  const dayLabels: Record<1 | 2 | 3, string> = {
    1: 'Day 1 • Feb 18, 2027',
    2: 'Day 2 • Feb 19, 2027',
    3: 'Day 3 • Feb 20, 2027',
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicHeader active="schedule" />

      <section className="bg-deep-navy text-dark-on-surface border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan mb-1">
              Personal Itinerary Builder
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold">Festival Schedule</h1>
            <p className="text-sm text-dark-on-surface-variant mt-1 max-w-2xl">
              Compare sessions across all three days of eMUlate 2027 with live time-conflict detection.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('ai-recommendations', { tab: 'schedule' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary transition-colors cursor-pointer self-start md:self-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Optimize with AI</span>
          </button>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Timeline Column */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          {/* Controls */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {([1, 2, 3] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDay(d)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedDay === d
                      ? 'bg-light-accent text-light-on-accent'
                      : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-outline-variant/50'
                  }`}
                >
                  {dayLabels[d]}
                </button>
              ))}
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold text-light-primary focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Current Time Indicator */}
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-light-accent-container/60 border border-light-accent/25 text-xs font-semibold text-light-on-accent-container">
            <Clock className="w-4 h-4 text-light-accent shrink-0" />
            <span>
              Opening Keynote kicks off at 08:30 AM in Main Auditorium (Block A). Check-in desks open 30 minutes prior.
            </span>
          </div>

          {/* Cards */}
          <div className="flex flex-col gap-3">
            {dayEvents.length === 0 ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 text-center text-sm text-light-on-surface-variant">
                No sessions match the selected category on Day {selectedDay}.
              </div>
            ) : (
              dayEvents.map((event) => {
                const inPlan = scheduleEventIds.includes(event.id);
                const hasConflict = inPlan && conflictIds.has(event.id);
                return (
                  <article
                    key={event.id}
                    className={`bg-light-surface-container-lowest border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-colors ${
                      hasConflict
                        ? 'border-error/60 bg-error-container/20'
                        : inPlan
                        ? 'border-light-accent/60'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <div className="sm:w-40 shrink-0 flex flex-col gap-1">
                      <span className="text-sm font-bold text-light-primary tabular-nums">
                        {event.timeSlot}
                      </span>
                      <span className="text-xs font-semibold text-light-accent">{event.category}</span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: event.id })}
                          className="font-headline text-base font-bold text-light-primary hover:text-light-accent text-left cursor-pointer"
                        >
                          {event.title}
                        </button>
                        {hasConflict && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container text-on-error-container text-[11px] font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Time Conflict</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-light-on-surface-variant">{event.shortDesc}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-light-on-surface-variant mt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {event.venue}
                        </span>
                        <span>{event.eventType} ({event.teamSizeLabel})</span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleScheduleEvent(event.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          inPlan
                            ? 'bg-light-surface-container-low text-light-primary border border-light-outline-variant hover:bg-error-container hover:text-on-error-container'
                            : 'bg-light-accent text-light-on-accent hover:bg-light-secondary'
                        }`}
                      >
                        {inPlan ? <MinusCircle className="w-3.5 h-3.5" /> : <PlusCircle className="w-3.5 h-3.5" />}
                        <span>{inPlan ? 'Remove' : 'Add to Plan'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('event-details', { eventId: event.id })}
                        className="px-3.5 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-on-surface-variant hover:text-light-primary cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Right Plan Builder Sidebar */}
        <aside className="lg:col-span-4 flex flex-col gap-4 sticky top-20">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <div className="flex items-center gap-2">
                <CalendarCheck2 className="w-5 h-5 text-light-accent" />
                <h2 className="font-headline text-base font-bold text-light-primary">
                  Build My Festival Plan
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-light-accent-container text-light-on-accent-container text-xs font-semibold tabular-nums">
                {plannedDayEvents.length}
              </span>
            </div>

            {conflictIds.size > 0 && (
              <div className="flex items-start gap-2.5 p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {conflictIds.size} overlapping sessions detected on Day {selectedDay}. Remove one or ask AI to optimize.
                </span>
              </div>
            )}

            {plannedDayEvents.length === 0 ? (
              <p className="text-xs text-light-on-surface-variant py-4 text-center">
                No events added for Day {selectedDay} yet. Click “Add to Plan” on any session to build your schedule.
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {plannedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className={`p-3 rounded-lg border flex items-start justify-between gap-2 ${
                      conflictIds.has(ev.id)
                        ? 'border-error/50 bg-error-container/20'
                        : 'border-light-outline-variant bg-light-surface-container-low/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-light-primary truncate">{ev.title}</p>
                      <p className="text-[11px] text-light-on-surface-variant tabular-nums">{ev.timeSlot}</p>
                      <p className="text-[11px] text-light-on-surface-variant truncate">{ev.venue}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleScheduleEvent(ev.id)}
                      className="text-xs font-semibold text-error hover:underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => navigate('ai-recommendations', { tab: 'schedule' })}
                className="w-full py-2.5 rounded-lg bg-deep-navy text-dark-on-surface text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-dark-indigo cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-highlight-cyan" />
                <span>Optimize with AI</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Personal schedule saved to Student Dashboard.');
                  navigate('student-dashboard');
                }}
                className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
              >
                Save Personal Plan
              </button>
            </div>
          </div>
        </aside>
      </main>

      <PublicFooter />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CalendarCheck2,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';

interface AiRecItem {
  eventId: string;
  fitLabel: string;
  reason: string;
}

interface AiScheduleSlot {
  timeRange: string;
  title: string;
  venue: string;
  note: string;
  eventId?: string;
  isBreak: boolean;
}

export default function AiRecommendations() {
  const {
    profile,
    events,
    savedEventIds,
    scheduleEventIds,
    toggleSavedEvent,
    toggleScheduleEvent,
    navOpts,
    navigate,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'recs' | 'schedule'>(
    navOpts.tab === 'schedule' ? 'schedule' : 'recs'
  );

  // AI Recommendations state
  const [aiRecs, setAiRecs] = useState<AiRecItem[] | null>(null);
  const [recsLoading, setRecsLoading] = useState(false);
  const [recsError, setRecsError] = useState<string | null>(null);

  // AI Schedule Planner state
  const [day, setDay] = useState<1 | 2 | 3>(1);
  const [availableWindow, setAvailableWindow] = useState('09:00 AM – 06:00 PM');
  const [breakPref, setBreakPref] = useState('60 min lunch break');
  const [scheduleSummary, setScheduleSummary] = useState<string | null>(null);
  const [scheduleSlots, setScheduleSlots] = useState<AiScheduleSlot[] | null>(null);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

  useEffect(() => {
    if (navOpts.tab === 'schedule' || navOpts.tab === 'recs') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const publicEvents = useMemo(
    () => events.filter((e) => e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live'),
    [events]
  );

  const defaultRecs = useMemo<AiRecItem[]>(() => {
    return [
      {
        eventId: 'ai-innovation-challenge',
        fitLabel: '98% Profile Match',
        reason: `Matches your ${profile.department} background and interest in AI & Data Science.`,
      },
      {
        eventId: 'emulate-hackathon',
        fitLabel: '95% Profile Match',
        reason: 'Ideal team sprint for applying Python, FastAPI, and React skills.',
      },
      {
        eventId: 'competitive-coding-sprint',
        fitLabel: '92% Profile Match',
        reason: 'Strong solo afternoon slot on Day 1 that does not overlap the morning AI challenge.',
      },
      {
        eventId: 'autonomous-robotics-workshop',
        fitLabel: '88% Profile Match',
        reason: 'Hands-on Day 2 session aligned with your Robotics interest.',
      },
    ].filter((rec) => publicEvents.some((e) => e.id === rec.eventId));
  }, [profile.department, publicEvents]);

  const displayedRecs = aiRecs || defaultRecs;

  const generateAiRecommendations = async () => {
    setRecsLoading(true);
    setRecsError(null);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'recs',
          userProfile: profile,
          events: publicEvents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRecsError(data.error || 'Unable to generate AI recommendations right now.');
        return;
      }
      if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        setAiRecs(data.recommendations);
        showToast('Fresh Gemini recommendations generated.');
      } else {
        setRecsError('No recommendations were returned. Please try again.');
      }
    } catch {
      setRecsError('Network error reaching FestMate AI. Please try again.');
    } finally {
      setRecsLoading(false);
    }
  };

  const buildOptimalSchedule = async () => {
    setScheduleLoading(true);
    setScheduleError(null);
    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'schedule',
          day,
          availableWindow,
          breakPref,
          userProfile: profile,
          events: publicEvents,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScheduleError(data.error || 'Unable to build AI schedule right now.');
        return;
      }
      if (Array.isArray(data.slots)) {
        setScheduleSummary(data.summary || `Conflict-free plan for Day ${day}.`);
        setScheduleSlots(data.slots);
        showToast(`AI schedule built for Day ${day}.`);
      } else {
        setScheduleError('Invalid schedule format returned. Please try again.');
      }
    } catch {
      setScheduleError('Network error reaching FestMate AI. Please try again.');
    } finally {
      setScheduleLoading(false);
    }
  };

  const applySlotsToPlan = () => {
    if (!scheduleSlots) return;
    let added = 0;
    scheduleSlots.forEach((slot) => {
      if (!slot.isBreak && slot.eventId && publicEvents.some((e) => e.id === slot.eventId)) {
        if (!scheduleEventIds.includes(slot.eventId)) {
          toggleScheduleEvent(slot.eventId);
          added += 1;
        }
      }
    });
    if (added > 0) {
      showToast(`Added ${added} event${added === 1 ? '' : 's'} to your personal schedule.`);
    } else {
      showToast('All suggested events are already in your schedule.', 'info');
    }
    navigate('schedule');
  };

  return (
    <PortalShell
      portal="student"
      activeKey="ai-recs"
      headerTitle="AI Recommendations & Schedule"
      headerSubtitle="Powered by FestMate AI"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('recs')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'recs'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Personalized Recommendations</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'schedule'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <CalendarCheck2 className="w-3.5 h-3.5" />
          <span>AI Schedule Builder</span>
        </button>
      </div>

      {activeTab === 'recs' ? (
        <div className="flex flex-col gap-5">
          {/* Matching Criteria Banner */}
          <div className="bg-deep-navy text-dark-on-surface rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan">
                Matching Criteria
              </p>
              <h2 className="font-headline text-xl font-bold">
                Curated for {profile.name} ({profile.department})
              </h2>
              <p className="text-xs text-dark-on-surface-variant">
                Interests: {profile.interests.join(', ')} • Skills: {profile.skills.join(', ')}
              </p>
            </div>
            <button
              type="button"
              disabled={recsLoading}
              onClick={generateAiRecommendations}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
            >
              {recsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{recsLoading ? 'Analyzing Catalog...' : 'Refresh with AI'}</span>
            </button>
          </div>

          {recsError && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-error-container text-on-error-container border border-error/30 text-sm font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{recsError}</span>
            </div>
          )}

          {/* Recommendation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedRecs.map((rec) => {
              const ev = publicEvents.find((e) => e.id === rec.eventId);
              if (!ev) return null;
              const isSaved = savedEventIds.includes(ev.id);
              return (
                <article
                  key={ev.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col sm:flex-row"
                >
                  <div className="sm:w-40 h-36 sm:h-auto bg-deep-navy shrink-0">
                    <ImageWithFallback src={ev.image} alt={ev.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-light-ai-container text-light-ai-violet text-[11px] font-semibold">
                        {rec.fitLabel}
                      </span>
                      <span className="text-[11px] font-semibold text-light-on-surface-variant">Day {ev.day}</span>
                    </div>
                    <h3 className="font-headline text-base font-bold text-light-primary">{ev.title}</h3>
                    <p className="text-xs text-light-on-surface-variant leading-relaxed">{rec.reason}</p>
                    <p className="text-[11px] text-light-on-surface-variant inline-flex items-center gap-1 mt-auto pt-1">
                      <Clock className="w-3.5 h-3.5" />
                      {ev.timeSlot} • {ev.venue}
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => navigate('event-details', { eventId: ev.id })}
                        className="py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSavedEvent(ev.id)}
                        className={`py-2 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer ${
                          isSaved
                            ? 'bg-light-accent-container text-light-on-accent-container border-light-accent/30'
                            : 'border-light-outline-variant text-light-primary'
                        }`}
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                        <span>{isSaved ? 'Saved' : 'Save Event'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <aside className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <h2 className="font-headline text-base font-bold text-light-primary">Plan Preferences</h2>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Festival Day</span>
              <select
                value={day}
                onChange={(e) => setDay(Number(e.target.value) as 1 | 2 | 3)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option value={1}>Day 1 — Feb 18, 2027</option>
                <option value={2}>Day 2 — Feb 19, 2027</option>
                <option value={3}>Day 3 — Feb 20, 2027</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Available Time Window</span>
              <select
                value={availableWindow}
                onChange={(e) => setAvailableWindow(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>09:00 AM – 06:00 PM</option>
                <option>09:00 AM – 02:00 PM</option>
                <option>12:00 PM – 09:00 PM</option>
                <option>Full Day (08:30 AM – 09:00 PM)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Break Preference</span>
              <select
                value={breakPref}
                onChange={(e) => setBreakPref(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>60 min lunch break</option>
                <option>30 min quick snack breaks</option>
                <option>Minimal breaks (pack maximum events)</option>
              </select>
            </label>

            <button
              type="button"
              disabled={scheduleLoading}
              onClick={buildOptimalSchedule}
              className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
            >
              {scheduleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{scheduleLoading ? 'Building Plan...' : 'Build Optimal Plan'}</span>
            </button>
          </aside>

          {/* Generated Timeline */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            {scheduleError && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-error-container text-on-error-container border border-error/30 text-sm font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{scheduleError}</span>
              </div>
            )}

            {!scheduleSlots ? (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
                <CalendarCheck2 className="w-10 h-10 text-light-accent" />
                <h3 className="font-headline text-base font-bold text-light-primary">
                  Ready to build your conflict-free itinerary
                </h3>
                <p className="text-xs text-light-on-surface-variant max-w-md">
                  Select your festival day, available window, and break preference, then click “Build Optimal Plan” to generate a tailored schedule using Gemini AI.
                </p>
              </div>
            ) : (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
                  <div>
                    <h2 className="font-headline text-lg font-bold text-light-primary">
                      Optimized Day {day} Itinerary
                    </h2>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">{scheduleSummary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={applySlotsToPlan}
                    className="px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                  >
                    Save Schedule
                  </button>
                </div>

                <div className="flex flex-col gap-3">
                  {scheduleSlots.map((slot, idx) => (
                    <div
                      key={`${slot.title}-${idx}`}
                      className={`p-4 rounded-xl border flex flex-col sm:flex-row gap-3 ${
                        slot.isBreak
                          ? 'border-dashed border-light-outline-variant bg-light-surface-container-low/60'
                          : 'border-light-accent/30 bg-light-accent-container/20'
                      }`}
                    >
                      <div className="sm:w-40 shrink-0 text-xs font-bold text-light-accent tabular-nums">
                        {slot.timeRange}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-light-primary">{slot.title}</h3>
                          {slot.isBreak && (
                            <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container text-[10px] font-semibold">
                              Break
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-light-on-surface-variant mt-0.5">{slot.note}</p>
                        <p className="text-[11px] text-light-on-surface-variant inline-flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {slot.venue}
                        </p>
                      </div>
                      {!slot.isBreak && slot.eventId && (
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: slot.eventId })}
                          className="self-start sm:self-center px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-lowest cursor-pointer"
                        >
                          Details
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </PortalShell>
  );
}

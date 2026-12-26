import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Megaphone,
  QrCode,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';

export default function OrganizerDashboard() {
  const {
    events,
    participants,
    opsTasks,
    announcements,
    checkedInBaseline,
    toggleOpsTask,
    addAnnouncement,
    navOpts,
    navigate,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>(
    navOpts.tab === 'analytics' ? 'analytics' : 'overview'
  );
  const [targetEvent, setTargetEvent] = useState('eMUlate 24H Hackathon (184 registered)');
  const [channel, setChannel] = useState('Portal + WhatsApp Summary');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (navOpts.tab === 'analytics' || navOpts.tab === 'overview') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const managedEvents = useMemo(
    () => events.filter((e) => e.isManagedByOrganizer),
    [events]
  );

  const totalRegistered = useMemo(
    () => managedEvents.reduce((sum, e) => sum + e.registeredCount, 0),
    [managedEvents]
  );
  const totalCapacity = useMemo(
    () => managedEvents.reduce((sum, e) => sum + e.capacity, 0),
    [managedEvents]
  );
  const checkedInCount = checkedInBaseline + participants.filter((p) => p.checkedIn).length;
  const completedOps = opsTasks.filter((t) => t.done).length;

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    addAnnouncement({
      targetEvent,
      channel,
      message: message.trim(),
    });
    setMessage('');
  };

  return (
    <PortalShell
      portal="organizer"
      activeKey={activeTab}
      onSelectKey={(k) => {
        if (k === 'overview' || k === 'analytics') setActiveTab(k);
      }}
      headerTitle={activeTab === 'analytics' ? 'Registration Analytics' : 'Organizer Overview'}
      headerSubtitle="Tech & Innovation • Mar 14–16, 2027"
      headerRight={
        <button
          type="button"
          onClick={() => navigate('manage-events', { tab: 'create' })}
          className="px-3.5 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
        >
          + Create Event
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('analytics')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics</span>
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>My Active Events</span>
                <CalendarDays className="w-4 h-4 text-light-accent" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {managedEvents.length}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Tech &amp; Innovation track</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Total Registrations</span>
                <Users className="w-4 h-4 text-highlight-cyan" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {totalRegistered}
              </p>
              <p className="text-xs text-success font-semibold mt-0.5 tabular-nums">
                {Math.round((totalRegistered / Math.max(1, totalCapacity)) * 100)}% capacity filled
              </p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Checked-In Today</span>
                <QrCode className="w-4 h-4 text-success" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {checkedInCount}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Across Gate B &amp; Block B</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Ops Checklist</span>
                <CheckCircle2 className="w-4 h-4 text-light-ai-violet" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {completedOps}/{opsTasks.length}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Tasks ready for fest day</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Main */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              {/* My Active Events */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-base font-bold text-light-primary">My Active Events</h2>
                  <button
                    type="button"
                    onClick={() => navigate('manage-events', { tab: 'directory' })}
                    className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                  >
                    Manage All
                  </button>
                </div>
                <div className="flex flex-col divide-y divide-light-outline-variant">
                  {managedEvents.map((ev) => (
                    <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-light-primary">{ev.title}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              ev.status === 'Pending'
                                ? 'bg-warning-container text-on-warning-container'
                                : ev.status === 'Draft'
                                ? 'bg-light-surface-container-low text-light-on-surface-variant'
                                : 'bg-success-container text-on-success-container'
                            }`}
                          >
                            {ev.status}
                          </span>
                        </div>
                        <p className="text-xs text-light-on-surface-variant mt-0.5 tabular-nums">
                          {ev.venue} • {ev.registeredCount}/{ev.capacity} registered
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ev.status === 'Draft' ? (
                          <button
                            type="button"
                            onClick={() => navigate('manage-events', { tab: 'create' })}
                            className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary cursor-pointer"
                          >
                            Edit Draft
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => navigate('participants', { tab: 'roster' })}
                              className="px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary cursor-pointer"
                            >
                              Participants
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate('participants', { tab: 'attendance' })}
                              className="px-3 py-1.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
                            >
                              Check-In
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Broadcast Participant Update */}
              <form
                onSubmit={handleBroadcast}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-light-accent" />
                    <h2 className="font-headline text-base font-bold text-light-primary">
                      Broadcast Participant Update
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('manage-events', { tab: 'ai-studio' })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-ai-violet hover:underline cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Draft with AI</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={targetEvent}
                    onChange={(e) => setTargetEvent(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs bg-light-surface-container-lowest"
                  >
                    <option>eMUlate 24H Hackathon (184 registered)</option>
                    <option>AI Innovation Challenge (94 registered)</option>
                    <option>Business Startup Pitch (41 registered)</option>
                  </select>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs bg-light-surface-container-lowest"
                  >
                    <option>Portal + WhatsApp Summary</option>
                    <option>Email Announcement</option>
                    <option>Student Portal Banner Only</option>
                  </select>
                </div>

                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write reporting time reminders, room updates, or Wi-Fi voucher instructions..."
                  className="w-full px-3 py-2.5 rounded-lg border border-light-outline-variant text-xs focus:outline-none focus:border-light-accent"
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] text-light-on-surface-variant">
                    {announcements.length} broadcast{announcements.length === 1 ? '' : 's'} sent this session
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                  >
                    Send Update
                  </button>
                </div>
              </form>
            </div>

            {/* Right Aside */}
            <aside className="lg:col-span-4 flex flex-col gap-5">
              <div className="bg-deep-navy text-dark-on-surface rounded-xl p-5 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-highlight-cyan text-xs font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Event Co-Pilot</span>
                </div>
                <p className="text-xs text-dark-on-surface-variant leading-relaxed">
                  Generate event descriptions, 100-point judging rubrics, or WhatsApp reminders in seconds with Gemini AI.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('manage-events', { tab: 'ai-studio' })}
                  className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                >
                  Open AI Content Studio
                </button>
              </div>

              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                <h2 className="font-headline text-sm font-bold text-light-primary">Pre-Fest Ops Checklist</h2>
                <div className="flex flex-col gap-2">
                  {opsTasks.map((task) => (
                    <label
                      key={task.id}
                      className="flex items-start gap-2.5 p-2.5 rounded-lg bg-light-surface-container-low cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => toggleOpsTask(task.id)}
                        className="accent-light-accent mt-0.5"
                      />
                      <span
                        className={`text-xs ${
                          task.done ? 'line-through text-light-on-surface-variant' : 'text-light-primary font-medium'
                        }`}
                      >
                        {task.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">Avg. Fill Rate</p>
              <p className="font-headline text-3xl font-extrabold text-light-primary tabular-nums mt-1">
                {Math.round((totalRegistered / Math.max(1, totalCapacity)) * 100)}%
              </p>
              <p className="text-xs text-success font-semibold mt-1">Across managed events</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">Total Seats Reserved</p>
              <p className="font-headline text-3xl font-extrabold text-light-primary tabular-nums mt-1">
                {totalRegistered} / {totalCapacity}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-1">Live state across portal</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <p className="text-xs font-semibold text-light-on-surface-variant">Attendance Rate (Gate B)</p>
              <p className="font-headline text-3xl font-extrabold text-light-primary tabular-nums mt-1">
                78%
              </p>
              <p className="text-xs text-light-on-surface-variant mt-1">Sample check-in trend</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <h2 className="font-headline text-base font-bold text-light-primary">Registration Fill by Event</h2>
              <div className="flex flex-col gap-4">
                {managedEvents.map((ev) => {
                  const pct = Math.min(100, Math.round((ev.registeredCount / Math.max(1, ev.capacity)) * 100));
                  return (
                    <div key={ev.id} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-light-primary truncate pr-2">{ev.title}</span>
                        <span className="text-light-on-surface-variant tabular-nums shrink-0">
                          {ev.registeredCount}/{ev.capacity} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container-low overflow-hidden">
                        <div className="h-full bg-light-accent rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <h2 className="font-headline text-base font-bold text-light-primary">Top Participating Departments</h2>
              <div className="flex flex-col gap-3">
                {[
                  { name: 'Computer Engineering (B.Tech CE)', share: 42 },
                  { name: 'Information Technology (B.Tech IT)', share: 24 },
                  { name: 'AI & Data Science', share: 19 },
                  { name: 'Management Studies & MBA', share: 9 },
                  { name: 'Mechanical & Robotics', share: 6 },
                ].map((dept) => (
                  <div key={dept.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-light-primary">{dept.name}</span>
                      <span className="text-light-on-surface-variant tabular-nums">{dept.share}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                      <div className="h-full bg-highlight-cyan rounded-full" style={{ width: `${dept.share}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
}

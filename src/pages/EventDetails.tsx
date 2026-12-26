import { useEffect, useState, type FormEvent } from 'react';
import {
  Bookmark,
  Bot,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  Share2,
  Trophy,
  Users,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { useApp } from '../context/AppContext';
import type { RegistrationRecord } from '../types';

export default function EventDetails() {
  const {
    events,
    selectedEventId,
    navOpts,
    savedEventIds,
    scheduleEventIds,
    profile,
    toggleSavedEvent,
    toggleScheduleEvent,
    addRegistration,
    navigate,
    showToast,
  } = useApp();

  const eventId = navOpts.eventId || selectedEventId;
  const event = events.find((e) => e.id === eventId) || events[0];

  const [activeTab, setActiveTab] = useState<'overview' | 'register'>(
    navOpts.tab === 'register' ? 'register' : 'overview'
  );
  const [confirmation, setConfirmation] = useState<RegistrationRecord | null>(null);

  // Registration form fields
  const [studentName, setStudentName] = useState(profile.name);
  const [studentId, setStudentId] = useState(profile.studentId);
  const [department, setDepartment] = useState(profile.department);
  const [semester, setSemester] = useState(profile.semester);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState('+91 98765 43210');
  const [teamName, setTeamName] = useState('');
  const [teamSize, setTeamSize] = useState(event.eventType === 'Team' ? 3 : 1);

  useEffect(() => {
    setActiveTab(navOpts.tab === 'register' ? 'register' : 'overview');
    setConfirmation(null);
  }, [navOpts.tab, event.id]);

  const isSaved = savedEventIds.includes(event.id);
  const isScheduled = scheduleEventIds.includes(event.id);
  const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
  const fillPct = Math.min(100, Math.round((event.registeredCount / Math.max(1, event.capacity)) * 100));

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/event-details?eventId=${event.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Event link copied to clipboard.');
    } catch {
      showToast('Event link ready to share.', 'info');
    }
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentId.trim() || !email.trim()) {
      showToast('Please complete required student details.', 'error');
      return;
    }
    const record = addRegistration(event.id, {
      studentName: studentName.trim(),
      studentId: studentId.trim(),
      department: department.trim(),
      semester: semester.trim(),
      email: email.trim(),
      phone: phone.trim(),
      teamName: event.eventType === 'Team' ? teamName : '',
      teamSize: event.eventType === 'Team' ? Math.max(1, teamSize) : 1,
    });
    if (record) {
      setConfirmation(record);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicHeader active="explore" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6 flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-light-on-surface-variant">
          <button type="button" onClick={() => navigate('home')} className="hover:text-light-primary cursor-pointer">
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <button type="button" onClick={() => navigate('explore')} className="hover:text-light-primary cursor-pointer">
            Explore Events
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-light-primary truncate">{event.title}</span>
        </nav>

        {/* Tab Switcher */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-light-outline-variant pb-3">
          <div className="inline-flex rounded-lg bg-light-surface-container-low p-1 border border-light-outline-variant">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              Event Overview
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('register')}
              className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-light-accent text-light-on-accent'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              Register Now
            </button>
          </div>
          <span className="text-xs font-semibold text-light-on-surface-variant">
            Deadline: <span className="text-light-primary">{event.deadline}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Column */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {activeTab === 'overview' ? (
              <>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
                  <div className="relative h-64 sm:h-80 bg-deep-navy">
                    <ImageWithFallback
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-navy/90 via-deep-navy/30 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-light-accent text-light-on-accent text-xs font-semibold">
                          {event.category}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-xs font-semibold">
                          {event.status}
                        </span>
                      </div>
                      <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-white">
                        {event.title}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/80">
                        Hosted by {event.organizer} • Coordinator: {event.facultyCoordinator}
                      </p>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col gap-4">
                    <h2 className="font-headline text-lg font-bold text-light-primary">About This Event</h2>
                    <p className="text-sm text-light-on-surface-variant leading-relaxed">
                      {event.fullDesc}
                    </p>
                    {event.prizePool && (
                      <div className="flex items-center gap-3 p-4 rounded-xl bg-light-accent-container/60 border border-light-accent/20">
                        <Trophy className="w-5 h-5 text-light-accent shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-light-on-accent-container">Prizes &amp; Recognition</p>
                          <p className="text-sm font-bold text-light-primary">{event.prizePool}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Rules & Eligibility */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                    <h2 className="font-headline text-base font-bold text-light-primary">Rules &amp; Format</h2>
                    <ul className="flex flex-col gap-2.5 text-sm text-light-on-surface-variant">
                      {event.rules.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-light-accent shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                    <h2 className="font-headline text-base font-bold text-light-primary">Eligibility &amp; Requirements</h2>
                    <ul className="flex flex-col gap-2.5 text-sm text-light-on-surface-variant">
                      {event.eligibility.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Event FAQs */}
                {event.faqs.length > 0 && (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3">
                    <h2 className="font-headline text-base font-bold text-light-primary">Frequently Asked Questions</h2>
                    <div className="flex flex-col divide-y divide-light-outline-variant">
                      {event.faqs.map((faq, idx) => (
                        <details key={idx} className="py-3 group" open={idx === 0}>
                          <summary className="text-sm font-semibold text-light-primary cursor-pointer list-none flex items-center justify-between gap-2">
                            <span>{faq.q}</span>
                            <span className="text-light-accent text-xs font-bold group-open:hidden">+</span>
                            <span className="text-light-accent text-xs font-bold hidden group-open:inline">−</span>
                          </summary>
                          <p className="text-xs text-light-on-surface-variant mt-2 leading-relaxed">{faq.a}</p>
                        </details>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : confirmation ? (
              <div className="bg-light-surface-container-lowest border border-success/40 rounded-xl p-8 flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success-container text-on-success-container">
                    <CheckCircle2 className="w-7 h-7" />
                  </span>
                  <div>
                    <h2 className="font-headline text-xl font-extrabold text-light-primary">
                      Registration Confirmed!
                    </h2>
                    <p className="text-xs text-light-on-surface-variant">
                      Your demo festival pass has been saved to My Registrations and added to your schedule.
                    </p>
                  </div>
                </div>

                <div className="bg-deep-navy text-dark-on-surface rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-dark-on-surface-variant">Pass / Confirmation ID</p>
                    <p className="font-headline text-lg font-bold text-highlight-cyan tabular-nums mt-0.5">
                      {confirmation.id}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-dark-on-surface-variant">Event</p>
                    <p className="text-sm font-bold text-dark-on-surface mt-0.5">{confirmation.eventTitle}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-dark-on-surface-variant">Student</p>
                    <p className="text-sm font-semibold text-dark-on-surface mt-0.5">
                      {confirmation.studentName} ({confirmation.studentId})
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-dark-on-surface-variant">Venue &amp; Slot</p>
                    <p className="text-sm font-semibold text-dark-on-surface mt-0.5">
                      {confirmation.date} • {confirmation.timeSlot}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('student-dashboard', { tab: 'registrations' })}
                    className="px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary cursor-pointer"
                  >
                    View My Registrations
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('schedule')}
                    className="px-5 py-2.5 rounded-lg border border-light-outline-variant text-sm font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                  >
                    Open Festival Schedule
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleRegisterSubmit}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5"
              >
                <div className="border-b border-light-outline-variant pb-4">
                  <h2 className="font-headline text-xl font-bold text-light-primary">
                    Register for {event.title}
                  </h2>
                  <p className="text-xs text-light-on-surface-variant mt-1">
                    Demo registration form — generates a local confirmation pass saved in your Student Portal.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>Full Name *</span>
                    <input
                      required
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>University Enrollment / ID *</span>
                    <input
                      required
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>Department</span>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>Semester</span>
                    <input
                      type="text"
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>University Email *</span>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                    <span>Contact Number</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                    />
                  </label>
                </div>

                {event.eventType === 'Team' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-light-outline-variant">
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                      <span>Team Name</span>
                      <input
                        type="text"
                        placeholder="e.g. NeuralSpark MU"
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                      <span>Team Size ({event.teamSizeLabel} allowed)</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={teamSize}
                        onChange={(e) => setTeamSize(Number(e.target.value) || 1)}
                        className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent tabular-nums"
                      />
                    </label>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className="px-4 py-2.5 rounded-lg border border-light-outline-variant text-sm font-semibold text-light-primary cursor-pointer"
                  >
                    Back to Overview
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
                  >
                    Confirm Registration
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Metadata & Actions Sidebar */}
          <aside className="lg:col-span-4 flex flex-col gap-4 sticky top-20">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-3 text-sm">
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-light-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-light-on-surface-variant">Date</p>
                    <p className="font-semibold text-light-primary">Day {event.day} • {event.date}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-light-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-light-on-surface-variant">Time Slot</p>
                    <p className="font-semibold text-light-primary">{event.timeSlot}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-light-accent shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-light-on-surface-variant">Venue</p>
                    <p className="font-semibold text-light-primary">{event.venue}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-4 h-4 text-light-accent shrink-0 mt-0.5" />
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-light-on-surface-variant">Capacity</p>
                      <p className="text-xs font-semibold text-light-primary tabular-nums">
                        {event.registeredCount}/{event.capacity} ({seatsLeft} left)
                      </p>
                    </div>
                    <div className="w-full h-2 rounded-full bg-light-surface-container-low overflow-hidden mt-1.5">
                      <div className="h-full bg-light-accent rounded-full" style={{ width: `${fillPct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
                >
                  Register for Event
                </button>
                <button
                  type="button"
                  onClick={() => toggleScheduleEvent(event.id)}
                  className={`w-full py-2.5 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isScheduled
                      ? 'bg-success-container text-on-success-container border-success/30'
                      : 'border-light-outline-variant text-light-primary hover:bg-light-surface-container-low'
                  }`}
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>{isScheduled ? 'In My Schedule' : 'Add to Schedule'}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSavedEvent(event.id)}
                    className={`py-2 rounded-lg border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSaved
                        ? 'bg-light-accent-container text-light-on-accent-container border-light-accent/30'
                        : 'border-light-outline-variant text-light-primary hover:bg-light-surface-container-low'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-deep-navy text-dark-on-surface rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-highlight-cyan text-xs font-semibold">
                <Bot className="w-4 h-4" />
                <span>FestMate AI Assistant</span>
              </div>
              <p className="text-xs text-dark-on-surface-variant leading-relaxed">
                Want to know if this overlaps with another session, or need directions to {event.venue}?
              </p>
              <button
                type="button"
                onClick={() => navigate('ai-chat')}
                className="w-full py-2 rounded-lg bg-dark-indigo border border-dark-outline-variant text-xs font-semibold text-dark-on-surface hover:border-highlight-cyan transition-colors cursor-pointer"
              >
                Ask AI About This Event
              </button>
            </div>
          </aside>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}

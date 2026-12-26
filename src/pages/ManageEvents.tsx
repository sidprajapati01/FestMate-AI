import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  Copy,
  Loader2,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';
import type { EventCategory } from '../types';

export default function ManageEvents() {
  const { events, addEventProposal, navOpts, navigate, showToast } = useApp();

  const initialTab =
    navOpts.tab === 'create' || navOpts.tab === 'ai-studio' ? navOpts.tab : 'directory';
  const [activeTab, setActiveTab] = useState<'directory' | 'create' | 'ai-studio'>(initialTab);

  // Directory filters
  const [statusFilter, setStatusFilter] = useState<'All' | 'Live' | 'Open' | 'Pending' | 'Draft'>('All');
  const [dirSearch, setDirSearch] = useState('');

  // Create Event form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<EventCategory>('AI & Data Science');
  const [department, setDepartment] = useState('Computer Engineering');
  const [day, setDay] = useState<1 | 2 | 3>(2);
  const [timeSlot, setTimeSlot] = useState('10:00 AM – 12:30 PM');
  const [venue, setVenue] = useState('Seminar Hall B');
  const [capacity, setCapacity] = useState(100);
  const [eventType, setEventType] = useState<'Individual' | 'Team'>('Team');
  const [description, setDescription] = useState('');
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [autofillError, setAutofillError] = useState<string | null>(null);

  // AI Content Studio
  const [contentType, setContentType] = useState<'description' | 'rubric' | 'whatsapp'>('description');
  const [studioEventName, setStudioEventName] = useState('eMUlate 24H Hackathon');
  const [tone, setTone] = useState('Energetic & Student-Friendly');
  const [generatedCopy, setGeneratedCopy] = useState('');
  const [studioLoading, setStudioLoading] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);

  useEffect(() => {
    if (navOpts.tab === 'directory' || navOpts.tab === 'create' || navOpts.tab === 'ai-studio') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const filteredEvents = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== 'All' && ev.status !== statusFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q)
      );
    });
  }, [events, statusFilter, dirSearch]);

  const handleAutofill = async () => {
    setAutofillLoading(true);
    setAutofillError(null);
    try {
      const res = await fetch('/api/ai/autofill-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, department }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAutofillError(data.error || 'Unable to generate sample event.');
        return;
      }
      if (data.title) setTitle(data.title);
      if (data.description) setDescription(data.description);
      showToast('AI draft populated into form.');
    } catch {
      setAutofillError('Network error reaching Gemini AI.');
    } finally {
      setAutofillLoading(false);
    }
  };

  const submitProposal = (status: 'Pending' | 'Draft') => {
    if (!title.trim()) {
      showToast('Please enter an event title.', 'error');
      return;
    }
    addEventProposal({
      title: title.trim(),
      category,
      status,
      shortDesc: description.trim() || `${category} session hosted by ${department}.`,
      fullDesc: description.trim() || `${category} competition and hands-on event hosted by ${department} at ${venue}.`,
      date: day === 1 ? 'Feb 18, 2027' : day === 2 ? 'Feb 19, 2027' : 'Feb 20, 2027',
      day,
      timeSlot,
      startHour: 10,
      endHour: 12.5,
      venue,
      venueId: 'seminar-b',
      department,
      organizer: 'Prof. Mehta',
      facultyCoordinator: 'Prof. Mehta',
      eventType,
      teamSizeLabel: eventType === 'Team' ? '2–4' : 'Solo',
      capacity: Math.max(10, Number(capacity) || 100),
      deadline: 'Feb 16, 2027',
    });
    setTitle('');
    setDescription('');
    setActiveTab('directory');
  };

  const handleGenerateCopy = async (e: FormEvent) => {
    e.preventDefault();
    setStudioLoading(true);
    setStudioError(null);
    try {
      const res = await fetch('/api/ai/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType,
          eventName: studioEventName,
          tone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStudioError(data.error || 'Unable to generate copy right now.');
        return;
      }
      setGeneratedCopy(data.output || '');
      showToast('Draft copy generated.');
    } catch {
      setStudioError('Network error reaching Gemini AI.');
    } finally {
      setStudioLoading(false);
    }
  };

  const handleCopyOutput = async () => {
    try {
      await navigator.clipboard.writeText(generatedCopy);
      showToast('Copied to clipboard.');
    } catch {
      showToast('Unable to copy text.', 'error');
    }
  };

  return (
    <PortalShell
      portal="organizer"
      activeKey={activeTab === 'ai-studio' ? 'ai-studio' : 'directory'}
      onSelectKey={(k) => {
        if (k === 'directory' || k === 'ai-studio') setActiveTab(k);
      }}
      headerTitle={
        activeTab === 'create'
          ? 'Create Event Proposal'
          : activeTab === 'ai-studio'
          ? 'AI Content Studio'
          : 'Manage Events'
      }
      headerSubtitle={`${events.length} total events`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'directory'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          Event Directory
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('create')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'create'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          <span>Create Event</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ai-studio')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'ai-studio'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>AI Content Studio</span>
        </button>
      </div>

      {activeTab === 'directory' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Live', 'Open', 'Pending', 'Draft'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-deep-navy text-dark-on-surface'
                      : 'bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface">
              <Search className="w-4 h-4 text-light-on-surface-variant" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Search events..."
                className="text-xs bg-transparent focus:outline-none w-44"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-light-surface-container-low text-light-on-surface-variant uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 font-semibold">Event</th>
                  <th className="px-5 py-3 font-semibold">Venue &amp; Day</th>
                  <th className="px-5 py-3 font-semibold">Registrations</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-light-primary">{ev.title}</p>
                      <p className="text-[11px] text-light-on-surface-variant">{ev.category}</p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-light-on-surface-variant">
                      {ev.venue}
                      <p className="text-[11px]">Day {ev.day} • {ev.timeSlot}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {ev.registeredCount} / {ev.capacity}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          ev.status === 'Pending' || ev.status === 'Changes Requested'
                            ? 'bg-warning-container text-on-warning-container'
                            : ev.status === 'Draft'
                            ? 'bg-light-surface-container-low text-light-on-surface-variant'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigate('participants')}
                          className="px-2.5 py-1.5 rounded-md border border-light-outline-variant text-light-primary font-semibold cursor-pointer"
                        >
                          Participants
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: ev.id })}
                          className="px-2.5 py-1.5 rounded-md bg-light-accent-container text-light-on-accent-container font-semibold cursor-pointer"
                        >
                          Preview
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4">
            <div>
              <h2 className="font-headline text-lg font-bold text-light-primary">New Event Proposal</h2>
              <p className="text-xs text-light-on-surface-variant">
                Submit for Admin approval or save as a draft while finalizing venue details.
              </p>
            </div>
            <button
              type="button"
              disabled={autofillLoading}
              onClick={handleAutofill}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-deep-navy text-dark-on-surface text-xs font-semibold hover:bg-dark-indigo disabled:opacity-60 cursor-pointer"
            >
              {autofillLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-highlight-cyan" />}
              <span>{autofillLoading ? 'Drafting...' : 'Fill Sample with AI'}</span>
            </button>
          </div>

          {autofillError && (
            <div className="flex items-start gap-2 p-3.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{autofillError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary sm:col-span-2">
              <span>Event Title *</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Prompt Engineering Arena"
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>AI &amp; Data Science</option>
                <option>Coding</option>
                <option>Technology</option>
                <option>Business &amp; Management</option>
                <option>Robotics</option>
                <option>Workshops</option>
                <option>Cultural</option>
                <option>Gaming</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Department</span>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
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
              <span>Time Slot</span>
              <input
                type="text"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Venue</span>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Capacity &amp; Format</span>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={10}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value) || 10)}
                  className="w-24 px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal tabular-nums"
                />
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value as 'Individual' | 'Team')}
                  className="flex-1 px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
                >
                  <option value="Team">Team Event</option>
                  <option value="Individual">Individual</option>
                </select>
              </div>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary sm:col-span-2">
              <span>Description &amp; Judging Format</span>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline the problem statement, eligibility, and evaluation criteria..."
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
              />
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => submitProposal('Draft')}
              className="px-4 py-2.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              type="button"
              onClick={() => submitProposal('Pending')}
              className="px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
            >
              Submit for Admin Approval
            </button>
          </div>
        </div>
      )}

      {activeTab === 'ai-studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateCopy}
            className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2 text-light-ai-violet font-headline text-base font-bold">
              <Wand2 className="w-5 h-5" />
              <span>AI Content Studio</span>
            </div>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Content Type</span>
              <select
                value={contentType}
                onChange={(e) => setContentType(e.target.value as 'description' | 'rubric' | 'whatsapp')}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option value="description">Event Description &amp; Highlights</option>
                <option value="rubric">100-Point Judging Rubric</option>
                <option value="whatsapp">WhatsApp / Email Reminder</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Event Name</span>
              <input
                type="text"
                value={studioEventName}
                onChange={(e) => setStudioEventName(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Tone</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>Energetic &amp; Student-Friendly</option>
                <option>Formal &amp; Academic</option>
                <option>Crisp &amp; Urgent</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={studioLoading}
              className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-light-secondary disabled:opacity-60 cursor-pointer"
            >
              {studioLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{studioLoading ? 'Generating Draft...' : 'Generate Draft'}</span>
            </button>
          </form>

          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4 min-h-[280px]">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-base font-bold text-light-primary">Generated Output</h2>
              <button
                type="button"
                disabled={!generatedCopy}
                onClick={handleCopyOutput}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary disabled:opacity-40 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Text</span>
              </button>
            </div>

            {studioError && (
              <div className="flex items-start gap-2 p-3.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{studioError}</span>
              </div>
            )}

            {generatedCopy ? (
              <div className="whitespace-pre-line text-sm text-light-on-surface leading-relaxed bg-light-surface-container-low rounded-lg p-4 border border-light-outline-variant">
                {generatedCopy}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-light-on-surface-variant py-10">
                Choose a content type and click “Generate Draft” to create event copy with Gemini AI.
              </div>
            )}
          </section>
        </div>
      )}
    </PortalShell>
  );
}

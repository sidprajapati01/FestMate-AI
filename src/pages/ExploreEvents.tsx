import { useMemo, useState } from 'react';
import {
  Bookmark,
  Bot,
  Calendar,
  Clock,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { FESTIVAL_CATEGORIES } from '../data/seed';
import type { FestivalEvent } from '../types';

function statusBadgeClass(status: FestivalEvent['status']) {
  if (status === 'Closing Soon') return 'bg-warning-container text-on-warning-container';
  if (status === 'Live') return 'bg-error-container text-on-error-container';
  return 'bg-success-container text-on-success-container';
}

export default function ExploreEvents() {
  const { events, savedEventIds, toggleSavedEvent, navOpts, navigate } = useApp();

  const [query, setQuery] = useState(navOpts.search || '');
  const [aiSearchMode, setAiSearchMode] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    navOpts.category ? [navOpts.category] : []
  );
  const [selectedDay, setSelectedDay] = useState<'all' | 1 | 2 | 3>('all');
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [selectedType, setSelectedType] = useState<'All' | 'Individual' | 'Team'>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Open' | 'Closing Soon'>('All');
  const [sortBy, setSortBy] = useState<'popularity' | 'day' | 'seats'>('popularity');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const publicEvents = useMemo(
    () => events.filter((e) => e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live'),
    [events]
  );

  const departments = useMemo(() => {
    const unique = Array.from(new Set(publicEvents.map((e) => e.department))).sort();
    return ['All Departments', ...unique];
  }, [publicEvents]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const resetAll = () => {
    setQuery('');
    setSelectedCategories([]);
    setSelectedDay('all');
    setSelectedDept('All Departments');
    setSelectedType('All');
    setSelectedStatus('All');
    setSortBy('popularity');
  };

  const filteredEvents = useMemo(() => {
    const tokens = query
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);

    const list = publicEvents.filter((event) => {
      if (selectedCategories.length > 0 && !selectedCategories.includes(event.category)) {
        return false;
      }
      if (selectedDay !== 'all' && event.day !== selectedDay) {
        return false;
      }
      if (selectedDept !== 'All Departments' && event.department !== selectedDept) {
        return false;
      }
      if (selectedType !== 'All' && event.eventType !== selectedType) {
        return false;
      }
      if (selectedStatus !== 'All' && event.status !== selectedStatus) {
        return false;
      }
      if (tokens.length > 0) {
        const haystack = [
          event.title,
          event.category,
          event.shortDesc,
          event.fullDesc,
          event.venue,
          event.department,
          event.organizer,
          event.eventType,
          `day ${event.day}`,
          event.date,
        ]
          .join(' ')
          .toLowerCase();
        if (aiSearchMode) {
          return tokens.some((token) => haystack.includes(token));
        }
        return tokens.every((token) => haystack.includes(token));
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'popularity') sorted.sort((a, b) => b.popularityScore - a.popularityScore);
    if (sortBy === 'day') sorted.sort((a, b) => a.day - b.day || a.startHour - b.startHour);
    if (sortBy === 'seats') sorted.sort((a, b) => b.capacity - b.registeredCount - (a.capacity - a.registeredCount));
    return sorted;
  }, [
    publicEvents,
    query,
    aiSearchMode,
    selectedCategories,
    selectedDay,
    selectedDept,
    selectedType,
    selectedStatus,
    sortBy,
  ]);

  const activeFilterCount =
    selectedCategories.length +
    (selectedDay !== 'all' ? 1 : 0) +
    (selectedDept !== 'All Departments' ? 1 : 0) +
    (selectedType !== 'All' ? 1 : 0) +
    (selectedStatus !== 'All' ? 1 : 0) +
    (query.trim() ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicHeader active="explore" />

      {/* Top Page Hero & Search Strip */}
      <section className="bg-deep-navy text-dark-on-surface border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 flex flex-col gap-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan mb-1">
                eMUlate 2027 Event Directory
              </p>
              <h1 className="font-headline text-2xl sm:text-3xl font-extrabold text-dark-on-surface">
                Explore Events
              </h1>
              <p className="text-sm text-dark-on-surface-variant mt-1 max-w-2xl">
                Filter competitions, hackathons, workshops, and cultural showcases across all three festival days.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('ai-chat')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary transition-colors text-sm font-semibold whitespace-nowrap self-start md:self-auto cursor-pointer"
            >
              <Bot className="w-4 h-4" />
              <span>Ask AI to Find Events</span>
            </button>
          </div>

          <div className="bg-dark-indigo border border-dark-outline-variant rounded-xl p-2 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2.5 px-3">
              <Search className="w-4 h-4 text-dark-on-surface-variant shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  aiSearchMode
                    ? 'Try natural language: e.g. coding robotics day 2 team...'
                    : 'Search by event name, venue, department, or keyword...'
                }
                className="w-full py-2 bg-transparent text-sm text-dark-on-surface placeholder:text-dark-on-surface-variant focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 px-2 sm:px-0">
              <button
                type="button"
                onClick={() => setAiSearchMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                  aiSearchMode
                    ? 'bg-highlight-cyan/15 border-highlight-cyan text-highlight-cyan'
                    : 'border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Search {aiSearchMode ? 'On' : 'Off'}</span>
              </button>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-3 flex flex-col gap-5">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-sm font-bold text-light-primary">
                Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
              </h2>
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-light-accent hover:text-light-secondary cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset All</span>
              </button>
            </div>

            {/* Day Filter */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Festival Day
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(['all', 1, 2, 3] as const).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedDay === day
                        ? 'bg-light-accent text-light-on-accent border-light-accent'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-accent'
                    }`}
                  >
                    {day === 'all' ? 'All Days' : `Day ${day}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Department */}
            <div className="flex flex-col gap-2">
              <label htmlFor="dept-filter" className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Department
              </label>
              <select
                id="dept-filter"
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-accent"
              >
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Event Type */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Event Type
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['All', 'Individual', 'Team'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSelectedType(type)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedType === type
                        ? 'bg-deep-navy text-dark-on-surface border-deep-navy'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Registration Status
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Open', 'Closing Soon'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStatus(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedStatus === st
                        ? 'bg-light-accent-container text-light-on-accent-container border-light-accent/40'
                        : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Categories */}
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-light-on-surface-variant">
                Categories
              </p>
              <div className="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
                {FESTIVAL_CATEGORIES.map((cat) => {
                  const checked = selectedCategories.includes(cat);
                  return (
                    <label
                      key={cat}
                      className="flex items-center gap-2 text-xs font-medium text-light-on-surface cursor-pointer py-0.5"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(cat)}
                        className="accent-light-accent rounded"
                      />
                      <span>{cat}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-dark-indigo text-dark-on-surface rounded-xl p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-highlight-cyan text-xs font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>Need a personalized pick?</span>
            </div>
            <p className="text-xs text-dark-on-surface-variant leading-relaxed">
              Let FestMate AI match events to your department, skills, and free schedule slots.
            </p>
            <button
              type="button"
              onClick={() => navigate('ai-recommendations')}
              className="w-full py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary transition-colors cursor-pointer"
            >
              Open AI Recommendations
            </button>
          </div>
        </aside>

        {/* Results Column */}
        <section className="lg:col-span-9 flex flex-col gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-light-primary tabular-nums">
              Showing {filteredEvents.length} of {publicEvents.length} events
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="sort-events" className="text-xs font-semibold text-light-on-surface-variant">
                  Sort by:
                </label>
                <select
                  id="sort-events"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'popularity' | 'day' | 'seats')}
                  className="px-2.5 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-xs font-semibold text-light-primary focus:outline-none"
                >
                  <option value="popularity">Most Popular</option>
                  <option value="day">Schedule Order (Day 1–3)</option>
                  <option value="seats">Most Seats Available</option>
                </select>
              </div>
              <div className="inline-flex rounded-lg border border-light-outline-variant overflow-hidden">
                <button
                  type="button"
                  aria-label="Grid view"
                  onClick={() => setViewMode('grid')}
                  className={`p-2 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-light-accent text-light-on-accent'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  onClick={() => setViewMode('list')}
                  className={`p-2 cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-light-accent text-light-on-accent'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <Search className="w-8 h-8 text-light-on-surface-variant" />
              <h3 className="font-headline text-base font-bold text-light-primary">
                No matching events found
              </h3>
              <p className="text-sm text-light-on-surface-variant max-w-md">
                Try broadening your filters, switching AI Search on for looser keyword matching, or resetting all filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredEvents.map((event) => {
                const isSaved = savedEventIds.includes(event.id);
                const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
                return (
                  <article
                    key={event.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col hover:border-light-accent/50 transition-colors"
                  >
                    <div className="relative h-40 overflow-hidden bg-deep-navy">
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={isSaved ? 'Remove bookmark' : 'Bookmark event'}
                        onClick={() => toggleSavedEvent(event.id)}
                        className={`absolute top-3 right-3 p-2 rounded-lg border transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-light-accent text-light-on-accent border-light-accent'
                            : 'bg-deep-navy/75 text-white border-white/20 hover:bg-deep-navy'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                      </button>
                      <span
                        className={`absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass(
                          event.status
                        )}`}
                      >
                        {event.status}
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex flex-col gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-light-accent">
                          {event.category} • Day {event.day}
                        </p>
                        <h3 className="font-headline text-base font-bold text-light-primary mt-0.5 line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-xs text-light-on-surface-variant mt-1 line-clamp-2">
                          {event.shortDesc}
                        </p>
                      </div>

                      <div className="flex flex-col gap-1.5 text-xs text-light-on-surface-variant pt-2 border-t border-light-outline-variant mt-auto">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 shrink-0" />
                          <span>{event.date} • {event.timeSlot}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{event.venue}</span>
                        </div>
                        <div className="flex items-center gap-1.5 tabular-nums">
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {event.eventType} ({event.teamSizeLabel}) • {seatsLeft} seats left
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => navigate('event-details', { eventId: event.id })}
                          className="py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                        >
                          View Details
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
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredEvents.map((event) => {
                const isSaved = savedEventIds.includes(event.id);
                const seatsLeft = Math.max(0, event.capacity - event.registeredCount);
                return (
                  <article
                    key={event.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col sm:flex-row gap-4 hover:border-light-accent/50 transition-colors"
                  >
                    <div className="w-full sm:w-44 h-28 rounded-lg overflow-hidden shrink-0 bg-deep-navy">
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 flex flex-col gap-2 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-light-accent">{event.category}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusBadgeClass(event.status)}`}>
                              {event.status}
                            </span>
                          </div>
                          <h3 className="font-headline text-base font-bold text-light-primary mt-0.5">
                            {event.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark event'}
                          onClick={() => toggleSavedEvent(event.id)}
                          className={`p-2 rounded-lg border cursor-pointer ${
                            isSaved
                              ? 'bg-light-accent text-light-on-accent border-light-accent'
                              : 'border-light-outline-variant text-light-on-surface-variant'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <p className="text-xs text-light-on-surface-variant">{event.shortDesc}</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-light-on-surface-variant tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          Day {event.day} • {event.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {event.venue}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {seatsLeft} seats left
                        </span>
                      </div>
                    </div>
                    <div className="flex sm:flex-col justify-end gap-2 shrink-0 sm:w-32">
                      <button
                        type="button"
                        onClick={() => navigate('event-details', { eventId: event.id, tab: 'register' })}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                      >
                        Register
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('event-details', { eventId: event.id })}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

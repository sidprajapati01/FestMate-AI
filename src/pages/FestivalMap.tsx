import { useMemo, useState } from 'react';
import { Accessibility, Bot, Building2, Calendar, MapPin, Navigation, Search, Users } from 'lucide-react';
import { PublicFooter, PublicHeader } from '../components/Layout';
import { useApp } from '../context/AppContext';
import { SEED_VENUES } from '../data/seed';
import type { CampusVenue } from '../types';

function pinColor(accent: CampusVenue['accent'], selected: boolean) {
  if (selected) return 'bg-highlight-cyan text-deep-navy ring-4 ring-highlight-cyan/30 scale-110';
  if (accent === 'emerald') return 'bg-emerald-500 text-deep-navy';
  if (accent === 'violet') return 'bg-ai-accent text-white';
  if (accent === 'amber') return 'bg-amber-400 text-deep-navy';
  return 'bg-light-accent text-white';
}

export default function FestivalMap() {
  const { events, navigate } = useApp();
  const [search, setSearch] = useState('');
  const [selectedVenueId, setSelectedVenueId] = useState(SEED_VENUES[0].id);

  const filteredVenues = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SEED_VENUES;
    return SEED_VENUES.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.block.toLowerCase().includes(q) ||
        v.eventsSummary.toLowerCase().includes(q) ||
        v.zone.toLowerCase().includes(q)
    );
  }, [search]);

  const selectedVenue = SEED_VENUES.find((v) => v.id === selectedVenueId) || SEED_VENUES[0];
  const venueEvents = useMemo(
    () =>
      events.filter(
        (e) => e.venueId === selectedVenue.id && (e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live')
      ),
    [events, selectedVenue.id]
  );

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <PublicHeader active="map" />

      <section className="bg-deep-navy text-dark-on-surface border-b border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan mb-1">
              Marwadi University Campus
            </p>
            <h1 className="font-headline text-2xl sm:text-3xl font-extrabold">Festival Map</h1>
            <p className="text-sm text-dark-on-surface-variant mt-1 max-w-2xl">
              Locate auditoriums, innovation labs, seminar halls, and live crowd occupancy across campus zones.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('ai-chat')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary transition-colors cursor-pointer self-start md:self-auto"
          >
            <Bot className="w-4 h-4" />
            <span>Ask AI for Directions</span>
          </button>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Searchable Building Directory */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low">
              <Search className="w-4 h-4 text-light-on-surface-variant shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search blocks, venues, or events..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-2 max-h-[460px] overflow-y-auto pr-1">
              {filteredVenues.map((venue) => {
                const isSelected = venue.id === selectedVenue.id;
                return (
                  <button
                    key={venue.id}
                    type="button"
                    onClick={() => setSelectedVenueId(venue.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-light-accent-container/60 border-light-accent'
                        : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-sm font-bold text-light-primary">{venue.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-deep-navy text-highlight-cyan text-[10px] font-semibold shrink-0">
                        {venue.block}
                      </span>
                    </div>
                    <p className="text-xs text-light-on-surface-variant mt-1">{venue.eventsSummary}</p>
                    <div className="flex items-center justify-between text-[11px] text-light-on-surface-variant mt-2">
                      <span>{venue.zone}</span>
                      <span className="font-semibold text-light-primary">{venue.occupancy}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Interactive Campus Map Canvas + Venue Details */}
        <section className="lg:col-span-8 flex flex-col gap-5">
          <div className="relative bg-deep-navy border border-dark-outline-variant rounded-xl overflow-hidden h-[380px] sm:h-[420px]">
            {/* Grid Lines */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(148,163,184,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.35) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />
            {/* Campus Paths SVG */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M 18 24 L 52 30 L 80 28" stroke="rgba(56,189,248,0.35)" strokeWidth="0.6" strokeDasharray="2 2" fill="none" />
              <path d="M 52 30 L 58 72 L 30 68 L 18 24" stroke="rgba(56,189,248,0.28)" strokeWidth="0.6" strokeDasharray="2 2" fill="none" />
              <path d="M 58 72 L 82 70 L 80 28" stroke="rgba(56,189,248,0.28)" strokeWidth="0.6" strokeDasharray="2 2" fill="none" />
            </svg>

            {/* Zone Labels */}
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded-md bg-dark-indigo/90 border border-dark-outline-variant text-[11px] font-semibold text-dark-on-surface-variant">
              North Academic Wing
            </span>
            <span className="absolute bottom-4 left-4 px-2.5 py-1 rounded-md bg-dark-indigo/90 border border-dark-outline-variant text-[11px] font-semibold text-dark-on-surface-variant">
              Interactive Schematic • Click any block pin
            </span>

            {/* Clickable Pins */}
            {SEED_VENUES.map((venue) => {
              const isSelected = venue.id === selectedVenue.id;
              return (
                <button
                  key={venue.id}
                  type="button"
                  onClick={() => setSelectedVenueId(venue.id)}
                  style={{ left: `${venue.gridPos.x}%`, top: `${venue.gridPos.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 group cursor-pointer"
                >
                  <span
                    className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-transform ${pinColor(
                      venue.accent,
                      isSelected
                    )}`}
                  >
                    <MapPin className="w-5 h-5" />
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap border ${
                      isSelected
                        ? 'bg-highlight-cyan text-deep-navy border-highlight-cyan'
                        : 'bg-dark-indigo/95 text-dark-on-surface border-dark-outline-variant'
                    }`}
                  >
                    {venue.block}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Venue Panel */}
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-light-outline-variant pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-light-accent" />
                  <h2 className="font-headline text-xl font-bold text-light-primary">{selectedVenue.name}</h2>
                </div>
                <p className="text-xs text-light-on-surface-variant mt-1">{selectedVenue.zone}</p>
              </div>
              <button
                type="button"
                onClick={() => navigate('ai-chat')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-deep-navy text-dark-on-surface text-xs font-semibold hover:bg-dark-indigo cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-highlight-cyan" />
                <span>Directions with AI</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-light-surface-container-low">
                <Users className="w-4 h-4 text-light-accent shrink-0" />
                <div>
                  <p className="font-semibold text-light-on-surface-variant">Occupancy Status</p>
                  <p className="font-bold text-light-primary">{selectedVenue.occupancy}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-light-surface-container-low">
                <Accessibility className="w-4 h-4 text-success shrink-0" />
                <div>
                  <p className="font-semibold text-light-on-surface-variant">Accessibility &amp; Entry</p>
                  <p className="font-bold text-light-primary">{selectedVenue.access}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="font-headline text-sm font-bold text-light-primary">
                Hosted Events ({venueEvents.length})
              </h3>
              {venueEvents.length === 0 ? (
                <p className="text-xs text-light-on-surface-variant">
                  {selectedVenue.eventsSummary}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {venueEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => navigate('event-details', { eventId: ev.id })}
                      className="text-left p-3.5 rounded-lg border border-light-outline-variant hover:border-light-accent transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-bold text-light-primary">{ev.title}</p>
                      <p className="text-xs text-light-on-surface-variant inline-flex items-center gap-1 mt-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Day {ev.day} • {ev.timeSlot}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

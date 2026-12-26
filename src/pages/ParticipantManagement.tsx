import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, QrCode, Search, Users } from 'lucide-react';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';

export default function ParticipantManagement() {
  const {
    events,
    participants,
    checkedInBaseline,
    toggleParticipantStatus,
    toggleParticipantAttendance,
    checkInByPassCode,
    navOpts,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'roster' | 'attendance'>(
    navOpts.tab === 'attendance' ? 'attendance' : 'roster'
  );
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [passCode, setPassCode] = useState('');
  const [lastScanResult, setLastScanResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (navOpts.tab === 'attendance' || navOpts.tab === 'roster') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const filteredParticipants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return participants.filter((p) => {
      if (selectedEventId !== 'all' && p.eventId !== selectedEventId) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.regId.toLowerCase().includes(q) ||
        p.team.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
      );
    });
  }, [participants, selectedEventId, search]);

  const liveCheckedInCount = checkedInBaseline + participants.filter((p) => p.checkedIn).length;

  const handleCheckIn = (e: FormEvent) => {
    e.preventDefault();
    const res = checkInByPassCode(passCode);
    setLastScanResult(res);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) setPassCode('');
  };

  return (
    <PortalShell
      portal="organizer"
      activeKey="participants"
      headerTitle="Participants & Attendance"
      headerSubtitle={`${liveCheckedInCount} checked in`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('roster')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'roster'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Participant Roster ({participants.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'attendance'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <QrCode className="w-3.5 h-3.5" />
          <span>Gate Check-In</span>
        </button>
      </div>

      {activeTab === 'roster' ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold bg-light-surface-container-lowest"
            >
              <option value="all">All Managed Events</option>
              {events
                .filter((e) => e.isManagedByOrganizer)
                .map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
            </select>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface">
              <Search className="w-4 h-4 text-light-on-surface-variant" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, team, pass ID..."
                className="text-xs bg-transparent focus:outline-none w-52"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-light-surface-container-low text-light-on-surface-variant uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 font-semibold">Participant</th>
                  <th className="px-5 py-3 font-semibold">Pass ID</th>
                  <th className="px-5 py-3 font-semibold">Event &amp; Team</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredParticipants.map((p) => (
                  <tr key={p.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-light-primary">{p.name}</p>
                      <p className="text-[11px] text-light-on-surface-variant">{p.department}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold tabular-nums text-light-primary whitespace-nowrap">
                      {p.regId}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-light-primary">{p.eventTitle}</p>
                      <p className="text-[11px] text-light-on-surface-variant">{p.team}</p>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          p.status === 'Confirmed'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => toggleParticipantStatus(p.id)}
                        className="px-3 py-1.5 rounded-md border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                      >
                        {p.status === 'Confirmed' ? 'Move to Waitlist' : 'Confirm Seat'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-deep-navy text-dark-on-surface rounded-xl p-6 flex flex-col gap-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan">
                Live Checked-In Counter
              </p>
              <p className="font-headline text-4xl font-extrabold tabular-nums">{liveCheckedInCount}</p>
              <p className="text-xs text-dark-on-surface-variant mt-1">
                Includes {participants.filter((p) => p.checkedIn).length} verified roster entries
              </p>
            </div>

            <form
              onSubmit={handleCheckIn}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center gap-2 font-headline text-base font-bold text-light-primary">
                <QrCode className="w-5 h-5 text-light-accent" />
                <span>Quick Pass Check-In</span>
              </div>
              <p className="text-xs text-light-on-surface-variant">
                Try entering a sample pass ID such as <span className="font-semibold text-light-primary">EMU-27-1094</span> or any new code.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={passCode}
                  onChange={(e) => setPassCode(e.target.value)}
                  placeholder="Enter Registration Pass ID"
                  className="flex-1 px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm uppercase focus:outline-none focus:border-light-accent"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Verify Pass
                </button>
              </div>
              {lastScanResult && (
                <div
                  className={`p-3 rounded-lg text-xs font-semibold ${
                    lastScanResult.ok
                      ? 'bg-success-container text-on-success-container'
                      : 'bg-error-container text-on-error-container'
                  }`}
                >
                  {lastScanResult.message}
                </div>
              )}
            </form>
          </div>

          <section className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
            <div className="p-4 border-b border-light-outline-variant">
              <h2 className="font-headline text-base font-bold text-light-primary">Recent Gate Scans</h2>
            </div>
            <div className="divide-y divide-light-outline-variant">
              {participants.map((p) => (
                <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-light-primary">{p.name}</p>
                      <span className="text-xs font-semibold text-light-on-surface-variant tabular-nums">
                        {p.regId}
                      </span>
                    </div>
                    <p className="text-xs text-light-on-surface-variant">
                      {p.eventTitle} • Check-in: {p.checkInTime}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleParticipantAttendance(p.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      p.checkedIn
                        ? 'bg-success-container text-on-success-container'
                        : 'border border-light-outline-variant text-light-primary'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{p.checkedIn ? 'Checked In' : 'Mark Present'}</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </PortalShell>
  );
}

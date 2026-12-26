import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  PartyPopper,
  Save,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

export default function AdminDashboard() {
  const {
    events,
    users,
    settings,
    pendingApprovalsCount,
    updateEventStatus,
    updateSettings,
    navOpts,
  } = useApp();

  const initialTab =
    navOpts.tab === 'approvals' || navOpts.tab === 'users' || navOpts.tab === 'festival'
      ? navOpts.tab
      : 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'approvals' | 'users' | 'festival'>(initialTab);

  // User filter
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [userSearch, setUserSearch] = useState('');

  // Festival Settings form
  const [festName, setFestName] = useState(settings.name);
  const [festDates, setFestDates] = useState(settings.dates);
  const [regWindow, setRegWindow] = useState(settings.registrationWindow);
  const [aiMode, setAiMode] = useState(settings.aiMode);
  const [campus, setCampus] = useState(settings.campus);

  useEffect(() => {
    if (
      navOpts.tab === 'overview' ||
      navOpts.tab === 'approvals' ||
      navOpts.tab === 'users' ||
      navOpts.tab === 'festival'
    ) {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const approvalQueue = useMemo(
    () => events.filter((e) => e.status === 'Pending' || e.status === 'Changes Requested'),
    [events]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, userSearch]);

  const liveEventsCount = events.filter((e) => e.status === 'Open' || e.status === 'Closing Soon' || e.status === 'Live').length;

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    updateSettings({
      name: festName.trim() || settings.name,
      dates: festDates.trim() || settings.dates,
      registrationWindow: regWindow,
      aiMode,
      campus: campus.trim() || settings.campus,
    });
  };

  return (
    <PortalShell
      portal="admin"
      activeKey={activeTab}
      onSelectKey={(k) => {
        if (k === 'overview' || k === 'approvals' || k === 'users' || k === 'festival') {
          setActiveTab(k);
        }
      }}
      headerTitle={
        activeTab === 'approvals'
          ? 'Event Approval Queue'
          : activeTab === 'users'
          ? 'User Management'
          : activeTab === 'festival'
          ? 'Festival Settings'
          : 'Admin Console'
      }
      headerSubtitle={settings.name}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        {(
          [
            { key: 'overview', label: 'Overview' },
            { key: 'approvals', label: `Event Approvals (${pendingApprovalsCount})` },
            { key: 'users', label: `Users (${users.length})` },
            { key: 'festival', label: 'Festival Settings' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === tab.key
                ? 'bg-light-accent text-light-on-accent'
                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Published Events</span>
                <PartyPopper className="w-4 h-4 text-light-accent" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {liveEventsCount}
              </p>
              <p className="text-xs text-success font-semibold mt-0.5">Live on Explore catalog</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Pending Approvals</span>
                <CheckSquare className="w-4 h-4 text-warning" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {pendingApprovalsCount}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Awaiting admin review</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>Directory Accounts</span>
                <Users className="w-4 h-4 text-highlight-cyan" />
              </div>
              <p className="font-headline text-2xl font-extrabold text-light-primary tabular-nums mt-1">
                {users.length}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Students, faculty &amp; admins</p>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-light-on-surface-variant">
                <span>AI Assistant Policy</span>
                <ShieldCheck className="w-4 h-4 text-light-ai-violet" />
              </div>
              <p className="font-headline text-base font-bold text-light-primary mt-2 truncate">
                {settings.aiMode}
              </p>
              <p className="text-xs text-light-on-surface-variant mt-0.5">Active across campus</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-base font-bold text-light-primary">Recent Approval Requests</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="text-xs font-semibold text-light-accent hover:underline cursor-pointer"
                >
                  Review Queue
                </button>
              </div>
              {approvalQueue.length === 0 ? (
                <p className="text-xs text-light-on-surface-variant py-6 text-center">
                  All proposals have been reviewed!
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {approvalQueue.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-4 rounded-xl border border-light-outline-variant flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-light-primary">{ev.title}</h3>
                        <p className="text-xs text-light-on-surface-variant mt-0.5">
                          {ev.organizer} • {ev.venue} • {ev.capacity} seats
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateEventStatus(ev.id, 'Changes Requested')}
                          className="px-3 py-1.5 rounded-lg border border-warning/40 text-on-warning-container bg-warning-container text-xs font-semibold cursor-pointer"
                        >
                          Request Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => updateEventStatus(ev.id, 'Open')}
                          className="px-3 py-1.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 bg-deep-navy text-dark-on-surface rounded-xl p-6 flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-highlight-cyan">
                Active Festival
              </p>
              <h2 className="font-headline text-2xl font-extrabold">{settings.name}</h2>
              <p className="text-xs text-dark-on-surface-variant">{settings.campus}</p>
              <div className="pt-3 mt-1 border-t border-dark-outline-variant flex flex-col gap-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-dark-on-surface-variant">Dates</span>
                  <span className="font-semibold">{settings.dates}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-dark-on-surface-variant">Registrations</span>
                  <span className="font-semibold text-highlight-cyan">{settings.registrationWindow}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('festival')}
                className="w-full mt-2 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold cursor-pointer"
              >
                Edit Festival Settings
              </button>
            </aside>
          </div>
        </>
      )}

      {activeTab === 'approvals' && (
        <div className="flex flex-col gap-4">
          {approvalQueue.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-success" />
              <h3 className="font-headline text-base font-bold text-light-primary">Approval Queue Clear</h3>
              <p className="text-xs text-light-on-surface-variant">
                Every submitted event proposal has been processed. Approved events are now live in Explore Events.
              </p>
            </div>
          ) : (
            approvalQueue.map((ev) => (
              <article
                key={ev.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container text-[11px] font-semibold">
                        {ev.status}
                      </span>
                      <span className="text-xs font-semibold text-light-accent">{ev.category}</span>
                    </div>
                    <h2 className="font-headline text-lg font-bold text-light-primary mt-1">{ev.title}</h2>
                    <p className="text-xs text-light-on-surface-variant mt-0.5">
                      Submitted by {ev.organizer} ({ev.department}) • {ev.venue} • {ev.date} ({ev.timeSlot})
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateEventStatus(ev.id, 'Changes Requested')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-error/30 text-error hover:bg-error-container text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Request Changes</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateEventStatus(ev.id, 'Open')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-accent text-light-on-accent text-xs font-semibold hover:bg-light-secondary cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve &amp; Publish</span>
                    </button>
                  </div>
                </div>
                <p className="text-xs text-light-on-surface-variant leading-relaxed">{ev.fullDesc}</p>
                {ev.adminNote && (
                  <p className="text-xs font-semibold text-light-on-accent-container bg-light-accent-container/60 px-3 py-2 rounded-lg">
                    Note: {ev.adminNote}
                  </p>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'student', 'organizer', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    roleFilter === r
                      ? 'bg-deep-navy text-dark-on-surface'
                      : 'bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-light-outline-variant bg-light-surface">
              <Search className="w-4 h-4 text-light-on-surface-variant" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name, email, department..."
                className="text-xs bg-transparent focus:outline-none w-52"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-light-surface-container-low text-light-on-surface-variant uppercase tracking-wide">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Department</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-light-surface-container-low/40">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-light-primary">{u.name}</p>
                      <p className="text-[11px] text-light-on-surface-variant">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-light-on-surface-variant">{u.department}</td>
                    <td className="px-5 py-3.5 capitalize font-semibold text-light-primary">{u.role}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-[11px] font-semibold">
                        {u.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'festival' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5 max-w-2xl"
        >
          <h2 className="font-headline text-lg font-bold text-light-primary border-b border-light-outline-variant pb-3">
            Festival Configuration
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Festival Name</span>
              <input
                type="text"
                value={festName}
                onChange={(e) => setFestName(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Festival Dates</span>
              <input
                type="text"
                value={festDates}
                onChange={(e) => setFestDates(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>Registration Window</span>
              <select
                value={regWindow}
                onChange={(e) => setRegWindow(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>Open for All Students</option>
                <option>Internal MU Students Only</option>
                <option>Closed / Waitlist Only</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
              <span>AI Assistant Mode</span>
              <select
                value={aiMode}
                onChange={(e) => setAiMode(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal bg-light-surface-container-lowest"
              >
                <option>Enabled (Public + Student Portal)</option>
                <option>Student Portal Only</option>
                <option>Maintenance Mode</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary sm:col-span-2">
              <span>Campus Location</span>
              <input
                type="text"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal"
              />
            </label>
          </div>
          <div className="flex justify-end pt-2 border-t border-light-outline-variant">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </form>
      )}
    </PortalShell>
  );
}

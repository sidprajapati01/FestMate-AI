import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Bell, CheckCheck, Plus, Save, User, X } from 'lucide-react';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { PortalShell } from '../components/Layout';
import { useApp } from '../context/AppContext';

export default function StudentProfile() {
  const {
    profile,
    notifications,
    navOpts,
    updateProfile,
    markAllNotificationsRead,
    markNotificationRead,
    unreadNotificationsCount,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'notifications'>(
    navOpts.tab === 'notifications' ? 'notifications' : 'profile'
  );
  const [notifFilter, setNotifFilter] = useState<'All' | 'Unread' | 'Registration' | 'Venue' | 'Announcement'>('All');

  const [name, setName] = useState(profile.name);
  const [department, setDepartment] = useState(profile.department);
  const [semester, setSemester] = useState(profile.semester);
  const [email, setEmail] = useState(profile.email);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [newInterest, setNewInterest] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (navOpts.tab === 'notifications' || navOpts.tab === 'profile') {
      setActiveTab(navOpts.tab);
    }
  }, [navOpts.tab]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (notifFilter === 'All') return true;
      if (notifFilter === 'Unread') return !n.read;
      return n.category === notifFilter;
    });
  }, [notifications, notifFilter]);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || profile.name,
      department: department.trim() || profile.department,
      semester: semester.trim() || profile.semester,
      email: email.trim() || profile.email,
      interests,
      skills,
    });
  };

  const addInterest = () => {
    const val = newInterest.trim();
    if (!val || interests.includes(val)) return;
    setInterests((prev) => [...prev, val]);
    setNewInterest('');
  };

  const addSkill = () => {
    const val = newSkill.trim();
    if (!val || skills.includes(val)) return;
    setSkills((prev) => [...prev, val]);
    setNewSkill('');
  };

  return (
    <PortalShell
      portal="student"
      activeKey={activeTab}
      onSelectKey={(k) => {
        if (k === 'profile' || k === 'notifications') setActiveTab(k);
      }}
      headerTitle={activeTab === 'notifications' ? 'Notifications' : 'Profile & Settings'}
      headerSubtitle={profile.studentId}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile Details</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
            activeTab === 'notifications'
              ? 'bg-light-accent text-light-on-accent'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant'
          }`}
        >
          <Bell className="w-3.5 h-3.5" />
          <span>Notifications ({unreadNotificationsCount} unread)</span>
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Student Card */}
          <aside className="lg:col-span-4 bg-deep-navy text-dark-on-surface rounded-xl p-6 flex flex-col items-center text-center gap-4">
            <ImageWithFallback
              src={profile.avatar}
              alt={profile.name}
              className="w-24 h-24 rounded-full object-cover border-2 border-highlight-cyan"
            />
            <div>
              <h2 className="font-headline text-xl font-bold">{profile.name}</h2>
              <p className="text-xs text-highlight-cyan font-semibold mt-0.5 tabular-nums">{profile.studentId}</p>
              <p className="text-xs text-dark-on-surface-variant mt-1">
                {profile.department} • {profile.semester}
              </p>
              <p className="text-xs text-dark-on-surface-variant mt-0.5">{profile.university}</p>
            </div>
            <div className="w-full pt-4 border-t border-dark-outline-variant text-left text-xs text-dark-on-surface-variant">
              <p className="font-semibold text-dark-on-surface mb-1">AI Matching Profile</p>
              <p>
                Your interests and technical skills directly power FestMate AI event recommendations and conflict-free scheduling.
              </p>
            </div>
          </aside>

          {/* Editable Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-5"
          >
            <h2 className="font-headline text-lg font-bold text-light-primary border-b border-light-outline-variant pb-3">
              Edit Profile Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-light-outline-variant text-sm font-normal focus:outline-none focus:border-light-accent"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-primary">
                <span>University Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
            </div>

            {/* Interests */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-light-primary">Festival Interests</span>
              <div className="flex flex-wrap gap-2">
                {interests.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-accent-container text-light-on-accent-container text-xs font-semibold"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      onClick={() => setInterests((prev) => prev.filter((x) => x !== item))}
                      className="cursor-pointer hover:text-error"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addInterest();
                    }
                  }}
                  placeholder="Add an interest (e.g. Cybersecurity)"
                  className="flex-1 px-3 py-2 rounded-lg border border-light-outline-variant text-xs focus:outline-none focus:border-light-accent"
                />
                <button
                  type="button"
                  onClick={addInterest}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* Skills */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-light-primary">Technical &amp; Creative Skills</span>
              <div className="flex flex-wrap gap-2">
                {skills.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary text-xs font-semibold"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      onClick={() => setSkills((prev) => prev.filter((x) => x !== item))}
                      className="cursor-pointer hover:text-error"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g. UI/UX Design)"
                  className="flex-1 px-3 py-2 rounded-lg border border-light-outline-variant text-xs focus:outline-none focus:border-light-accent"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-light-outline-variant">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-light-accent text-light-on-accent text-sm font-semibold hover:bg-light-secondary cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl flex flex-col">
          <div className="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Unread', 'Registration', 'Venue', 'Announcement'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setNotifFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    notifFilter === filter
                      ? 'bg-deep-navy text-dark-on-surface'
                      : 'bg-light-surface-container-low text-light-on-surface-variant'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-light-accent hover:underline cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all as read</span>
            </button>
          </div>

          <div className="divide-y divide-light-outline-variant">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-sm text-light-on-surface-variant">
                No notifications in this category.
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className={`w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-light-surface-container-low/50 cursor-pointer ${
                    n.read ? 'bg-light-surface-container-lowest' : 'bg-light-accent-container/25'
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          n.accent === 'emerald'
                            ? 'bg-success-container text-on-success-container'
                            : n.accent === 'amber'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-light-accent-container text-light-on-accent-container'
                        }`}
                      >
                        {n.category}
                      </span>
                      {!n.read && (
                        <span className="text-[10px] font-bold uppercase text-light-accent">Unread</span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-light-primary">{n.title}</h3>
                    <p className="text-xs text-light-on-surface-variant">{n.body}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-light-on-surface-variant whitespace-nowrap shrink-0">
                    {n.timestamp}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </PortalShell>
  );
}

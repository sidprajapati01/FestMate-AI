import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SEED_CHAT_THREADS,
  SEED_EVENTS,
  SEED_NOTIFICATIONS,
  SEED_OPS_TASKS,
  SEED_PARTICIPANTS,
  SEED_PROFILE,
  SEED_REGISTRATIONS,
  SEED_SAVED_IDS,
  SEED_SCHEDULE_IDS,
  SEED_SETTINGS,
  SEED_USERS,
} from '../data/seed';
import type {
  BroadcastAnnouncement,
  ChatThread,
  DirectoryUser,
  FestivalEvent,
  FestivalSettings,
  NavigationOptions,
  NotificationItem,
  OpsTask,
  ParticipantRecord,
  RegistrationRecord,
  RoutePath,
  StudentProfileData,
  UserRole,
} from '../types';

const STORAGE_KEY = 'festmate_emulate_2027_v1';

interface ToastState {
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface PersistedState {
  events: FestivalEvent[];
  registrations: RegistrationRecord[];
  savedEventIds: string[];
  scheduleEventIds: string[];
  profile: StudentProfileData;
  notifications: NotificationItem[];
  chatThreads: ChatThread[];
  participants: ParticipantRecord[];
  users: DirectoryUser[];
  opsTasks: OpsTask[];
  settings: FestivalSettings;
  announcements: BroadcastAnnouncement[];
  activeRole: UserRole;
  checkedInBaseline: number;
}

const DEFAULT_PERSISTED: PersistedState = {
  events: SEED_EVENTS,
  registrations: SEED_REGISTRATIONS,
  savedEventIds: SEED_SAVED_IDS,
  scheduleEventIds: SEED_SCHEDULE_IDS,
  profile: SEED_PROFILE,
  notifications: SEED_NOTIFICATIONS,
  chatThreads: SEED_CHAT_THREADS,
  participants: SEED_PARTICIPANTS,
  users: SEED_USERS,
  opsTasks: SEED_OPS_TASKS,
  settings: SEED_SETTINGS,
  announcements: [],
  activeRole: 'student',
  checkedInBaseline: 211,
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

const VALID_ROUTES: RoutePath[] = [
  'home',
  'explore',
  'event-details',
  'schedule',
  'map',
  'faq',
  'login',
  'student-dashboard',
  'student-profile',
  'ai-recommendations',
  'ai-chat',
  'organizer-dashboard',
  'manage-events',
  'participants',
  'admin-dashboard',
];

function parseHash(): { route: RoutePath; opts: NavigationOptions } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { route: 'home', opts: {} };
  const [pathPart, queryPart] = hash.split('?');
  const route = VALID_ROUTES.includes(pathPart as RoutePath) ? (pathPart as RoutePath) : 'home';
  const params = new URLSearchParams(queryPart || '');
  return {
    route,
    opts: {
      eventId: params.get('eventId') || undefined,
      tab: params.get('tab') || undefined,
      category: params.get('category') || undefined,
      search: params.get('search') || undefined,
      portal: (params.get('portal') as UserRole) || undefined,
    },
  };
}

interface AppContextValue extends PersistedState {
  route: RoutePath;
  navOpts: NavigationOptions;
  selectedEventId: string;
  toast: ToastState | null;
  navigate: (route: RoutePath, opts?: NavigationOptions) => void;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  toggleSavedEvent: (eventId: string) => void;
  toggleScheduleEvent: (eventId: string) => void;
  addRegistration: (
    eventId: string,
    payload: {
      studentName: string;
      studentId: string;
      department: string;
      semester: string;
      email: string;
      phone: string;
      teamName: string;
      teamSize: number;
    }
  ) => RegistrationRecord | null;
  cancelRegistration: (regId: string) => void;
  updateProfile: (patch: Partial<StudentProfileData>) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  setChatThreads: (updater: ChatThread[] | ((prev: ChatThread[]) => ChatThread[])) => void;
  addEventProposal: (event: Omit<FestivalEvent, 'id' | 'registeredCount' | 'popularityScore' | 'rules' | 'eligibility' | 'faqs'> & { rules?: string[] }) => FestivalEvent;
  updateEventStatus: (eventId: string, status: FestivalEvent['status']) => void;
  toggleOpsTask: (taskId: string) => void;
  addAnnouncement: (ann: Omit<BroadcastAnnouncement, 'id' | 'sentAt'>) => void;
  toggleParticipantStatus: (participantId: string) => void;
  toggleParticipantAttendance: (participantId: string) => void;
  checkInByPassCode: (passCode: string) => { ok: boolean; message: string };
  updateSettings: (next: FestivalSettings) => void;
  setActiveRole: (role: UserRole) => void;
  resetDemoData: () => void;
  unreadNotificationsCount: number;
  pendingApprovalsCount: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const initialHash = useMemo(() => parseHash(), []);
  const [route, setRoute] = useState<RoutePath>(initialHash.route);
  const [navOpts, setNavOpts] = useState<NavigationOptions>(initialHash.opts);
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialHash.opts.eventId || 'ai-innovation-challenge'
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setRoute(parsed.route);
      setNavOpts(parsed.opts);
      if (parsed.opts.eventId) {
        setSelectedEventId(parsed.opts.eventId);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const showToast = useCallback((message: string, tone: 'info' | 'success' | 'error' = 'success') => {
    setToast({ message, tone });
  }, []);

  const navigate = useCallback((nextRoute: RoutePath, opts: NavigationOptions = {}) => {
    const params = new URLSearchParams();
    if (opts.eventId) params.set('eventId', opts.eventId);
    if (opts.tab) params.set('tab', opts.tab);
    if (opts.category) params.set('category', opts.category);
    if (opts.search) params.set('search', opts.search);
    if (opts.portal) params.set('portal', opts.portal);
    const qs = params.toString();
    const targetHash = `#/${nextRoute}${qs ? `?${qs}` : ''}`;

    if (opts.eventId) setSelectedEventId(opts.eventId);
    setRoute(nextRoute);
    setNavOpts(opts);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const toggleSavedEvent = useCallback(
    (eventId: string) => {
      setState((prev) => {
        const exists = prev.savedEventIds.includes(eventId);
        const savedEventIds = exists
          ? prev.savedEventIds.filter((id) => id !== eventId)
          : [eventId, ...prev.savedEventIds];
        const event = prev.events.find((e) => e.id === eventId);
        showToast(
          exists
            ? `Removed ${event?.title || 'event'} from saved events.`
            : `Saved ${event?.title || 'event'} to your list.`,
          'info'
        );
        return { ...prev, savedEventIds };
      });
    },
    [showToast]
  );

  const toggleScheduleEvent = useCallback(
    (eventId: string) => {
      setState((prev) => {
        const exists = prev.scheduleEventIds.includes(eventId);
        const scheduleEventIds = exists
          ? prev.scheduleEventIds.filter((id) => id !== eventId)
          : [...prev.scheduleEventIds, eventId];
        const event = prev.events.find((e) => e.id === eventId);
        showToast(
          exists
            ? `Removed ${event?.title || 'event'} from your schedule.`
            : `Added ${event?.title || 'event'} to your festival plan.`,
          exists ? 'info' : 'success'
        );
        return { ...prev, scheduleEventIds };
      });
    },
    [showToast]
  );

  const addRegistration = useCallback(
    (
      eventId: string,
      payload: {
        studentName: string;
        studentId: string;
        department: string;
        semester: string;
        email: string;
        phone: string;
        teamName: string;
        teamSize: number;
      }
    ): RegistrationRecord | null => {
      const event = state.events.find((e) => e.id === eventId);
      if (!event) return null;

      const regId = `EMU27-SAMPLE-${Math.floor(300 + Math.random() * 690)}`;
      const record: RegistrationRecord = {
        id: regId,
        eventId: event.id,
        eventTitle: event.title,
        date: event.date,
        timeSlot: event.timeSlot,
        venue: event.venue,
        teamName: payload.teamName.trim() ? `${payload.teamName.trim()} (${payload.teamSize})` : 'Individual',
        teamSize: payload.teamSize,
        status: 'Confirmed',
        studentName: payload.studentName,
        studentId: payload.studentId,
        department: payload.department,
        semester: payload.semester,
        email: payload.email,
        phone: payload.phone,
        createdAt: 'Just now',
      };

      setState((prev) => ({
        ...prev,
        registrations: [record, ...prev.registrations],
        scheduleEventIds: prev.scheduleEventIds.includes(event.id)
          ? prev.scheduleEventIds
          : [...prev.scheduleEventIds, event.id],
        events: prev.events.map((e) =>
          e.id === event.id ? { ...e, registeredCount: Math.min(e.capacity, e.registeredCount + 1) } : e
        ),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            title: `Registration Confirmed: ${event.title}`,
            body: `Sample confirmation ID ${regId} • ${event.venue}`,
            timestamp: 'Just now',
            category: 'Registration',
            read: false,
            accent: 'emerald',
          },
          ...prev.notifications,
        ],
      }));
      showToast(`Registered for ${event.title}!`);
      return record;
    },
    [state.events, showToast]
  );

  const cancelRegistration = useCallback(
    (regId: string) => {
      setState((prev) => ({
        ...prev,
        registrations: prev.registrations.filter((r) => r.id !== regId),
      }));
      showToast('Registration cancelled.', 'info');
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<StudentProfileData>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      }));
      showToast('Profile updated.');
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  }, [showToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const setChatThreads = useCallback(
    (updater: ChatThread[] | ((prev: ChatThread[]) => ChatThread[])) => {
      setState((prev) => ({
        ...prev,
        chatThreads: typeof updater === 'function' ? updater(prev.chatThreads) : updater,
      }));
    },
    []
  );

  const addEventProposal = useCallback(
    (
      proposal: Omit<FestivalEvent, 'id' | 'registeredCount' | 'popularityScore' | 'rules' | 'eligibility' | 'faqs'> & {
        rules?: string[];
      }
    ): FestivalEvent => {
      const newEvent: FestivalEvent = {
        ...proposal,
        id: `event-${Date.now()}`,
        registeredCount: 0,
        popularityScore: 75,
        rules: proposal.rules?.length
          ? proposal.rules
          : ['Valid university ID required at gate check-in.', 'Follow jury instructions and reporting time.'],
        eligibility: ['Open to all Marwadi University students.'],
        faqs: [],
        isManagedByOrganizer: true,
      };
      setState((prev) => ({
        ...prev,
        events: [newEvent, ...prev.events],
      }));
      showToast(
        newEvent.status === 'Draft'
          ? `Draft "${newEvent.title}" saved.`
          : `"${newEvent.title}" submitted to Admin approval queue.`
      );
      return newEvent;
    },
    [showToast]
  );

  const updateEventStatus = useCallback(
    (eventId: string, status: FestivalEvent['status']) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === eventId ? { ...e, status } : e)),
      }));
      showToast(
        status === 'Open' || status === 'Live'
          ? 'Event approved and published to catalog.'
          : status === 'Changes Requested'
          ? 'Requested changes from organizer.'
          : `Event status updated to ${status}.`,
        status === 'Changes Requested' ? 'info' : 'success'
      );
    },
    [showToast]
  );

  const toggleOpsTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      opsTasks: prev.opsTasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const addAnnouncement = useCallback(
    (ann: Omit<BroadcastAnnouncement, 'id' | 'sentAt'>) => {
      const record: BroadcastAnnouncement = {
        ...ann,
        id: `ann-${Date.now()}`,
        sentAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        announcements: [record, ...prev.announcements],
        notifications: [
          {
            id: `notif-ann-${Date.now()}`,
            title: `Update: ${ann.targetEvent.split(' (')[0]}`,
            body: ann.message,
            timestamp: 'Just now',
            category: 'Announcement',
            read: false,
            accent: 'indigo',
          },
          ...prev.notifications,
        ],
      }));
      showToast('Participant update broadcast queued.');
    },
    [showToast]
  );

  const toggleParticipantStatus = useCallback((participantId: string) => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === participantId
          ? { ...p, status: p.status === 'Confirmed' ? 'Waitlisted' : 'Confirmed' }
          : p
      ),
    }));
  }, []);

  const toggleParticipantAttendance = useCallback((participantId: string) => {
    setState((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.id === participantId
          ? {
              ...p,
              checkedIn: !p.checkedIn,
              checkInTime: !p.checkedIn
                ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : 'Pending',
            }
          : p
      ),
    }));
  }, []);

  const checkInByPassCode = useCallback(
    (passCode: string): { ok: boolean; message: string } => {
      const code = passCode.trim().toUpperCase();
      if (!code) return { ok: false, message: 'Enter a valid Registration Pass ID.' };

      const match = state.participants.find((p) => p.regId.toUpperCase() === code);
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (match) {
        setState((prev) => ({
          ...prev,
          participants: prev.participants.map((p) =>
            p.id === match.id ? { ...p, checkedIn: true, checkInTime: timeNow, status: 'Confirmed' } : p
          ),
        }));
        return { ok: true, message: `Pass ${code} (${match.name}) verified & checked in.` };
      }

      setState((prev) => ({
        ...prev,
        checkedInBaseline: prev.checkedInBaseline + 1,
        participants: [
          {
            id: `p-${Date.now()}`,
            name: 'Walk-in Pass Holder',
            regId: code,
            eventId: 'emulate-hackathon',
            eventTitle: 'eMUlate 24H Hackathon',
            team: 'Verified Pass',
            department: 'Marwadi Univ',
            status: 'Confirmed',
            checkedIn: true,
            checkInTime: timeNow,
          },
          ...prev.participants,
        ],
      }));
      return { ok: true, message: `Pass ${code} verified & checked in (demo).` };
    },
    [state.participants]
  );

  const updateSettings = useCallback(
    (next: FestivalSettings) => {
      setState((prev) => ({ ...prev, settings: next }));
      showToast('Festival configuration updated.');
    },
    [showToast]
  );

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const resetDemoData = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_PERSISTED);
    showToast('Demo data reset to defaults.', 'info');
  }, [showToast]);

  const unreadNotificationsCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const pendingApprovalsCount = useMemo(
    () => state.events.filter((e) => e.status === 'Pending').length,
    [state.events]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      route,
      navOpts,
      selectedEventId,
      toast,
      navigate,
      showToast,
      toggleSavedEvent,
      toggleScheduleEvent,
      addRegistration,
      cancelRegistration,
      updateProfile,
      markAllNotificationsRead,
      markNotificationRead,
      setChatThreads,
      addEventProposal,
      updateEventStatus,
      toggleOpsTask,
      addAnnouncement,
      toggleParticipantStatus,
      toggleParticipantAttendance,
      checkInByPassCode,
      updateSettings,
      setActiveRole,
      resetDemoData,
      unreadNotificationsCount,
      pendingApprovalsCount,
    }),
    [
      state,
      route,
      navOpts,
      selectedEventId,
      toast,
      navigate,
      showToast,
      toggleSavedEvent,
      toggleScheduleEvent,
      addRegistration,
      cancelRegistration,
      updateProfile,
      markAllNotificationsRead,
      markNotificationRead,
      setChatThreads,
      addEventProposal,
      updateEventStatus,
      toggleOpsTask,
      addAnnouncement,
      toggleParticipantStatus,
      toggleParticipantAttendance,
      checkInByPassCode,
      updateSettings,
      setActiveRole,
      resetDemoData,
      unreadNotificationsCount,
      pendingApprovalsCount,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

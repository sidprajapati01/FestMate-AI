import { useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  Bookmark,
  Bot,
  CalendarPlus,
  CheckSquare,
  Compass,
  LayoutDashboard,
  Menu,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { RoutePath } from '../types';
import { ImageWithFallback } from './ImageWithFallback';

export function PublicHeader({ active }: { active: RoutePath }) {
  const { navigate } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; route: RoutePath }[] = [
    { label: 'Home', route: 'home' },
    { label: 'Explore Events', route: 'explore' },
    { label: 'Schedule', route: 'schedule' },
    { label: 'Festival Map', route: 'map' },
    { label: 'FAQs', route: 'faq' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="flex items-center gap-2 shrink-0 text-left cursor-pointer"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-deep-navy text-highlight-cyan">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-headline text-[16px] font-bold text-light-primary leading-none whitespace-nowrap">
              FestMate AI
            </span>
            <span className="text-[11px] font-semibold text-light-on-surface-variant whitespace-nowrap">
              eMUlate 2027
            </span>
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => navigate(item.route)}
              className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active === item.route
                  ? 'text-light-accent'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => navigate('ai-chat')}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              active === 'ai-chat'
                ? 'text-light-accent'
                : 'text-light-ai-violet hover:text-light-primary'
            }`}
          >
            <Bot className="w-4 h-4" aria-hidden="true" />
            <span>AI Assistant</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('login')}
            className="hidden sm:inline-flex px-3.5 py-2 rounded-lg text-sm font-semibold text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => navigate('login', { tab: 'signup' })}
            className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-sm font-semibold text-light-primary hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => navigate('student-dashboard')}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary transition-colors text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Student Portal
          </button>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-light-outline-variant text-light-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 flex flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate(item.route);
              }}
              className={`text-left px-3 py-2 rounded-lg text-sm font-semibold ${
                active === item.route
                  ? 'bg-light-accent-container text-light-on-accent-container'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              navigate('ai-chat');
            }}
            className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-light-ai-violet hover:bg-light-ai-container/50"
          >
            AI Assistant
          </button>
          <div className="flex gap-2 pt-2 border-t border-light-outline-variant mt-1">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('organizer-dashboard');
              }}
              className="flex-1 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary"
            >
              Organizer
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate('admin-dashboard');
              }}
              className="flex-1 py-2 rounded-lg border border-light-outline-variant text-xs font-semibold text-light-primary"
            >
              Admin
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  const { navigate } = useApp();
  return (
    <footer className="bg-deep-navy text-dark-on-surface border-t border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-2">
          <p className="font-headline text-lg font-bold text-dark-on-surface">FestMate AI</p>
          <p className="text-xs text-dark-on-surface-variant leading-relaxed">
            Your Fest. Your AI. Your Experience. Designed for eMUlate 2027 at Marwadi University, Rajkot, Gujarat.
          </p>
        </div>
        <div className="flex flex-col gap-2 items-start">
          <p className="text-sm font-semibold text-dark-on-surface">Platform</p>
          <button type="button" onClick={() => navigate('explore')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Explore Events
          </button>
          <button type="button" onClick={() => navigate('schedule')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Festival Schedule
          </button>
          <button type="button" onClick={() => navigate('map')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Campus Map
          </button>
        </div>
        <div className="flex flex-col gap-2 items-start">
          <p className="text-sm font-semibold text-dark-on-surface">Portals</p>
          <button type="button" onClick={() => navigate('student-dashboard')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Student Dashboard
          </button>
          <button type="button" onClick={() => navigate('organizer-dashboard')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Organizer Portal
          </button>
          <button type="button" onClick={() => navigate('admin-dashboard')} className="text-xs text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
            Admin Console
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-dark-on-surface">University Info</p>
          <p className="text-xs text-dark-on-surface-variant">
            Marwadi University, Rajkot–Morbi Road, Gujarat, India
          </p>
          <p className="text-xs font-semibold text-highlight-cyan">Demo Mode: Sample prototype data only</p>
        </div>
      </div>
    </footer>
  );
}

interface PortalShellProps {
  portal: 'student' | 'organizer' | 'admin';
  activeKey: string;
  onSelectKey?: (key: string) => void;
  headerTitle: string;
  headerSubtitle?: string;
  headerRight?: ReactNode;
  children: ReactNode;
  fullBleed?: boolean;
}

export function PortalShell({
  portal,
  activeKey,
  onSelectKey,
  headerTitle,
  headerSubtitle,
  headerRight,
  children,
  fullBleed = false,
}: PortalShellProps) {
  const { navigate, profile, unreadNotificationsCount, pendingApprovalsCount } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const portalLabel =
    portal === 'student' ? 'Student Portal' : portal === 'organizer' ? 'Organizer Portal' : 'Admin Portal';

  const handleNavClick = (item: { key: string; route: RoutePath; tab?: string }) => {
    setDrawerOpen(false);
    if (onSelectKey && (item.key === activeKey || item.route === currentRouteForPortal(portal, item.key))) {
      onSelectKey(item.key);
    }
    navigate(item.route, item.tab ? { tab: item.tab } : undefined);
  };

  function currentRouteForPortal(p: string, key: string): RoutePath {
    if (p === 'student') {
      if (['overview', 'registrations', 'saved'].includes(key)) return 'student-dashboard';
      if (['profile', 'notifications'].includes(key)) return 'student-profile';
    }
    if (p === 'organizer') {
      if (['overview', 'analytics'].includes(key)) return 'organizer-dashboard';
      if (['directory', 'create', 'ai-studio'].includes(key)) return 'manage-events';
    }
    if (p === 'admin') return 'admin-dashboard';
    return 'home';
  }

  const navItems: {
    key: string;
    label: string;
    icon: ReactNode;
    route: RoutePath;
    tab?: string;
    badge?: number;
    badgeTone?: 'accent' | 'warning';
  }[] =
    portal === 'student'
      ? [
          { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, route: 'student-dashboard', tab: 'overview' },
          { key: 'explore', label: 'Explore Events', icon: <Compass className="w-4 h-4" />, route: 'explore' },
          { key: 'registrations', label: 'My Registrations', icon: <Ticket className="w-4 h-4" />, route: 'student-dashboard', tab: 'registrations' },
          { key: 'saved', label: 'Saved Events', icon: <Bookmark className="w-4 h-4" />, route: 'student-dashboard', tab: 'saved' },
          { key: 'ai-recs', label: 'AI Recs & Schedule', icon: <Sparkles className="w-4 h-4" />, route: 'ai-recommendations' },
          { key: 'ai-chat', label: 'FestMate AI', icon: <Bot className="w-4 h-4 text-highlight-cyan" />, route: 'ai-chat' },
          {
            key: 'notifications',
            label: 'Notifications',
            icon: <Bell className="w-4 h-4" />,
            route: 'student-profile',
            tab: 'notifications',
            badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
            badgeTone: 'accent',
          },
          { key: 'profile', label: 'Profile & Settings', icon: <User className="w-4 h-4" />, route: 'student-profile', tab: 'profile' },
        ]
      : portal === 'organizer'
      ? [
          { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, route: 'organizer-dashboard', tab: 'overview' },
          { key: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" />, route: 'organizer-dashboard', tab: 'analytics' },
          { key: 'directory', label: 'Manage & Create Events', icon: <CalendarPlus className="w-4 h-4" />, route: 'manage-events', tab: 'directory' },
          { key: 'ai-studio', label: 'AI Content Studio', icon: <Wand2 className="w-4 h-4 text-highlight-cyan" />, route: 'manage-events', tab: 'ai-studio' },
          { key: 'participants', label: 'Participants & Attendance', icon: <Users className="w-4 h-4" />, route: 'participants' },
        ]
      : [
          { key: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, route: 'admin-dashboard', tab: 'overview' },
          {
            key: 'approvals',
            label: 'Event Approval',
            icon: <CheckSquare className="w-4 h-4" />,
            route: 'admin-dashboard',
            tab: 'approvals',
            badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
            badgeTone: 'warning',
          },
          { key: 'users', label: 'User Management', icon: <Users className="w-4 h-4" />, route: 'admin-dashboard', tab: 'users' },
          { key: 'festival', label: 'Festival Settings', icon: <PartyPopper className="w-4 h-4" />, route: 'admin-dashboard', tab: 'festival' },
        ];

  const renderSidebarContent = () => (
    <>
      <div className="p-6 flex flex-col gap-7">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              navigate('home');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-dark-indigo text-highlight-cyan shrink-0">
              {portal === 'admin' ? <ShieldCheck className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-[16px] font-bold text-dark-on-surface leading-none">
                FestMate AI
              </span>
              <span className="text-[11px] font-semibold text-dark-on-surface-variant mt-0.5">
                {portalLabel}
              </span>
            </span>
          </button>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-dark-on-surface-variant hover:text-dark-on-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label={`${portalLabel} navigation`} className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors text-left cursor-pointer ${
                  active
                    ? 'bg-light-accent text-light-on-accent'
                    : 'text-dark-on-surface-variant hover:bg-dark-indigo hover:text-dark-on-surface'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums shrink-0 ${
                      item.badgeTone === 'warning'
                        ? 'bg-warning-container text-on-warning-container'
                        : active
                        ? 'bg-white/20 text-white'
                        : 'bg-light-accent text-light-on-accent'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-5 border-t border-dark-outline-variant flex flex-col gap-3">
        {portal === 'student' ? (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              navigate('student-profile', { tab: 'profile' });
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <ImageWithFallback
              src={profile.avatar}
              alt={profile.name}
              className="w-10 h-10 rounded-full object-cover shrink-0 border border-dark-outline-variant"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-dark-on-surface truncate">{profile.name}</span>
              <span className="text-[11px] text-dark-on-surface-variant truncate">
                B.Tech CE • {profile.semester.replace('Semester ', 'Sem ')}
              </span>
            </div>
          </button>
        ) : portal === 'organizer' ? (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-dark-indigo text-highlight-cyan flex items-center justify-center font-headline text-sm font-bold shrink-0">
              PM
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-dark-on-surface truncate">Prof. Mehta (Lead)</span>
              <span className="text-[11px] text-dark-on-surface-variant truncate">Tech &amp; Innovation</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-dark-indigo text-highlight-cyan flex items-center justify-center font-headline text-sm font-bold shrink-0">
              DR
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold text-dark-on-surface truncate">Dr. R. Joshi</span>
              <span className="text-[11px] text-dark-on-surface-variant truncate">University Admin</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2.5 border-t border-dark-outline-variant text-[11px] font-semibold">
          {portal === 'student' && (
            <>
              <button type="button" onClick={() => navigate('organizer-dashboard')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Organizer Portal
              </button>
              <button type="button" onClick={() => navigate('home')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Public Site
              </button>
            </>
          )}
          {portal === 'organizer' && (
            <>
              <button type="button" onClick={() => navigate('admin-dashboard')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Admin Portal
              </button>
              <button type="button" onClick={() => navigate('home')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Public Site
              </button>
            </>
          )}
          {portal === 'admin' && (
            <>
              <button type="button" onClick={() => navigate('organizer-dashboard')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Organizer Portal
              </button>
              <button type="button" onClick={() => navigate('home')} className="text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer">
                Public Site
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-deep-navy/60" onClick={() => setDrawerOpen(false)} />
          <aside className="relative z-10 w-64 min-h-screen bg-deep-navy text-dark-on-surface flex flex-col justify-between overflow-y-auto">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 min-h-screen bg-deep-navy text-dark-on-surface border-r border-dark-outline-variant justify-between sticky top-0 h-screen overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 lg:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-light-outline-variant text-light-primary shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="font-headline text-lg font-bold text-light-primary truncate">
                {headerTitle}
              </h1>
              {headerSubtitle && (
                <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full bg-light-accent-container text-light-on-accent-container text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
                  {headerSubtitle}
                </span>
              )}
            </div>
          </div>
          {headerRight && <div className="flex items-center gap-2 shrink-0">{headerRight}</div>}
        </header>

        <main className={fullBleed ? 'flex-1 flex flex-col min-w-0' : 'flex-1 p-4 lg:p-6 max-w-7xl w-full mx-auto flex flex-col gap-6'}>
          {children}
        </main>
      </div>
    </div>
  );
}

export function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'error'
      ? 'bg-error-container text-on-error-container border-error/30'
      : toast.tone === 'info'
      ? 'bg-deep-navy text-dark-on-surface border-dark-outline-variant'
      : 'bg-success-container text-on-success-container border-success/30';

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg border shadow-lg text-sm font-semibold transition-all ${toneClass}`}
    >
      {toast.message}
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../types';

export function Login() {
  const { navOpts, navigate, setActiveRole, showToast } = useApp();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(
    navOpts.tab === 'signup' || navOpts.tab === 'forgot' ? navOpts.tab : 'login'
  );
  const [portal, setPortal] = useState<UserRole>(navOpts.portal || 'student');
  const [showPwd, setShowPwd] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [email, setEmail] = useState('aarav.patel@marwadiuniversity.ac.in');
  const [password, setPassword] = useState('emulate2027');

  const headings = {
    login: 'Sign in to FestMate AI',
    signup: 'Create Your FestMate AI Account',
    forgot: 'Reset Your Password',
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setActiveRole(portal);
    showToast(`Signed in to ${portal} portal (demo preview).`);
    if (portal === 'organizer') navigate('organizer-dashboard');
    else if (portal === 'admin') navigate('admin-dashboard');
    else navigate('student-dashboard');
  };

  const handleSignup = (e: FormEvent) => {
    e.preventDefault();
    setActiveRole('student');
    showToast('Account created in demo workspace.');
    navigate('student-dashboard');
  };

  const handleForgot = (e: FormEvent) => {
    e.preventDefault();
    setResetSent(true);
    showToast('Recovery link preview displayed.', 'info');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-light-surface">
      <main className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-3xl p-8 shadow-sm flex flex-col gap-6">
        <div className="flex flex-col items-center text-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-deep-navy text-highlight-cyan mb-1 cursor-pointer"
            aria-label="Back to FestMate AI home"
          >
            <Sparkles className="w-6 h-6" />
          </button>
          <h1 className="font-headline text-2xl font-bold text-light-primary">{headings[mode]}</h1>
          <p className="text-xs text-light-on-surface-variant">
            eMUlate 2027 • Marwadi University • Auth UI Preview
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-light-surface-container" role="tablist">
          {[
            { id: 'login', label: 'Sign In' },
            { id: 'signup', label: 'Create Account' },
            { id: 'forgot', label: 'Reset Password' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              onClick={() => setMode(t.id as 'login' | 'signup' | 'forgot')}
              className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                mode === t.id
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {mode === 'login' && (
          <section className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant">
              {(['student', 'organizer', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setPortal(role)}
                  className={`py-1.5 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                    portal === role
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                      : 'text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {role} Portal
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">University Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@marwadiuniversity.ac.in"
                  className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-accent"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Password</span>
                <div className="relative flex items-center">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 pr-10 rounded-lg border border-light-outline-variant bg-light-surface text-sm text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-accent"
                  />
                  <button
                    type="button"
                    aria-label={showPwd ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-3 text-light-on-surface-variant hover:text-light-primary"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-light-on-surface-variant">
                  <input type="checkbox" defaultChecked className="rounded border-light-outline-variant text-light-accent" />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setMode('forgot')}
                  className="text-light-accent font-semibold hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary text-sm font-semibold transition-colors cursor-pointer"
              >
                Login to {portal.charAt(0).toUpperCase() + portal.slice(1)} Portal
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveRole(portal);
                  navigate(
                    portal === 'organizer'
                      ? 'organizer-dashboard'
                      : portal === 'admin'
                      ? 'admin-dashboard'
                      : 'student-dashboard'
                  );
                }}
                className="w-full py-2.5 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low text-sm font-semibold cursor-pointer"
              >
                Continue with Google
              </button>
            </form>

            <p className="text-center text-xs text-light-on-surface-variant">
              New to eMUlate 2027?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="text-light-accent font-semibold hover:underline cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </section>
        )}

        {mode === 'signup' && (
          <section className="flex flex-col gap-4">
            <form onSubmit={handleSignup} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Full Name</span>
                <input type="text" required placeholder="Aarav Patel" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Email</span>
                <input type="email" required placeholder="aarav.patel@marwadiuniversity.ac.in" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">University</span>
                <input type="text" defaultValue="Marwadi University" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Student ID</span>
                <input type="text" placeholder="MU2024CE042" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Department</span>
                <select className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm">
                  <option>Computer Engineering</option>
                  <option>AI &amp; Data Science</option>
                  <option>Management Studies</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Semester / Role</span>
                <select className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm">
                  <option>Student — Sem 6</option>
                  <option>Student — Sem 4</option>
                  <option>Event Organizer</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Password</span>
                <input type="password" required placeholder="Create password" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">Confirm Password</span>
                <input type="password" required placeholder="Repeat password" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <div className="sm:col-span-2 pt-1">
                <button type="submit" className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary text-sm font-semibold cursor-pointer">
                  Create Account
                </button>
              </div>
            </form>
            <p className="text-center text-xs text-light-on-surface-variant">
              Already have an account?{' '}
              <button type="button" onClick={() => setMode('login')} className="text-light-accent font-semibold hover:underline cursor-pointer">
                Sign in
              </button>
            </p>
          </section>
        )}

        {mode === 'forgot' && (
          <section className="flex flex-col gap-4">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-light-accent-container text-light-on-accent-container">
              <LockKeyhole className="w-5 h-5 shrink-0" />
              <p className="text-xs">Enter your university email to receive a password recovery link.</p>
            </div>
            <form onSubmit={handleForgot} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-primary">University Email</span>
                <input type="email" required placeholder="you@marwadiuniversity.ac.in" className="px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface text-sm" />
              </label>
              <button type="submit" className="w-full py-2.5 rounded-lg bg-light-accent text-light-on-accent hover:bg-light-secondary text-sm font-semibold cursor-pointer">
                Send Recovery Link
              </button>
            </form>
            {resetSent && (
              <div className="p-3.5 rounded-xl bg-success-container text-on-success-container text-xs font-semibold">
                Preview state: If an account exists for that email, a reset link will be sent.
              </div>
            )}
            <button type="button" onClick={() => setMode('login')} className="text-center text-xs font-semibold text-light-accent hover:underline cursor-pointer">
              Back to Login
            </button>
          </section>
        )}

        <button
          type="button"
          onClick={() => navigate('home')}
          className="text-center text-xs text-light-on-surface-variant hover:text-light-primary cursor-pointer"
        >
          ← Return to Public Festival Site
        </button>
      </main>
    </div>
  );
}

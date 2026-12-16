import React, { useState } from 'react';
import { Code2, Eye, EyeOff, Moon, RotateCcw, Sun } from 'lucide-react';
import { Department, UserRole } from '../types/dms';
import { ThemeMode } from '../utils/storage';

interface LoginScreenProps {
  department: Department;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogin: (username: string, password: string) => { ok: boolean; error?: string };
  onResetDemoData: () => void;
  onOpenSourceExport: () => void;
}

const DEMO_ROLES: { role: UserRole; label: string; username: string; password: string; hint: string }[] = [
  { role: 'student', label: 'Student', username: 'student', password: 'student123', hint: 'Aarav Sharma · 24BQ1A4201' },
  { role: 'faculty', label: 'Faculty', username: 'faculty', password: 'faculty123', hint: 'Dr. Kavitha Reddy · CS3101' },
  { role: 'hod', label: 'HOD', username: 'hod', password: 'hod123', hint: 'Dr. Srinivasa Rao · Dept Head' },
  { role: 'admin', label: 'Administrator', username: 'admin', password: 'admin123', hint: 'Meera Krishnan · Master Records' },
];

export const LoginScreen: React.FC<LoginScreenProps> = ({
  department,
  theme,
  onToggleTheme,
  onLogin,
  onResetDemoData,
  onOpenSourceExport,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(username, password);
    if (!res.ok) {
      setError(res.error ?? 'Authentication failed.');
    } else {
      setError(null);
    }
  };

  const handleFillDemo = (u: string, p: string, autoSignIn = false) => {
    setUsername(u);
    setPassword(p);
    setError(null);
    if (autoSignIn) {
      onLogin(u, p);
    }
  };

  const handleReset = () => {
    onResetDemoData();
    setResetMessage('Demo dataset restored to initial VVITU CSE AIML records.');
    setTimeout(() => setResetMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0">
            VVITU Academic Portal
          </span>
          <div className="hidden sm:flex items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
            <span className="whitespace-nowrap shrink-0">Department of {department.code}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap shrink-0 tabular-nums">Academic Year {department.academicYear}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenSourceExport}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>Prototype Source</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <section className="lg:col-span-7 space-y-8">
          <div className="space-y-4">
            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
              {department.institution} · {department.name}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight max-w-2xl [text-wrap:balance]">
              Department Management System
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Centralized academic coordination for student and faculty directories, course allocations, weekly timetables, attendance tracking, and departmental notices.
            </p>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-6">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Quick Demo Access
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEMO_ROLES.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleFillDemo(item.username, item.password, true)}
                  className="text-left p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400">
                      Sign in as {item.label}
                    </span>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {item.username}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 truncate">
                    {item.hint}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <span>Browser workspace · Changes persist locally in this browser</span>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-emerald-800 dark:hover:text-emerald-400 font-medium whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>
          </div>
          {resetMessage && (
            <p role="status" className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {resetMessage}
            </p>
          )}
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Account Sign In
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Enter your departmental credentials or select a demo role.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-username"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Username
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g. faculty, student, hod, admin"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 pr-10 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 dark:focus:ring-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium text-rose-700 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-800 hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Sign In to Workspace
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Demo Credentials Reference
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-600 dark:text-slate-400">
              {DEMO_ROLES.map((r) => (
                <button
                  key={r.role}
                  type="button"
                  onClick={() => handleFillDemo(r.username, r.password, false)}
                  className="text-left px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  {r.username} / {r.password}
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

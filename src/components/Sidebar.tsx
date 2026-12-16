import React from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Code2,
  LayoutDashboard,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { ActiveTab, UserAccount, UserRole } from '../types/dms';
import { ThemeMode } from '../utils/storage';

interface SidebarProps {
  account: UserAccount;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogout: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onResetDemoData: () => void;
  onOpenSourceExport: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'directory', label: 'Directory', icon: Users, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'academics', label: 'Courses & Allocations', icon: BookOpen, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'timetable', label: 'Timetable', icon: CalendarDays, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'attendance', label: 'Attendance', icon: CheckSquare, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'notices', label: 'Notices', icon: Bell, roles: ['student', 'faculty', 'hod', 'admin'] },
  { id: 'reports', label: 'Reports', icon: BarChart3, roles: ['hod', 'admin'] },
];

const ROLE_LABEL: Record<UserRole, string> = {
  student: 'Student',
  faculty: 'Faculty',
  hod: 'Head of Department',
  admin: 'Administrator',
};

export const Sidebar: React.FC<SidebarProps> = ({
  account,
  activeTab,
  onSelectTab,
  onLogout,
  theme,
  onToggleTheme,
  onResetDemoData,
  onOpenSourceExport,
  mobileOpen,
  onCloseMobile,
}) => {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(account.role));

  const sidebarBody = (
    <div className="h-full flex flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 w-64">
      <div className="p-5 space-y-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              VVITU DMS
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              CSE (AI &amp; ML) · 2026–27
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-800 dark:bg-emerald-700 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="px-2">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {account.displayName}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {ROLE_LABEL[account.role]} · {account.username}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSourceExport}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Source</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetDemoData}
            title="Restore initial demo records"
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarBody}</div>
        </div>
      )}
    </>
  );
};

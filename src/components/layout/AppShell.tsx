import React, { useState } from 'react';
import {
  Bell,
  BookCheck,
  BookCopy,
  Bus,
  Calendar,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  FileBarChart2,
  GraduationCap,
  IndianRupee,
  Languages,
  LayoutDashboard,
  Megaphone,
  Menu,
  MessageSquareWarning,
  Moon,
  Package,
  Play,
  Presentation,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { ROLE_PROFILES, SCHOOL_IMAGES } from '../../data/seedData';
import { UserRole } from '../../types/school';
import { ParentStudentPortal } from '../modules/ParentStudentPortal';
import { Modal } from '../ui/DataPrimitives';

interface NavItem {
  id: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const DEMO_STEPS = [
  {
    step: 1,
    role: 'Teacher',
    title: 'Mark Aarav Malhotra Absent → Auto WhatsApp Alert',
    instruction: 'In Class 8A roll call below, tap "Absent" on Aarav Malhotra (Roll 01) and watch the WhatsApp parent alert fire immediately.',
  },
  {
    step: 2,
    role: 'Accountant',
    title: 'Collect ₹20,000 Fee → Generate Official Receipt',
    instruction: 'Click "Collect Fee", submit ₹20,000 for Aarav Malhotra, inspect the printable receipt, and see school dues drop live.',
  },
  {
    step: 3,
    role: 'Teacher / Student',
    title: 'Assign Homework & Check Submission',
    instruction: 'Click "Assign Homework" or review HW-01 submissions, mark submitted & grade with remarks.',
  },
  {
    step: 4,
    role: 'Admin & Parent',
    title: 'Schedule PTM & Book Parent Slot',
    instruction: 'Click "Schedule New PTM" or toggle "Parent Mobile View" in the top bar to book a parent meeting slot.',
  },
  {
    step: 5,
    role: 'School Owner',
    title: 'Owner Command Center Live Pulse',
    instruction: 'Everything you just changed—attendance %, fees collected today, parent alerts, and the audit log—is updated live here.',
  },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    role,
    roleProfile,
    switchRole,
    activeTab,
    setActiveTab,
    theme,
    toggleTheme,
    language,
    toggleLanguage,
    t,
    parentMobilePreview,
    setParentMobilePreview,
    setGlobalSearchOpen,
    alertsLog,
    demoStep,
    startDemoMode,
    setDemoStep,
    jumpToDemoStep,
    settings,
  } = useSchool();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const navGroups: Array<{ title: string; items: NavItem[] }> = [
    {
      title: t.groups.command,
      items: [
        { id: 'command', labelKey: 'command', icon: LayoutDashboard, roles: ['owner', 'principal'] },
        { id: 'portal', labelKey: 'portal', icon: Smartphone, roles: ['parent', 'student'] },
      ],
    },
    {
      title: t.groups.core,
      items: [
        { id: 'attendance', labelKey: 'attendance', icon: ClipboardCheck, roles: ['owner', 'principal', 'teacher'] },
        { id: 'finance', labelKey: 'finance', icon: IndianRupee, roles: ['owner', 'principal', 'accountant'] },
        { id: 'homework', labelKey: 'homework', icon: BookCheck, roles: ['owner', 'principal', 'teacher', 'parent', 'student'] },
        { id: 'ptm', labelKey: 'ptm', icon: Calendar, roles: ['owner', 'principal', 'teacher', 'parent'] },
      ],
    },
    {
      title: t.groups.academics,
      items: [
        { id: 'students', labelKey: 'students', icon: GraduationCap, roles: ['owner', 'principal', 'teacher', 'accountant'] },
        { id: 'admissions', labelKey: 'admissions', icon: UserPlus, roles: ['owner', 'principal', 'accountant'] },
        { id: 'exams', labelKey: 'exams', icon: FileBarChart2, roles: ['owner', 'principal', 'teacher', 'parent', 'student'] },
        { id: 'timetable', labelKey: 'timetable', icon: CalendarClock, roles: ['owner', 'principal', 'teacher', 'parent', 'student'] },
      ],
    },
    {
      title: t.groups.operations,
      items: [
        { id: 'communication', labelKey: 'communication', icon: Megaphone, roles: ['owner', 'principal', 'teacher'] },
        { id: 'transport', labelKey: 'transport', icon: Bus, roles: ['owner', 'principal', 'accountant', 'parent'] },
        { id: 'library', labelKey: 'library', icon: BookCopy, roles: ['owner', 'principal', 'teacher', 'student'] },
        { id: 'inventory', labelKey: 'inventory', icon: Package, roles: ['owner', 'principal', 'accountant'] },
        { id: 'hr', labelKey: 'hr', icon: Users, roles: ['owner', 'principal'] },
        { id: 'safety', labelKey: 'safety', icon: ShieldCheck, roles: ['owner', 'principal', 'teacher'] },
        { id: 'complaints', labelKey: 'complaints', icon: MessageSquareWarning, roles: ['owner', 'principal'] },
        { id: 'events', labelKey: 'events', icon: Calendar, roles: ['owner', 'principal', 'teacher', 'parent', 'student'] },
      ],
    },
    {
      title: t.groups.governance,
      items: [
        { id: 'reports', labelKey: 'reports', icon: FileBarChart2, roles: ['owner', 'principal', 'accountant'] },
        { id: 'settings', labelKey: 'settings', icon: Settings, roles: ['owner'] },
        { id: 'pitch', labelKey: 'pitch', icon: Presentation, roles: ['owner', 'principal', 'teacher', 'accountant'] },
      ],
    },
  ];

  const activeDemo = DEMO_STEPS.find((d) => d.step === demoStep);

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <img
          src={SCHOOL_IMAGES.crest}
          alt={settings.schoolName}
          className="w-9 h-9 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
            {t.appName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {t.schoolName}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((grp) => {
          const visibleItems = grp.items.filter((it) => it.roles.includes(role));
          if (!visibleItems.length) return null;
          return (
            <div key={grp.title}>
              <p className="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {grp.title}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-left cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{t.nav[item.labelKey] || item.labelKey}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
        <p className="font-medium text-slate-700 dark:text-slate-300 truncate">{t.academicYear}</p>
        <p className="truncate mt-0.5">CBSE Affiliation · New Delhi</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full border-r border-slate-200 dark:border-slate-800 z-10">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setGlobalSearchOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 w-44 sm:w-72 md:w-80 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.searchPlaceholder}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Guided Demo Button */}
            <button
              type="button"
              onClick={startDemoMode}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3 h-3" /> {t.demoMode}
            </button>

            {/* Parent Mobile View Toggle */}
            <button
              type="button"
              onClick={() => setParentMobilePreview(!parentMobilePreview)}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 cursor-pointer ${
                parentMobilePreview
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
              title="Preview Parent Mobile App"
            >
              <Smartphone className="w-3.5 h-3.5" /> {t.parentMobilePreview}
            </button>

            {/* EN / Hindi Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              title="Switch English / Hindi"
            >
              <Languages className="w-3.5 h-3.5" /> {language === 'en' ? 'EN' : 'हिंदी'}
            </button>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-3.5 h-3.5" />
                <span className="sr-only">{alertsLog.length} alerts</span>
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span>{t.notifications} ({alertsLog.length})</span>
                    <button type="button" onClick={() => setNotifOpen(false)} className="text-slate-400 cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2 text-xs">
                    {alertsLog.slice(0, 6).map((a) => (
                      <div key={a.id} className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950">
                        <p className="font-semibold text-blue-700 dark:text-blue-400">
                          {a.channel} · {a.category}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                          {a.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* One-Click Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((v) => !v)}
                className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 text-xs font-medium text-blue-900 dark:text-blue-200 hover:bg-blue-100/80 dark:hover:bg-blue-950 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <img
                  src={roleProfile.avatar}
                  alt={roleProfile.name}
                  className="w-6 h-6 rounded-md object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="hidden sm:inline">{t.roles[role]}</span>
                <span className="sm:hidden">{role.toUpperCase()}</span>
              </button>

              {roleMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-2 z-50">
                  <p className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400">
                    {t.switchRole} (1-Click Demo)
                  </p>
                  {ROLE_PROFILES.map((rp) => (
                    <button
                      key={rp.role}
                      type="button"
                      onClick={() => {
                        switchRole(rp.role);
                        setRoleMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left text-xs cursor-pointer ${
                        role === rp.role
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <img
                        src={rp.avatar}
                        alt={rp.name}
                        className="w-7 h-7 rounded-md object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate">{t.roles[rp.role]}</p>
                        <p className="text-[11px] text-slate-500 truncate">{rp.name}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Guided 5-Step Demo Mode Banner */}
        {activeDemo && (
          <div className="bg-blue-600 text-white px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
            <div className="min-w-0">
              <p className="text-[11px] font-mono text-blue-100">
                GUIDED DEMO · STEP {activeDemo.step} OF 5 · ACTIVE ROLE: {activeDemo.role.toUpperCase()}
              </p>
              <p className="text-sm font-bold">{activeDemo.title}</p>
              <p className="text-xs text-blue-100 mt-0.5">{activeDemo.instruction}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {activeDemo.step > 1 && (
                <button
                  type="button"
                  onClick={() => jumpToDemoStep(activeDemo.step - 1)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 cursor-pointer"
                >
                  Back
                </button>
              )}
              {activeDemo.step < 5 ? (
                <button
                  type="button"
                  onClick={() => jumpToDemoStep(activeDemo.step + 1)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white text-blue-700 hover:bg-blue-50 flex items-center gap-1 cursor-pointer"
                >
                  Next Step <ChevronRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDemoStep(null)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 cursor-pointer"
                >
                  Finish Demo
                </button>
              )}
              <button
                type="button"
                onClick={() => setDemoStep(null)}
                className="p-1.5 rounded-lg hover:bg-blue-700 cursor-pointer"
                aria-label="Exit demo mode"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Parent Mobile App Preview Modal */}
      <Modal
        open={parentMobilePreview}
        title="Parent Mobile App Live Preview"
        subtitle="Real-time view synced with Teacher, Accountant & Admin actions"
        onClose={() => setParentMobilePreview(false)}
        maxWidth="max-w-md"
      >
        <ParentStudentPortal compactMobile />
      </Modal>
    </div>
  );
};

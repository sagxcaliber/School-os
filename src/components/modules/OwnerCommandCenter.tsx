import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  IndianRupee,
  MessageSquare,
  TrendingUp,
  UserCheck,
  UserX,
  Wallet,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { DualBarChart, DonutGauge, TrendLineChart } from '../charts/Charts';
import { formatINR, StatusLabel } from '../ui/DataPrimitives';

export const OwnerCommandCenter: React.FC = () => {
  const {
    t,
    liveMetrics,
    feePayments,
    expenses,
    events,
    auditLogs,
    alertsLog,
    setActiveTab,
    sendFeeReminder,
    students,
    workingDates,
    attendanceRecords,
    role,
  } = useSchool();

  const monthlyFinancials = useMemo(() => {
    const months = [
      { key: '2026-09', label: 'Sep 2026' },
      { key: '2026-10', label: 'Oct 2026' },
      { key: '2026-11', label: 'Nov 2026' },
    ];
    return months.map((m) => {
      const income = feePayments
        .filter((p) => p.date.startsWith(m.key))
        .reduce((s, p) => s + p.amount, 0);
      const exp = expenses
        .filter((e) => e.date.startsWith(m.key))
        .reduce((s, e) => s + e.amount, 0);
      return { label: m.label, primary: income, secondary: exp };
    });
  }, [expenses, feePayments]);

  const weeklyAttendanceTrend = useMemo(() => {
    const sampleDates = workingDates.slice(-6);
    return sampleDates.map((d) => {
      const dayRecs = attendanceRecords.filter((r) => r.date === d);
      const ok = dayRecs.filter((r) => r.status === 'present' || r.status === 'late').length;
      const pct = dayRecs.length ? Math.round((ok / dayRecs.length) * 100) : 92;
      return { label: d.slice(5), value: pct };
    });
  }, [attendanceRecords, workingDates]);

  const overdueStudentIds = useMemo(
    () => students.filter((s) => s.feeStatus === 'overdue').map((s) => s.id),
    [students]
  );

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            {role === 'principal' ? 'Principal Academic & Campus Overview' : t.dashboard.title}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {t.dashboard.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => sendFeeReminder(overdueStudentIds)}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Send Reminders ({overdueStudentIds.length} Overdue)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('finance')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.common.collectFee}
          </button>
        </div>
      </div>

      {/* 4 Key Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className="text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.attendanceToday}</span>
            <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {liveMetrics.todayAttendancePct}%
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
            {liveMetrics.presentTodayCount} Present · {liveMetrics.absentTodayCount} Absent · {liveMetrics.lateTodayCount} Late
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('finance')}
          className="text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.feesCollectedToday}</span>
            <IndianRupee className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {formatINR(liveMetrics.feesCollectedToday)}
          </p>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-2 font-medium">
            Total Collected: {formatINR(liveMetrics.totalFeesCollected)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('finance')}
          className="text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.pendingDues}</span>
            <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {formatINR(liveMetrics.totalPendingDues)}
          </p>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-2 font-medium">
            {overdueStudentIds.length} critical overdue accounts
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('timetable')}
          className="text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t.dashboard.absentTeachers}</span>
            <UserX className="w-4 h-4 text-red-600 dark:text-red-400" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-2">
            {liveMetrics.absentTeachers.length} / 25
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 truncate">
            {liveMetrics.absentTeachers.map((t) => t.name.replace(/^(Mr\.|Mrs\.|Ms\.|Dr\.)\s*/, '')).join(', ') || 'All teachers present'}
          </p>
        </button>
      </div>

      {/* Main Analytics Split: Income vs Expense + Collection Gauge & Attendance Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.dashboard.incomeVsExpense}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quarterly fee inflows vs payroll, utilities, and campus overheads
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('finance')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              Full Ledger <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <DualBarChart
            data={monthlyFinancials}
            primaryLabel="Fee Income"
            secondaryLabel="Expenses"
            formatValue={(v) => `₹${(v / 100000).toFixed(1)}L`}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              {t.dashboard.collectionGauge}
            </h2>
            <DonutGauge
              percentage={liveMetrics.collectionRatePct}
              label={`${formatINR(liveMetrics.totalFeesCollected)} Collected`}
              sublabel={`Out of ${formatINR(liveMetrics.totalAnnualFeeTarget)} annual target across ${liveMetrics.totalStudents} enrolled students.`}
            />
          </div>

          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Recent Daily Attendance Trend
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Last 6 school days</span>
            </div>
            <TrendLineChart points={weeklyAttendanceTrend} />
          </div>
        </div>
      </div>

      {/* Smart Alerts + Upcoming Events + Live Audit & SMS Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Smart Alerts & Insights */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.smartInsights}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {liveMetrics.smartInsights.length} active
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {liveMetrics.smartInsights.map((ins) => (
              <div key={ins.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        ins.severity === 'critical'
                          ? 'text-red-600 dark:text-red-400'
                          : ins.severity === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`}
                    />
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {ins.title}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {ins.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab(ins.targetTab)}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Review
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events & PTMs */}
        <div className="lg:col-span-3 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.upcomingEvents}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Calendar
            </button>
          </div>
          <div className="space-y-3">
            {events.slice(0, 4).map((ev) => (
              <div key={ev.id} className="pb-3 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{ev.date}</span>
                  <span>{ev.category}</span>
                </div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {ev.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {ev.audience}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Live Audit Trail + Dispatched WhatsApp/SMS Alerts */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.dashboard.recentAudit}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="space-y-3">
            {auditLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    {log.action}{' '}
                    <span className="text-slate-500 dark:text-slate-400 font-normal">
                      · {log.module}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {log.details}
                  </p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {log.timestamp.split(' ')[1] || log.timestamp}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {alertsLog.length} Parent SMS/WhatsApp alerts dispatched
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('communication')}
              className="text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
            >
              Logs
            </button>
          </div>
        </div>
      </div>

      {/* Quick Owner Shortcuts */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Every action taken by Teachers, Accountants, or Parents reflects here in real time.</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            360° Student Directory
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ptm')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" /> PTM Scheduler
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('pitch')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 cursor-pointer"
          >
            Client Pitch & Tech Spec
          </button>
        </div>
      </div>
    </div>
  );
};

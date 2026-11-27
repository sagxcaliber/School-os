import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  Download,
  MessageSquare,
  Printer,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { TODAY_ISO } from '../../data/seedData';
import { AttendanceStatus } from '../../types/school';
import { AttendanceHeatmap } from '../charts/Charts';
import { exportToCsv, PaginationBar, StatusLabel } from '../ui/DataPrimitives';

const CLASS_OPTIONS = Array.from({ length: 10 }, (_, i) => [`${i + 1}A`, `${i + 1}B`]).flat();

export const AttendanceModule: React.FC = () => {
  const {
    students,
    staff,
    attendanceRecords,
    workingDates,
    alertsLog,
    markStudentAttendance,
    markClassAllPresent,
    updateStaffAttendance,
    openStudentProfile,
    settings,
  } = useSchool();

  const [subTab, setSubTab] = useState<'daily' | 'staff' | 'monthly' | 'heatmap'>('daily');
  const [selectedClass, setSelectedClass] = useState<string>('8A');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lowOnly, setLowOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);

  const classStudents = useMemo(
    () => students.filter((s) => s.className === selectedClass),
    [selectedClass, students]
  );

  const todayMap = useMemo(() => {
    const map = new Map<string, AttendanceStatus>();
    for (const r of attendanceRecords) {
      if (r.date === selectedDate) {
        map.set(r.studentId, r.status);
      }
    }
    return map;
  }, [attendanceRecords, selectedDate]);

  const classStats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let leave = 0;
    for (const s of classStudents) {
      const st = todayMap.get(s.id) || 'present';
      if (st === 'present') present++;
      else if (st === 'absent') absent++;
      else if (st === 'late') late++;
      else leave++;
    }
    return { present, absent, late, leave };
  }, [classStudents, todayMap]);

  // Monthly & 3-month cumulative attendance report per student
  const studentMonthlyStats = useMemo(() => {
    const agg = new Map<string, { present: number; absent: number; late: number; total: number }>();
    for (const r of attendanceRecords) {
      const cur = agg.get(r.studentId) || { present: 0, absent: 0, late: 0, total: 0 };
      cur.total += 1;
      if (r.status === 'present') cur.present += 1;
      else if (r.status === 'late') cur.late += 1;
      else if (r.status === 'absent') cur.absent += 1;
      agg.set(r.studentId, cur);
    }

    return students
      .map((stu) => {
        const s = agg.get(stu.id) || { present: 0, absent: 0, late: 0, total: 1 };
        const pct = Number((((s.present + s.late) / s.total) * 100).toFixed(1));
        return { student: stu, ...s, pct };
      })
      .filter((row) => {
        if (lowOnly && row.pct >= settings.lowAttendanceThreshold) return false;
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          row.student.name.toLowerCase().includes(q) ||
          row.student.className.toLowerCase() === q ||
          row.student.admissionNo.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.pct - b.pct);
  }, [attendanceRecords, lowOnly, searchQuery, settings.lowAttendanceThreshold, students]);

  // Heatmap days (last 42 working days)
  const heatmapDays = useMemo(() => {
    return workingDates.slice(-42).map((d) => {
      const recs = attendanceRecords.filter((r) => r.date === d);
      const ok = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
      const pct = recs.length ? Math.round((ok / recs.length) * 100) : 92;
      return { date: d, pct };
    });
  }, [attendanceRecords, workingDates]);

  const recentAbsentAlerts = useMemo(
    () => alertsLog.filter((a) => a.category === 'Absence').slice(0, 5),
    [alertsLog]
  );

  const pageSize = 15;
  const pagedMonthly = studentMonthlyStats.slice((page - 1) * pageSize, page * pageSize);

  const handleExportMonthly = () => {
    exportToCsv(
      'attendance-report-sep-nov-2026.csv',
      studentMonthlyStats.map((r) => ({
        AdmissionNo: r.student.admissionNo,
        StudentName: r.student.name,
        Class: r.student.className,
        PresentDays: r.present,
        LateDays: r.late,
        AbsentDays: r.absent,
        TotalWorkingDays: r.total,
        AttendancePct: `${r.pct}%`,
        Flag: r.pct < settings.lowAttendanceThreshold ? 'LOW (<75%)' : 'OK',
      }))
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Sub-navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Attendance & Auto-Alert Console
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            One-tap student roll call, instant parent WhatsApp/SMS absent alerts, staff logs, and &lt;{settings.lowAttendanceThreshold}% risk flags
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {[
              { id: 'daily', label: 'Daily Class Roll' },
              { id: 'staff', label: 'Staff Attendance' },
              { id: 'monthly', label: 'Monthly & <75% Flags' },
              { id: 'heatmap', label: 'Calendar Heatmap' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id as typeof subTab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleExportMonthly}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* DAILY STUDENT ROLL CALL */}
      {subTab === 'daily' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Class & Section
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    {CLASS_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{classStats.present}P</span> ·{' '}
                  <span className="text-red-700 dark:text-red-400 font-semibold">{classStats.absent}A</span> ·{' '}
                  <span className="text-amber-700 dark:text-amber-400 font-semibold">{classStats.late}L</span>
                </div>
                <button
                  type="button"
                  onClick={() => markClassAllPresent(selectedClass, selectedDate)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark All Present
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 px-2 font-medium">Roll</th>
                    <th className="py-2.5 px-2 font-medium">Student Name</th>
                    <th className="py-2.5 px-2 font-medium hidden sm:table-cell">Parent Contact</th>
                    <th className="py-2.5 px-2 font-medium text-right">One-Tap Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {classStudents.map((stu) => {
                    const current = todayMap.get(stu.id) || 'present';
                    return (
                      <tr key={stu.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="py-2.5 px-2 font-mono tabular-nums text-xs text-slate-500">
                          {String(stu.rollNo).padStart(2, '0')}
                        </td>
                        <td className="py-2.5 px-2">
                          <button
                            type="button"
                            onClick={() => openStudentProfile(stu.id)}
                            className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 text-left cursor-pointer"
                          >
                            {stu.name}
                          </button>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 sm:hidden">
                            {stu.parentName} · {stu.parentPhone}
                          </p>
                        </td>
                        <td className="py-2.5 px-2 hidden sm:table-cell text-xs text-slate-500 dark:text-slate-400">
                          <span>{stu.parentName}</span>
                          <span className="mx-1.5">·</span>
                          <span className="font-mono">{stu.parentPhone}</span>
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center justify-end gap-1">
                            {(
                              [
                                { st: 'present', label: 'Present', active: 'bg-emerald-600 text-white border-emerald-600' },
                                { st: 'absent', label: 'Absent', active: 'bg-red-600 text-white border-red-600' },
                                { st: 'late', label: 'Late', active: 'bg-amber-500 text-white border-amber-500' },
                                { st: 'leave', label: 'Leave', active: 'bg-slate-700 text-white border-slate-700' },
                              ] as const
                            ).map((btn) => (
                              <button
                                key={btn.st}
                                type="button"
                                onClick={() => markStudentAttendance(stu.id, btn.st, selectedDate)}
                                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                                  current === btn.st
                                    ? btn.active
                                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                {btn.label}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Auto-Alert WhatsApp / SMS Feed */}
          <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Live Parent Absence Alerts
              </h2>
              <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                Auto-Trigger ON
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Marking any student <strong className="text-slate-700 dark:text-slate-200">Absent</strong> immediately dispatches a simulated WhatsApp & SMS notification to their parent.
            </p>
            <div className="space-y-3 flex-1 overflow-y-auto">
              {recentAbsentAlerts.map((msg) => (
                <div
                  key={msg.id}
                  className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {msg.channel} · {msg.status}
                    </span>
                    <span className="font-mono">{msg.timestamp}</span>
                  </div>
                  <p className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-1">
                    To: {msg.recipientName} ({msg.recipientContact})
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {msg.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STAFF ATTENDANCE */}
      {subTab === 'staff' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Teacher & Staff Check-In / Check-Out Register ({TODAY_ISO})
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {staff.filter((s) => s.statusToday === 'present').length} / {staff.length} On Campus
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Emp ID</th>
                  <th className="py-2.5 px-2 font-medium">Name & Role</th>
                  <th className="py-2.5 px-2 font-medium">Check-In</th>
                  <th className="py-2.5 px-2 font-medium">Check-Out</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                  <th className="py-2.5 px-2 font-medium text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {staff.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-2 font-mono text-slate-500">{m.empCode}</td>
                    <td className="py-2.5 px-2">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{m.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {m.roleTitle} {m.classTeacherOf ? `· Class ${m.classTeacherOf}` : ''}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {m.checkInTime || '—'}
                    </td>
                    <td className="py-2.5 px-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {m.checkOutTime || 'On Duty'}
                    </td>
                    <td className="py-2.5 px-2">
                      <StatusLabel
                        tone={m.statusToday === 'present' ? 'success' : m.statusToday === 'leave' ? 'warning' : 'danger'}
                        text={m.statusToday === 'present' ? 'Present' : m.statusToday === 'leave' ? 'On Leave' : 'Absent'}
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <div className="inline-flex gap-1">
                        {(['present', 'leave', 'absent'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateStaffAttendance(m.id, st)}
                            className={`px-2 py-1 rounded border capitalize cursor-pointer ${
                              m.statusToday === st
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MONTHLY REPORT & <75% LOW ATTENDANCE FLAGS */}
      {subTab === 'monthly' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter student or class (e.g. 8A)…"
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 w-64"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setLowOnly((v) => !v);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border flex items-center gap-1.5 cursor-pointer ${
                  lowOnly
                    ? 'bg-red-600 text-white border-red-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Only &lt;{settings.lowAttendanceThreshold}% Flagged
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Summary
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Admission No</th>
                  <th className="py-2.5 px-2 font-medium">Student</th>
                  <th className="py-2.5 px-2 font-medium">Class</th>
                  <th className="py-2.5 px-2 font-medium text-right">Present</th>
                  <th className="py-2.5 px-2 font-medium text-right">Absent</th>
                  <th className="py-2.5 px-2 font-medium text-right">3-Mo %</th>
                  <th className="py-2.5 px-2 font-medium text-right">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {pagedMonthly.map((row) => {
                  const isLow = row.pct < settings.lowAttendanceThreshold;
                  return (
                    <tr key={row.student.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-2 font-mono text-slate-500">{row.student.admissionNo}</td>
                      <td className="py-2.5 px-2">
                        <button
                          type="button"
                          onClick={() => openStudentProfile(row.student.id)}
                          className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 cursor-pointer"
                        >
                          {row.student.name}
                        </button>
                      </td>
                      <td className="py-2.5 px-2 font-mono">{row.student.className}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{row.present + row.late}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">{row.absent}</td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums font-semibold">
                        {row.pct}%
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        <StatusLabel
                          tone={isLow ? 'danger' : 'success'}
                          text={isLow ? `Low (<${settings.lowAttendanceThreshold}%)` : 'Eligible'}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={page}
            totalItems={studentMonthlyStats.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* CALENDAR HEATMAP */}
      {subTab === 'heatmap' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Campus Daily Attendance Intensity (Sep – Nov 2026)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Hover any working day tile to inspect exact school-wide attendance percentage across 300 students.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <Users className="w-4 h-4" />
              <span className="font-mono">{workingDates.length} working days tracked</span>
            </div>
          </div>
          <AttendanceHeatmap days={heatmapDays} />
        </div>
      )}
    </div>
  );
};

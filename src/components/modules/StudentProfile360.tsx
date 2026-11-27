import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bus,
  FileCheck2,
  HeartPulse,
  IndianRupee,
  Mail,
  Phone,
  Printer,
  Search,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { SCHOOL_IMAGES } from '../../data/seedData';
import { formatINR, Modal, PaginationBar, StatusLabel } from '../ui/DataPrimitives';

export const StudentProfile360: React.FC = () => {
  const {
    students,
    selectedStudentId,
    openStudentProfile,
    attendanceRecords,
    feePayments,
    examMarks,
    homeworks,
    homeworkSubmissions,
    behaviourLogs,
    healthVisits,
    transportRoutes,
    sendFeeReminder,
    settings,
  } = useSchool();

  const [query, setQuery] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [idCardOpen, setIdCardOpen] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      if (classFilter !== 'All' && s.className !== classFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        s.name.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q) ||
        s.className.toLowerCase() === q
      );
    });
  }, [classFilter, query, students]);

  const pageSize = 10;
  const paged = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  const student = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || students[0],
    [selectedStudentId, students]
  );

  const stuAttendance = useMemo(() => {
    const recs = attendanceRecords.filter((r) => r.studentId === student.id);
    const present = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
    const absent = recs.filter((r) => r.status === 'absent').length;
    const pct = recs.length ? Number(((present / recs.length) * 100).toFixed(1)) : 100;
    return { present, absent, total: recs.length, pct };
  }, [attendanceRecords, student.id]);

  const stuPayments = useMemo(
    () => feePayments.filter((p) => p.studentId === student.id),
    [feePayments, student.id]
  );

  const stuMarks = useMemo(
    () => examMarks.filter((m) => m.studentId === student.id),
    [examMarks, student.id]
  );

  const stuHomeworks = useMemo(() => {
    return homeworks
      .filter((h) => h.className === student.className)
      .map((h) => ({
        hw: h,
        sub: homeworkSubmissions.find((s) => s.homeworkId === h.id && s.studentId === student.id),
      }));
  }, [homeworkSubmissions, homeworks, student.className, student.id]);

  const stuBehaviour = useMemo(
    () => behaviourLogs.filter((b) => b.studentId === student.id),
    [behaviourLogs, student.id]
  );

  const stuHealth = useMemo(
    () => healthVisits.filter((h) => h.studentId === student.id),
    [healthVisits, student.id]
  );

  const route = transportRoutes.find((r) => r.id === student.transportRouteId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Student Profiles (360° Complete Dossier)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Search across {students.length} students · Attendance, fees, marks, homework, behaviour, health & documents on one screen
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIdCardOpen(true)}
          className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Student ID Card
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Directory */}
        <div className="xl:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Name, ID, parent…"
                className="w-full pl-8 pr-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="All">All Classes</option>
              {Array.from({ length: 10 }, (_, i) => [`${i + 1}A`, `${i + 1}B`])
                .flat()
                .map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
            </select>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {paged.map((s) => {
              const active = s.id === student.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openStudentProfile(s.id)}
                  className={`w-full text-left py-2.5 px-2.5 rounded-lg transition-colors flex items-center justify-between cursor-pointer ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Class {s.className} · Roll {s.rollNo} · {s.parentName}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0 ml-2">
                    {s.admissionNo}
                  </span>
                </button>
              );
            })}
          </div>

          <PaginationBar
            page={page}
            totalItems={filteredStudents.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>

        {/* Right 360 View */}
        <div className="xl:col-span-8 space-y-4">
          {/* Student Banner */}
          <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono text-blue-600 dark:text-blue-400">
                {student.admissionNo} · Class {student.className} · Roll #{student.rollNo} · {student.house} House
              </p>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                {student.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-600 dark:text-slate-400">
                <span>DOB: <strong className="font-mono">{student.dob}</strong></span>
                <span>Blood Group: <strong className="font-mono">{student.bloodGroup}</strong></span>
                <span>Gender: <strong>{student.gender}</strong></span>
                {student.scholarshipPct > 0 && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    {student.scholarshipPct}% Merit Scholarship
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 text-xs">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                {student.parentName} ({student.parentRelation})
              </p>
              <p className="font-mono text-slate-500 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> {student.parentPhone}
              </p>
              <p className="text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {student.parentEmail}
              </p>
            </div>
          </div>

          {/* 4-Metric Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Attendance
              </p>
              <p className="text-xl font-bold font-mono tabular-nums mt-1">{stuAttendance.pct}%</p>
              <p className="text-[11px] text-slate-500 font-mono">
                {stuAttendance.present}/{stuAttendance.total} days
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-blue-600" /> Pending Fee
              </p>
              <p className="text-xl font-bold font-mono tabular-nums mt-1">
                {formatINR(student.feeDueTotal)}
              </p>
              <p className="text-[11px] text-slate-500">
                Paid: {formatINR(student.feePaidTotal)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Term 1 Avg
              </p>
              <p className="text-xl font-bold font-mono tabular-nums mt-1">
                {stuMarks.length
                  ? `${Math.round(
                      stuMarks.reduce((a, b) => a + b.obtainedMarks, 0) / stuMarks.length
                    )}%`
                  : 'N/A'}
              </p>
              <p className="text-[11px] text-slate-500">{stuMarks.length} subjects graded</p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Bus className="w-3.5 h-3.5 text-amber-600" /> Transport
              </p>
              <p className="text-sm font-bold mt-1.5 truncate">
                {route ? `${route.routeCode} · ${route.busNo}` : 'Self / Private'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {route ? route.routeName : student.address}
              </p>
            </div>
          </div>

          {/* Detailed Sections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fees & Payments */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Fee Receipts & Balance</h3>
                {student.feeDueTotal > 0 && (
                  <button
                    type="button"
                    onClick={() => sendFeeReminder([student.id])}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Send Reminder
                  </button>
                )}
              </div>
              {stuPayments.length ? (
                <div className="space-y-2 text-xs">
                  {stuPayments.map((p) => (
                    <div key={p.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <div>
                        <p className="font-mono font-medium">{p.receiptNo}</p>
                        <p className="text-[11px] text-slate-500">{p.term} · {p.mode} · {p.date}</p>
                      </div>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                        {formatINR(p.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No payments logged yet.</p>
              )}
            </div>

            {/* Homework Status */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-semibold">Homework & Assignments</h3>
              {stuHomeworks.length ? (
                <div className="space-y-2 text-xs">
                  {stuHomeworks.map(({ hw, sub }) => (
                    <div key={hw.id} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <div className="min-w-0 pr-2">
                        <p className="font-medium truncate">{hw.title}</p>
                        <p className="text-[11px] text-slate-500">{hw.subject} · Due {hw.dueDate}</p>
                      </div>
                      <StatusLabel
                        tone={
                          sub?.status === 'checked'
                            ? 'success'
                            : sub?.status === 'submitted'
                            ? 'neutral'
                            : sub?.status === 'late'
                            ? 'warning'
                            : 'danger'
                        }
                        text={sub?.status || 'missing'}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No recent homework logged for Class {student.className}.</p>
              )}
            </div>

            {/* Behaviour & Health */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-red-600" /> Health & Behaviour
              </h3>
              <div className="text-xs space-y-1.5">
                <p><span className="text-slate-500">Allergies:</span> <strong>{student.allergies}</strong></p>
                <p><span className="text-slate-500">Medical Note:</span> {student.medicalNotes}</p>
              </div>
              {stuHealth.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-medium text-slate-700 dark:text-slate-300">Infirmary Visits:</p>
                  {stuHealth.map((h) => (
                    <p key={h.id} className="text-[11px] text-slate-500 mt-1">
                      {h.date}: {h.complaint} — {h.actionTaken}
                    </p>
                  ))}
                </div>
              )}
              {stuBehaviour.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <p className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" /> Behaviour Notes:
                  </p>
                  {stuBehaviour.map((b) => (
                    <p key={b.id} className="text-[11px] text-slate-500 mt-1">
                      [{b.type}] {b.summary}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Verified Documents */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-sm font-semibold flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-blue-600" /> Admission Documents & Marks
              </h3>
              <div className="space-y-1.5 text-xs">
                {student.documents.map((doc) => (
                  <div key={doc.name} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
                    <span>{doc.name}</span>
                    <StatusLabel
                      tone={doc.verified ? 'success' : 'warning'}
                      text={doc.verified ? 'Verified' : 'Pending'}
                    />
                  </div>
                ))}
              </div>
              {stuMarks.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono">
                  {stuMarks.map((m) => (
                    <div key={m.id} className="flex justify-between">
                      <span className="font-sans text-slate-500">{m.subject}</span>
                      <span className="font-semibold">{m.obtainedMarks}/100</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Printable Student ID Card Modal */}
      <Modal
        open={idCardOpen}
        title="Official Student Identity Card"
        onClose={() => setIdCardOpen(false)}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="p-5 rounded-xl border-2 border-slate-800 dark:border-slate-600 bg-white text-slate-900 space-y-3">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <img
                src={SCHOOL_IMAGES.crest}
                alt="School Crest"
                className="w-11 h-11 rounded object-cover"
                referrerPolicy="no-referrer"
              />
              <div>
                <p className="text-sm font-bold text-slate-900">{settings.schoolName}</p>
                <p className="text-[10px] text-slate-500">SESSION {settings.academicYear}</p>
              </div>
            </div>
            <div className="text-xs space-y-1">
              <p className="text-base font-bold">{student.name}</p>
              <p className="font-mono text-blue-700 font-semibold">{student.admissionNo}</p>
              <p>Class: <strong>{student.className}</strong> · Blood Group: <strong>{student.bloodGroup}</strong></p>
              <p>Parent: {student.parentName} ({student.parentPhone})</p>
              <p className="text-[11px] text-slate-500">Address: {student.address}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print ID Card
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

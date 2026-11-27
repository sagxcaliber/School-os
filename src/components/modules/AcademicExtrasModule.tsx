import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CalendarClock,
  Plus,
  Printer,
  UserPlus,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { SCHOOL_IMAGES } from '../../data/seedData';
import { AdmissionLead } from '../../types/school';
import { SingleBarChart } from '../charts/Charts';
import { Modal, StatusLabel } from '../ui/DataPrimitives';

function calcGrade(pct: number): string {
  if (pct >= 91) return 'A1';
  if (pct >= 81) return 'A2';
  if (pct >= 71) return 'B1';
  if (pct >= 61) return 'B2';
  if (pct >= 51) return 'C1';
  if (pct >= 41) return 'C2';
  if (pct >= 33) return 'D';
  return 'E (Needs Support)';
}

export const AcademicExtrasModule: React.FC<{
  initialSection?: 'admissions' | 'exams' | 'promotion' | 'timetable';
}> = ({ initialSection = 'admissions' }) => {
  const {
    admissions,
    addAdmissionLead,
    advanceAdmissionStage,
    examSchedules,
    examMarks,
    saveExamMark,
    students,
    attendanceRecords,
    promotionOverrides,
    promotedFromMap,
    setPromotionOverride,
    executeClassPromotion,
    timetable,
    staff,
    assignSubstituteTeacher,
    settings,
  } = useSchool();

  const [section, setSection] = useState<'admissions' | 'exams' | 'promotion' | 'timetable'>(initialSection);

  // Sync section if sidebar tab switches between admissions / exams / timetable
  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // Admissions state
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadStudent, setLeadStudent] = useState('');
  const [leadClass, setLeadClass] = useState('Class 6');
  const [leadParent, setLeadParent] = useState('');
  const [leadPhone, setLeadPhone] = useState('+91 98110 ');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSource, setLeadSource] = useState<AdmissionLead['source']>('Walk-in');

  // Exams state
  const [reportStudentId, setReportStudentId] = useState('STU-8A-01');
  const [reportCardOpen, setReportCardOpen] = useState(false);
  const [editSubject, setEditSubject] = useState('Mathematics');
  const [editScore, setEditScore] = useState('92');

  // Timetable state
  const [ttClass, setTtClass] = useState('8A');

  // Year-End Promotion state
  const [promoClass, setPromoClass] = useState('8A');

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadStudent.trim() || !leadParent.trim()) return;
    addAdmissionLead({
      studentName: leadStudent.trim(),
      applyingClass: leadClass,
      parentName: leadParent.trim(),
      phone: leadPhone.trim(),
      email: leadEmail.trim() || 'parent@example.com',
      source: leadSource,
      stage: 'New Enquiry',
      followUpDate: '2026-11-23',
      notes: 'Enquiry logged via Front Desk CRM.',
    });
    setLeadStudent('');
    setLeadParent('');
    setLeadOpen(false);
  };

  // Toppers & Subject Analytics
  const toppers = useMemo(() => {
    const grouped = new Map<string, number[]>();
    for (const m of examMarks) {
      const list = grouped.get(m.studentId) || [];
      list.push(m.obtainedMarks);
      grouped.set(m.studentId, list);
    }
    return Array.from(grouped.entries())
      .map(([stuId, scores]) => {
        const stu = students.find((s) => s.id === stuId);
        const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
        return { student: stu, avg };
      })
      .filter((x) => !!x.student)
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 6);
  }, [examMarks, students]);

  const subjectAnalytics = useMemo(() => {
    const subjects = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi'];
    return subjects.map((sub) => {
      const list = examMarks.filter((m) => m.subject === sub);
      const avg = list.length ? Math.round(list.reduce((a, b) => a + b.obtainedMarks, 0) / list.length) : 0;
      return { label: sub.slice(0, 6), value: avg };
    });
  }, [examMarks]);

  const reportStudent = students.find((s) => s.id === reportStudentId) || students[0];
  const reportMarks = examMarks.filter((m) => m.studentId === reportStudent.id);
  const reportTotal = reportMarks.reduce((a, b) => a + b.obtainedMarks, 0);
  const reportPct = reportMarks.length ? Number((reportTotal / reportMarks.length).toFixed(1)) : 0;

  // Timetable clash & absent teacher detection
  const absentStaffIds = new Set(staff.filter((s) => s.statusToday !== 'present').map((s) => s.id));
  const uncoveredSlots = timetable.filter(
    (slot) => absentStaffIds.has(slot.teacherId) && !slot.substituteTeacherId
  );
  const availableSubstitutes = staff.filter(
    (s) => s.statusToday === 'present' && s.subjects.length > 0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {section === 'admissions'
              ? 'Admissions & Enquiry CRM'
              : section === 'exams'
              ? 'Exams, Marks Entry & Printable Report Cards'
              : section === 'promotion'
              ? 'Year-End Result Evaluation & Class Promotion (Pass / Fail)'
              : 'Timetable Manager & Substitute Allocation'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {section === 'admissions'
              ? 'Lead pipeline, follow-up reminders, assessment stage, and instant Admission ID generation'
              : section === 'exams'
              ? 'Term schedules, CBSE grade calculation, subject analytics, toppers, and printable report cards'
              : section === 'promotion'
              ? 'Evaluate ≥33% subject passing marks & ≥75% attendance, handle Compartment/Detained overrides, and promote to next class'
              : 'Class schedules, automatic teacher clash detection, and 1-click substitute assignment'}
          </p>
        </div>

        <div className="inline-flex flex-wrap p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit">
          {[
            { id: 'admissions', label: 'Admissions CRM' },
            { id: 'exams', label: 'Exams & Report Cards' },
            { id: 'promotion', label: 'Year-End Promotion (Pass/Fail)' },
            { id: 'timetable', label: 'Timetable & Substitutes' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as typeof section)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                section === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ADMISSIONS CRM */}
      {section === 'admissions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-4 text-xs text-slate-600 dark:text-slate-400">
              <span>Total Active Leads: <strong className="font-mono text-slate-900 dark:text-slate-100">{admissions.length}</strong></span>
              <span>Enrolled: <strong className="font-mono text-emerald-700 dark:text-emerald-400">{admissions.filter((a) => a.stage === 'Enrolled').length}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => setLeadOpen(true)}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" /> New Enquiry
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto p-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-2 font-medium">Enquiry ID</th>
                  <th className="py-2.5 px-2 font-medium">Applicant & Class</th>
                  <th className="py-2.5 px-2 font-medium">Parent Contact</th>
                  <th className="py-2.5 px-2 font-medium">Follow-up</th>
                  <th className="py-2.5 px-2 font-medium">Pipeline Stage</th>
                  <th className="py-2.5 px-2 font-medium text-right">Move Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {admissions.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-2 font-mono text-slate-500">{lead.enquiryNo}</td>
                    <td className="py-3 px-2">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{lead.studentName}</p>
                      <p className="text-[11px] text-slate-500">{lead.applyingClass} · Source: {lead.source}</p>
                    </td>
                    <td className="py-3 px-2">
                      <p>{lead.parentName}</p>
                      <p className="font-mono text-[11px] text-slate-500">{lead.phone}</p>
                    </td>
                    <td className="py-3 px-2 font-mono">{lead.followUpDate}</td>
                    <td className="py-3 px-2">
                      <StatusLabel
                        tone={
                          lead.stage === 'Enrolled'
                            ? 'success'
                            : lead.stage === 'Fee Offered'
                            ? 'warning'
                            : 'neutral'
                        }
                        text={lead.stage}
                      />
                    </td>
                    <td className="py-3 px-2 text-right">
                      <select
                        value={lead.stage}
                        onChange={(e) => advanceAdmissionStage(lead.id, e.target.value as AdmissionLead['stage'])}
                        className="px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        <option value="New Enquiry">New Enquiry</option>
                        <option value="Campus Tour">Campus Tour</option>
                        <option value="Assessment">Assessment</option>
                        <option value="Fee Offered">Fee Offered</option>
                        <option value="Enrolled">Enroll & Generate ID</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* EXAMS & REPORT CARDS */}
      {section === 'exams' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {examSchedules.map((ex) => (
              <div key={ex.id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-500">{ex.term}</span>
                  <StatusLabel
                    tone={ex.status === 'Completed' ? 'success' : 'warning'}
                    text={ex.status}
                  />
                </div>
                <p className="text-sm font-semibold mt-1.5">{ex.examName}</p>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  {ex.startDate} → {ex.endDate} · {ex.classRange}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Marks Entry & Report Card Generator */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Marks Entry & Report Card</h2>
                  <p className="text-xs text-slate-500">Term 1 Half-Yearly Examination · Auto CBSE Grading</p>
                </div>
                <button
                  type="button"
                  onClick={() => setReportCardOpen(true)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Report Card
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <select
                  value={reportStudentId}
                  onChange={(e) => setReportStudentId(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {students
                    .filter((s) => ['8A', '8B', '9A', '10A'].includes(s.className))
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.className})
                      </option>
                    ))}
                </select>
                <select
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {['English', 'Mathematics', 'Science', 'Social Science', 'Hindi'].map((sub) => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                    className="w-24 px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      saveExamMark(
                        'Term 1 Half-Yearly Examination',
                        reportStudent.id,
                        editSubject,
                        Math.min(100, Math.max(0, Number(editScore) || 0))
                      )
                    }
                    className="flex-1 px-3 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                  >
                    Update Mark
                  </button>
                </div>
              </div>

              <table className="w-full text-left border-collapse text-xs mt-2">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <th className="py-2 font-medium">Subject</th>
                    <th className="py-2 font-medium text-right">Max</th>
                    <th className="py-2 font-medium text-right">Obtained</th>
                    <th className="py-2 font-medium text-right">CBSE Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {reportMarks.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2 font-sans font-medium">{m.subject}</td>
                      <td className="py-2 text-right text-slate-500">{m.maxMarks}</td>
                      <td className="py-2 text-right font-semibold">{m.obtainedMarks}</td>
                      <td className="py-2 text-right text-blue-700 dark:text-blue-400 font-semibold">
                        {calcGrade(m.obtainedMarks)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subject Analytics & Topper List */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold mb-3">Subject-Wise Average %</h3>
                <SingleBarChart data={subjectAnalytics} height={150} />
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3">
                  <Award className="w-4 h-4 text-amber-500" /> Term 1 Wing Toppers
                </h3>
                <div className="space-y-2 text-xs">
                  {toppers.map((tp, idx) => (
                    <div key={tp.student?.id} className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800 last:border-0">
                      <span>
                        <strong className="font-mono text-slate-400 mr-2">#{idx + 1}</strong>
                        <span className="font-medium">{tp.student?.name}</span>{' '}
                        <span className="text-slate-500">({tp.student?.className})</span>
                      </span>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {tp.avg}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* YEAR-END PROMOTION (PASS / FAIL) */}
      {section === 'promotion' && (() => {
        const promoStudents = students.filter(
          (s) => s.className === promoClass || promotedFromMap[s.id] === promoClass
        );
        const evaluated = promoStudents.map((stu) => {
          const marks = examMarks.filter((m) => m.studentId === stu.id);
          const minMark = marks.length ? Math.min(...marks.map((m) => m.obtainedMarks)) : 75;
          const avgMark = marks.length
            ? Number((marks.reduce((a, b) => a + b.obtainedMarks, 0) / marks.length).toFixed(1))
            : 75;
          const failedSubjects = marks.filter((m) => m.obtainedMarks < 33).length;

          const recs = attendanceRecords.filter((r) => r.studentId === stu.id);
          const present = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
          const attPct = recs.length ? Number(((present / recs.length) * 100).toFixed(1)) : 100;

          let autoDecision: 'Promoted' | 'Compartment' | 'Detained' | 'Graduated' =
            stu.classGrade >= 10 ? 'Graduated' : 'Promoted';
          if (failedSubjects >= 2 || attPct < settings.lowAttendanceThreshold - 10) {
            autoDecision = 'Detained';
          } else if (failedSubjects === 1 || attPct < settings.lowAttendanceThreshold) {
            autoDecision = 'Compartment';
          }

          const finalDecision = promotionOverrides[stu.id] || autoDecision;
          const alreadyPromoted = !!promotedFromMap[stu.id];
          const nextClassTarget =
            finalDecision === 'Graduated'
              ? 'Alumni (Class 10 Passed)'
              : finalDecision === 'Promoted'
              ? `Class ${stu.classGrade + 1}${stu.section}`
              : `Retained in ${stu.className}`;

          return {
            stu,
            minMark,
            avgMark,
            failedSubjects,
            attPct,
            finalDecision,
            alreadyPromoted,
            nextClassTarget,
          };
        });

        const passCount = evaluated.filter(
          (e) => e.finalDecision === 'Promoted' || e.finalDecision === 'Graduated'
        ).length;
        const compCount = evaluated.filter((e) => e.finalDecision === 'Compartment').length;
        const failCount = evaluated.filter((e) => e.finalDecision === 'Detained').length;
        const hasPendingPromotions = evaluated.some(
          (e) =>
            !e.alreadyPromoted &&
            (e.finalDecision === 'Promoted' || e.finalDecision === 'Graduated')
        );

        return (
          <div className="space-y-5">
            {/* Promotion Rules Banner */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  March Year-End Promotion Rules (CBSE Standard)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>Pass &amp; Promote:</strong> ≥33% in every subject &amp; ≥{settings.lowAttendanceThreshold}% attendance ·{' '}
                  <strong>Compartment:</strong> 1 subject &lt;33% or attendance &lt;{settings.lowAttendanceThreshold}% ·{' '}
                  <strong>Detained (Fail):</strong> 2+ subjects &lt;33%
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  value={promoClass}
                  onChange={(e) => setPromoClass(e.target.value)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {['8A', '8B', '9A', '10A'].map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!hasPendingPromotions}
                  onClick={() => executeClassPromotion(promoClass)}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
                >
                  Promote Eligible Students ({passCount})
                </button>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Pass / Ready to Promote</p>
                <p className="text-2xl font-bold font-mono text-emerald-700 dark:text-emerald-400 mt-1">
                  {passCount}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Compartment (Re-Test / Low Att.)</p>
                <p className="text-2xl font-bold font-mono text-amber-700 dark:text-amber-400 mt-1">
                  {compCount}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">Detained / Fail</p>
                <p className="text-2xl font-bold font-mono text-red-700 dark:text-red-400 mt-1">
                  {failCount}
                </p>
              </div>
            </div>

            {/* Student Evaluation Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <th className="py-2.5 px-2 font-medium">Student</th>
                    <th className="py-2.5 px-2 font-medium text-right">Attendance</th>
                    <th className="py-2.5 px-2 font-medium text-right">Aggregate</th>
                    <th className="py-2.5 px-2 font-medium text-right">Lowest Score</th>
                    <th className="py-2.5 px-2 font-medium">Evaluation</th>
                    <th className="py-2.5 px-2 font-medium">Next Class</th>
                    <th className="py-2.5 px-2 font-medium text-right">Principal Override / Test Fail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {evaluated.map((row) => (
                    <tr key={row.stu.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-2">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{row.stu.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {row.stu.admissionNo} · Current: {row.stu.className}
                        </p>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono">{row.attPct}%</td>
                      <td className="py-2.5 px-2 text-right font-mono">{row.avgMark}%</td>
                      <td className="py-2.5 px-2 text-right font-mono">
                        <span className={row.minMark < 33 ? 'text-red-600 font-bold' : ''}>
                          {row.minMark}/100
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <StatusLabel
                          tone={
                            row.finalDecision === 'Promoted' || row.finalDecision === 'Graduated'
                              ? 'success'
                              : row.finalDecision === 'Compartment'
                              ? 'warning'
                              : 'danger'
                          }
                          text={row.alreadyPromoted ? `${row.finalDecision} (Done)` : row.finalDecision}
                        />
                      </td>
                      <td className="py-2.5 px-2 font-medium">
                        {row.alreadyPromoted ? `Moved to ${row.stu.className}` : row.nextClassTarget}
                      </td>
                      <td className="py-2.5 px-2 text-right space-x-2">
                        {!row.alreadyPromoted && (
                          <select
                            value={row.finalDecision}
                            onChange={(e) =>
                              setPromotionOverride(
                                row.stu.id,
                                e.target.value as 'Promoted' | 'Compartment' | 'Detained' | 'Graduated'
                              )
                            }
                            className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                          >
                            <option value={row.stu.classGrade >= 10 ? 'Graduated' : 'Promoted'}>
                              {row.stu.classGrade >= 10 ? 'Pass (Graduate)' : 'Pass (Promote)'}
                            </option>
                            <option value="Compartment">Compartment</option>
                            <option value="Detained">Fail (Detain)</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* TIMETABLE & SUBSTITUTES */}
      {section === 'timetable' && (
        <div className="space-y-5">
          {uncoveredSlots.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 text-sm font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {uncoveredSlots.length} Scheduled Periods Need Substitute Coverage Today
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {uncoveredSlots.map((slot) => (
                  <div key={slot.id} className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900 text-xs space-y-2">
                    <p className="font-semibold">
                      Class {slot.className} · Period {slot.period} ({slot.time})
                    </p>
                    <p className="text-slate-500">
                      {slot.subject} · Absent: {slot.teacherName}
                    </p>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) assignSubstituteTeacher(slot.id, e.target.value);
                      }}
                      className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="">Assign free teacher…</option>
                      {availableSubstitutes.map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.name} ({sub.subjects[0]})
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-semibold">Class & Teacher Schedule (Clash-Checked)</h2>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                {['8A', '8B', '9A', '10A'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTtClass(c)}
                    className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                      ttClass === c
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Class {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <th className="py-2.5 px-2 font-medium">Period</th>
                    <th className="py-2.5 px-2 font-medium">Timing</th>
                    <th className="py-2.5 px-2 font-medium">Subject</th>
                    <th className="py-2.5 px-2 font-medium">Assigned Teacher</th>
                    <th className="py-2.5 px-2 font-medium">Room</th>
                    <th className="py-2.5 px-2 font-medium text-right">Status / Substitute</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {timetable
                    .filter((slot) => slot.className === ttClass)
                    .map((slot) => {
                      const isAbsent = absentStaffIds.has(slot.teacherId);
                      return (
                        <tr key={slot.id}>
                          <td className="py-2.5 px-2 font-mono">P{slot.period}</td>
                          <td className="py-2.5 px-2 font-mono text-slate-500">{slot.time}</td>
                          <td className="py-2.5 px-2 font-semibold">{slot.subject}</td>
                          <td className="py-2.5 px-2">{slot.teacherName}</td>
                          <td className="py-2.5 px-2 font-mono">{slot.room}</td>
                          <td className="py-2.5 px-2 text-right">
                            {slot.substituteTeacherName ? (
                              <StatusLabel tone="success" text={`Covered by ${slot.substituteTeacherName}`} />
                            ) : isAbsent ? (
                              <StatusLabel tone="danger" text="Teacher Absent · Uncovered" />
                            ) : (
                              <StatusLabel tone="success" text="No Clash · Ready" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* NEW ENQUIRY MODAL */}
      <Modal open={leadOpen} title="Add Admission Enquiry" onClose={() => setLeadOpen(false)}>
        <form onSubmit={handleLeadSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Student Name</label>
              <input
                required
                value={leadStudent}
                onChange={(e) => setLeadStudent(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Applying For</label>
              <select
                value={leadClass}
                onChange={(e) => setLeadClass(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Parent Name</label>
              <input
                required
                value={leadParent}
                onChange={(e) => setLeadParent(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Phone</label>
              <input
                required
                value={leadPhone}
                onChange={(e) => setLeadPhone(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Lead Source</label>
              <select
                value={leadSource}
                onChange={(e) => setLeadSource(e.target.value as AdmissionLead['source'])}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Walk-in">Walk-in</option>
                <option value="Website">Website</option>
                <option value="Referral">Referral</option>
                <option value="Newspaper">Newspaper</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setLeadOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer">
              Save Lead
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINTABLE REPORT CARD MODAL */}
      <Modal
        open={reportCardOpen}
        title="CBSE Academic Progress Report Card"
        subtitle={`${reportStudent.name} · Class ${reportStudent.className}`}
        onClose={() => setReportCardOpen(false)}
      >
        <div className="space-y-4">
          <div className="p-5 border border-slate-300 dark:border-slate-700 rounded-lg space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <img src={SCHOOL_IMAGES.crest} alt="Crest" className="w-12 h-12 rounded object-cover" referrerPolicy="no-referrer" />
                <div>
                  <p className="font-bold text-sm">{settings.schoolName}</p>
                  <p className="text-[11px] text-slate-500">{settings.tagline}</p>
                </div>
              </div>
              <div className="text-right font-mono">
                <p className="font-bold">TERM 1 REPORT</p>
                <p>{settings.academicYear}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <p>Student: <strong>{reportStudent.name}</strong></p>
              <p>Admission No: <strong className="font-mono">{reportStudent.admissionNo}</strong></p>
              <p>Class & Roll: <strong>{reportStudent.className} · #{reportStudent.rollNo}</strong></p>
              <p>Parent: <strong>{reportStudent.parentName}</strong></p>
            </div>

            <table className="w-full text-left border-collapse border border-slate-200 dark:border-slate-700">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800">
                  <th className="p-2 border border-slate-200 dark:border-slate-700">Subject</th>
                  <th className="p-2 border border-slate-200 dark:border-slate-700 text-right">Max</th>
                  <th className="p-2 border border-slate-200 dark:border-slate-700 text-right">Obtained</th>
                  <th className="p-2 border border-slate-200 dark:border-slate-700 text-right">Grade</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {reportMarks.map((m) => (
                  <tr key={m.id}>
                    <td className="p-2 border border-slate-200 dark:border-slate-700 font-sans">{m.subject}</td>
                    <td className="p-2 border border-slate-200 dark:border-slate-700 text-right">{m.maxMarks}</td>
                    <td className="p-2 border border-slate-200 dark:border-slate-700 text-right">{m.obtainedMarks}</td>
                    <td className="p-2 border border-slate-200 dark:border-slate-700 text-right font-semibold">{calcGrade(m.obtainedMarks)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between font-mono font-bold pt-2">
              <span>Aggregate: {reportTotal} / {reportMarks.length * 100} ({reportPct}%)</span>
              <span>Overall Grade: {calcGrade(reportPct)}</span>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print Report Card
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

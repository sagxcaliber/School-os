import React, { useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  KeyRound,
  Layers,
  Printer,
  Settings,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { ROLE_PROFILES, SCHOOL_IMAGES } from '../../data/seedData';
import { exportToCsv, formatINR } from '../ui/DataPrimitives';

export const GovernanceAndPitchModule: React.FC<{
  initialSection?: 'reports' | 'settings' | 'pitch';
}> = ({ initialSection = 'reports' }) => {
  const {
    students,
    feePayments,
    expenses,
    auditLogs,
    settings,
    updateSettings,
    liveMetrics,
    switchRole,
    startDemoMode,
  } = useSchool();

  const [section, setSection] = useState<'reports' | 'settings' | 'pitch'>(initialSection);
  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [academicYear, setAcademicYear] = useState(settings.academicYear);
  const [lowThreshold, setLowThreshold] = useState(String(settings.lowAttendanceThreshold));

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {section === 'reports'
              ? 'Reports Center & Immutable Audit Log'
              : section === 'settings'
              ? 'School Settings, Branding & Permissions'
              : 'Owner Pitch One-Pager, Demo Script & Backend Blueprint'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Export operational ledgers, inspect every staff/admin action, or present the client pitch & technical roadmap
          </p>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit">
          {[
            { id: 'reports', label: 'Reports & Audit Log' },
            { id: 'settings', label: 'Settings' },
            { id: 'pitch', label: 'Client Pitch & Tech Spec' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id as typeof section)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                section === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* REPORTS & AUDIT LOG */}
      {section === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Student Master & Fee Dues',
                desc: 'All 300 students with parent phone, paid total, and balance due',
                action: () =>
                  exportToCsv(
                    'student-fee-master.csv',
                    students.map((s) => ({
                      AdmissionNo: s.admissionNo,
                      Name: s.name,
                      Class: s.className,
                      Parent: s.parentName,
                      Phone: s.parentPhone,
                      PaidINR: s.feePaidTotal,
                      DueINR: s.feeDueTotal,
                      Status: s.feeStatus,
                    }))
                  ),
              },
              {
                title: 'Fee Receipts Register',
                desc: `${feePayments.length} itemized fee receipts with mode & term`,
                action: () =>
                  exportToCsv(
                    'fee-receipts-register.csv',
                    feePayments.map((p) => ({
                      ReceiptNo: p.receiptNo,
                      Date: p.date,
                      Student: p.studentName,
                      Class: p.className,
                      AmountINR: p.amount,
                      DiscountINR: p.discount,
                      Mode: p.mode,
                      Term: p.term,
                    }))
                  ),
              },
              {
                title: 'Low Attendance (<75%) Risk List',
                desc: `${liveMetrics.lowAttendanceStudents.length} students requiring parent intervention`,
                action: () =>
                  exportToCsv(
                    'low-attendance-risk.csv',
                    liveMetrics.lowAttendanceStudents.map((x) => ({
                      AdmissionNo: x.student.admissionNo,
                      Student: x.student.name,
                      Class: x.student.className,
                      Parent: x.student.parentName,
                      Phone: x.student.parentPhone,
                      AttendancePct: `${x.pct}%`,
                      PendingFeeINR: x.student.feeDueTotal,
                    }))
                  ),
              },
              {
                title: 'School Expense Ledger',
                desc: `${expenses.length} operating expense entries across categories`,
                action: () =>
                  exportToCsv(
                    'school-expenses-ledger.csv',
                    expenses.map((e) => ({
                      Date: e.date,
                      Category: e.category,
                      Vendor: e.vendor,
                      Description: e.description,
                      AmountINR: e.amount,
                      ApprovedBy: e.approvedBy,
                    }))
                  ),
              },
            ].map((rep) => (
              <div
                key={rep.title}
                className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div>
                  <FileSpreadsheet className="w-5 h-5 text-blue-600 mb-2" />
                  <p className="text-sm font-semibold">{rep.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{rep.desc}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={rep.action}
                    className="flex-1 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Excel/CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                    title="Print PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Shield className="w-4 h-4 text-blue-600" /> Owner Trust Audit Log (Who Changed What & When)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <th className="py-2 px-2 font-medium">Timestamp</th>
                    <th className="py-2 px-2 font-medium">Actor</th>
                    <th className="py-2 px-2 font-medium">Role</th>
                    <th className="py-2 px-2 font-medium">Module</th>
                    <th className="py-2 px-2 font-medium">Action & Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 px-2 font-mono text-slate-500 whitespace-nowrap">{log.timestamp}</td>
                      <td className="py-2 px-2 font-medium">{log.actorName}</td>
                      <td className="py-2 px-2 uppercase text-[10px] font-mono text-slate-500">{log.actorRole}</td>
                      <td className="py-2 px-2 font-medium text-blue-700 dark:text-blue-400">{log.module}</td>
                      <td className="py-2 px-2">
                        <strong>{log.action}:</strong> {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {section === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSettings({
                schoolName,
                academicYear,
                lowAttendanceThreshold: Number(lowThreshold) || 75,
              });
            }}
            className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
          >
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-600" /> School Identity & Academic Rules
            </h2>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <img src={SCHOOL_IMAGES.crest} alt="School Logo" className="w-12 h-12 rounded-lg object-cover" referrerPolicy="no-referrer" />
              <div className="text-xs">
                <p className="font-semibold">{schoolName}</p>
                <p className="text-slate-500">{settings.affiliationNo}</p>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">School Name</label>
              <input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Academic Year (Apr–Mar)</label>
                <input
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Low Attendance Flag (%)</label>
                <input
                  type="number"
                  value={lowThreshold}
                  onChange={(e) => setLowThreshold(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.whatsappAutoAbsentAlert}
                onChange={(e) => updateSettings({ whatsappAutoAbsentAlert: e.target.checked })}
              />
              Auto-send WhatsApp/SMS alert to parents when student is marked Absent
            </label>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer">
              Save School Settings
            </button>
          </form>

          <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold">Role-Based Access Control Matrix</h2>
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <th className="py-2 font-medium">Role</th>
                  <th className="py-2 font-medium">Permissions Scope</th>
                  <th className="py-2 font-medium text-right">Demo Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ROLE_PROFILES.map((rp) => (
                  <tr key={rp.role}>
                    <td className="py-2.5 font-semibold">{rp.title}</td>
                    <td className="py-2.5 text-slate-500">
                      {rp.role === 'owner' && 'Full Command Center, P&L, Audit Log, Settings'}
                      {rp.role === 'principal' && 'Academics, Attendance, Timetable, HR, Discipline'}
                      {rp.role === 'teacher' && 'Class Attendance, Homework, PTM Notes, Marks'}
                      {rp.role === 'accountant' && 'Fees, Receipts, Defaulters, Expenses, Payroll'}
                      {rp.role === 'parent' && 'Child Attendance, Fee Pay, Homework, PTM Booking'}
                      {rp.role === 'student' && 'Homework Upload, Timetable, Exams, Library'}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => switchRole(rp.role)}
                        className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Open View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CLIENT PITCH, DEMO CREDENTIALS, PHASE 2 ROADMAP & BACKEND BLUEPRINT */}
      {section === 'pitch' && (
        <div className="space-y-6">
          {/* Top Pitch Hero */}
          <div className="p-6 rounded-xl bg-slate-900 dark:bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-mono text-blue-400">CLIENT EXECUTIVE ONE-PAGER · VIDYASETU OS</p>
              <h2 className="text-xl font-bold">
                Why School Owners Choose VidyaSetu OS: Total Control, Zero Leakage, Happier Parents
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Replace 5 disconnected registers, Excel sheets, and WhatsApp groups with one live command center tailored for Indian K-12 schools (Apr–Mar academic year, INR billing, CBSE grading).
              </p>
            </div>
            <button
              type="button"
              onClick={startDemoMode}
              className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Launch 5-Step Guided Demo
            </button>
          </div>

          {/* Top 10 Owner Benefits */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h3 className="text-base font-bold mb-4">Top 10 Benefits for the School Owner</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {[
                '1. Live 10-Second Daily Pulse: Know today’s attendance, cash/UPI collected, pending dues, and absent teachers from one screen.',
                '2. Zero Fee Leakage: Every rupee generates an auto-numbered receipt, updates student balance, and logs to the immutable Audit Trail.',
                '3. Faster Fee Recovery: Instant WhatsApp/SMS reminders to overdue parents recover 25–40% more dues before term-end.',
                '4. Instant Parent Trust: Automated absent alerts within 30 seconds of roll call reassure working parents about child safety.',
                '5. Homework Accountability: Spot low-completion sections (like Class 8B) and habitual non-submitters before exam results drop.',
                '6. Frictionless PTM Turnout: Online slot booking + 24-hour reminders eliminate crowded corridors and track attended vs skipped parents.',
                '7. Zero Unsupervised Classrooms: Instant substitute teacher allocation when any faculty member is absent or on leave.',
                '8. Admission Conversion Pipeline: Never lose an enquiry lead—track Campus Tour → Assessment → Fee Offered → Enrolled ID.',
                '9. Complete 360° Student History: Resolve any parent call in 5 seconds with attendance, marks, fees, health, and behaviour on one page.',
                '10. Owner-Grade Audit & Bilingual UI: Every edit is timestamped by user & role, with English + Hindi support for all staff.',
              ].map((benefit) => (
                <div key={benefit} className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed text-slate-700 dark:text-slate-300">{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Demo Script & Credentials + Phase 2 Roadmap */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-blue-600" /> Demo Credentials & 5-Step Sales Script
              </h3>
              <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-300">
                <p><strong>Step 1 (Teacher):</strong> Mark Aarav Malhotra absent → Parent WhatsApp alert fires instantly.</p>
                <p><strong>Step 2 (Accountant):</strong> Collect ₹20,000 fee → Official Receipt generated & Owner balance updates.</p>
                <p><strong>Step 3 (Teacher/Student):</strong> Assign homework, submit as Student, check & grade as Teacher.</p>
                <p><strong>Step 4 (Admin/Parent):</strong> Schedule PTM → Parents notified → Book slot in Parent Mobile View.</p>
                <p><strong>Step 5 (Owner):</strong> Open Command Center → Watch KPIs, charts, alerts & audit trail reflect live.</p>
              </div>
              <table className="w-full text-left border-collapse text-xs mt-2">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                    <th className="py-1.5">Role</th>
                    <th className="py-1.5">Demo Email</th>
                    <th className="py-1.5 text-right">PIN</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                  {ROLE_PROFILES.map((r) => (
                    <tr key={r.role}>
                      <td className="py-1.5 font-sans font-medium">{r.role.toUpperCase()}</td>
                      <td className="py-1.5">{r.loginEmail}</td>
                      <td className="py-1.5 text-right">{r.demoPin}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" /> Phase 2 Production Roadmap
              </h3>
              <div className="space-y-2.5 text-xs">
                {[
                  { q: 'Month 1', title: 'WhatsApp Business API & DLT SMS', desc: 'Connect Gupshup / Interakt / MSG91 for verified templates (absence, fee links, PTM).' },
                  { q: 'Month 1–2', title: 'UPI & Razorpay / Cashfree Gateway', desc: 'Auto-reconciled payment links inside Parent App with instant GST/school receipt PDF.' },
                  { q: 'Month 2', title: 'Biometric & RFID Gate Integration', desc: 'Sync ZKTeco/eSSL face & thumb scanners at school gates directly to Attendance API.' },
                  { q: 'Month 3', title: 'Native iOS/Android Parent & Driver Apps', desc: 'Push notifications, live GPS bus map tracking, and offline homework downloads.' },
                ].map((rm) => (
                  <div key={rm.title} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <div className="flex justify-between">
                      <strong className="text-slate-900 dark:text-slate-100">{rm.title}</strong>
                      <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">{rm.q}</span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">{rm.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Developer Backend Schema & REST API Spec */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" /> Suggested PostgreSQL Schema & REST API Contract (For Phase 2 Backend)
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-[11px] overflow-x-auto leading-relaxed">{`-- Core Relational Tables (PostgreSQL)
schools (id, name, affiliation_no, academic_year, settings_json)
users (id, school_id, role, email, phone, password_hash, linked_id)
students (id, admission_no, name, class_grade, section, parent_name, parent_phone, route_id, fee_due)
staff (id, emp_code, name, role_title, department, base_salary, class_teacher_of)
attendance_logs (id, date, student_id, status, marked_by, created_at)
fee_payments (id, receipt_no, student_id, amount, discount, mode, term, collected_by, paid_at)
expenses (id, date, category, vendor, amount, approved_by)
homework_assignments (id, class_name, subject, title, due_date, max_marks, teacher_id)
homework_submissions (id, homework_id, student_id, status, file_url, marks, grade, remarks)
ptm_events (id, title, date, class_name, room_no, start_time, end_time)
ptm_slots (id, ptm_id, time_range, student_id, attendance_status, notes, action_points)
audit_logs (id, timestamp, actor_id, actor_role, module, action, details)`}</pre>

              <pre className="p-4 rounded-lg bg-slate-950 text-slate-200 font-mono text-[11px] overflow-x-auto leading-relaxed">{`// REST API Endpoints (Node.js / Express + RBAC Middleware)
GET    /api/dashboard/command-center     // Owner live KPIs + smart insights
POST   /api/attendance/bulk              // Class roll call + triggers WhatsApp webhook
GET    /api/attendance/reports?threshold=75
POST   /api/finance/collect              // Creates FeePayment + PDF receipt + updates due
POST   /api/finance/reminders            // Batch WhatsApp/SMS defaulter reminders
GET    /api/finance/pnl?from=2026-04     // Income vs Expense & Payroll summary
POST   /api/homework                     // Assign homework + notify class
PATCH  /api/homework/submissions/:id     // Grade & return to student
POST   /api/ptm                          // Create PTM + auto-generate slots + notify
POST   /api/ptm/slots/:id/book           // Parent slot booking + 24h cron reminder
GET    /api/students/:id/360             // Unified student dossier
GET    /api/audit-logs                   // Immutable owner audit trail`}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

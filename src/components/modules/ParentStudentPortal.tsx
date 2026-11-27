import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Bus,
  Calendar,
  CheckCircle2,
  IndianRupee,
  MessageSquare,
  Send,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { TODAY_ISO } from '../../data/seedData';
import { formatINR, Modal, StatusLabel } from '../ui/DataPrimitives';

export const ParentStudentPortal: React.FC<{ compactMobile?: boolean }> = ({
  compactMobile = false,
}) => {
  const {
    role,
    roleProfile,
    students,
    attendanceRecords,
    homeworks,
    homeworkSubmissions,
    ptms,
    ptmSlots,
    transportRoutes,
    alertsLog,
    collectFee,
    submitHomework,
    bookPTMSlot,
    submitLeaveRequest,
    submitComplaint,
  } = useSchool();

  const student = useMemo(
    () => students.find((s) => s.id === (roleProfile.linkedStudentId || 'STU-8A-01')) || students[0],
    [roleProfile.linkedStudentId, students]
  );

  const [mobileSection, setMobileSection] = useState<'home' | 'homework' | 'fees' | 'ptm'>('home');
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leaveDate, setLeaveDate] = useState('2026-11-23');
  const [leaveReason, setLeaveReason] = useState('Family function out of town');

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbSubject, setFbSubject] = useState('');
  const [fbDesc, setFbDesc] = useState('');

  const todayRecord = attendanceRecords.find(
    (r) => r.date === TODAY_ISO && r.studentId === student.id
  );
  const stuRecords = attendanceRecords.filter((r) => r.studentId === student.id);
  const presentCount = stuRecords.filter((r) => r.status === 'present' || r.status === 'late').length;
  const attPct = stuRecords.length ? Math.round((presentCount / stuRecords.length) * 100) : 100;

  const classHomeworks = homeworks.filter((h) => h.className === student.className);
  const route = transportRoutes.find((r) => r.id === student.transportRouteId);

  const relevantAlerts = alertsLog
    .filter((a) => !a.studentName || a.studentName === student.name || a.category === 'PTM')
    .slice(0, 4);

  const ptm = ptms.find((p) => p.className === student.className) || ptms[0];
  const slots = ptmSlots.filter((s) => s.ptmId === ptm?.id);
  const mySlot = slots.find((s) => s.studentId === student.id);

  // Mobile App Frame Wrapper (used when Owner previews Parent Mobile App!)
  const content = (
    <div className={compactMobile ? 'space-y-4 text-xs' : 'space-y-5'}>
      {/* Family Header */}
      <div className="p-4 rounded-xl bg-slate-900 dark:bg-slate-900 text-white flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono text-blue-300">
            {role === 'student' ? 'STUDENT COMPANION' : 'PARENT MOBILE PORTAL'}
          </p>
          <h2 className={compactMobile ? 'text-base font-bold mt-0.5' : 'text-lg font-bold mt-0.5'}>
            {student.name} · Class {student.className}
          </h2>
          <p className="text-[11px] text-slate-300">
            Roll #{student.rollNo} · {student.house} House · Parent: {student.parentName}
          </p>
        </div>
        <div className="text-right font-mono">
          <p className="text-lg font-bold">{attPct}%</p>
          <p className="text-[10px] text-slate-300">Attendance</p>
        </div>
      </div>

      {/* Mobile Tab Bar when compact */}
      {compactMobile && (
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {[
            { id: 'home', label: 'Today' },
            { id: 'homework', label: 'HW' },
            { id: 'fees', label: 'Fees' },
            { id: 'ptm', label: 'PTM' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMobileSection(t.id as typeof mobileSection)}
              className={`py-1.5 text-[11px] font-medium rounded-md cursor-pointer ${
                mobileSection === t.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* TODAY & LIVE ALERTS */}
      {(!compactMobile || mobileSection === 'home') && (
        <div className={compactMobile ? 'space-y-3' : 'grid grid-cols-1 lg:grid-cols-3 gap-4'}>
          {/* Attendance & Bus */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-blue-600" /> Today ({TODAY_ISO})
              </span>
              <StatusLabel
                tone={todayRecord?.status === 'absent' ? 'danger' : 'success'}
                text={(todayRecord?.status || 'present').toUpperCase()}
              />
            </div>
            {route && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <Bus className="w-3.5 h-3.5 text-amber-600" /> Bus {route.routeCode} ({route.busNo})
                </span>
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {route.liveStatus}
                </span>
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setLeaveOpen(true)}
                className="flex-1 py-1.5 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Apply Leave
              </button>
              <button
                type="button"
                onClick={() => setFeedbackOpen(true)}
                className="flex-1 py-1.5 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Send Feedback
              </button>
            </div>
          </div>

          {/* Alerts Inbox (Shows live WhatsApp/SMS alerts!) */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 lg:col-span-2">
            <p className="font-semibold flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-600" /> Instant School Alerts & WhatsApp Feed
            </p>
            <div className="space-y-2">
              {relevantAlerts.map((al) => (
                <div key={al.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      {al.channel} · {al.category}
                    </span>
                    <span className="font-mono">{al.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">{al.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FEES & HOMEWORK & PTM */}
      <div className={compactMobile ? 'space-y-3' : 'grid grid-cols-1 lg:grid-cols-3 gap-4'}>
        {/* Fee Pay Card */}
        {(!compactMobile || mobileSection === 'fees') && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold flex items-center gap-1.5">
                <IndianRupee className="w-4 h-4 text-blue-600" /> Fee Summary
              </span>
              <StatusLabel
                tone={student.feeDueTotal === 0 ? 'success' : 'warning'}
                text={student.feeDueTotal === 0 ? 'All Clear' : 'Due Pending'}
              />
            </div>
            <div className="font-mono space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-sans text-slate-500">Annual Fee</span>
                <span>{formatINR(student.annualFeeTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span className="font-sans">Paid</span>
                <span>{formatINR(student.feePaidTotal)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="font-sans">Pending Due</span>
                <span>{formatINR(student.feeDueTotal)}</span>
              </div>
            </div>
            {student.feeDueTotal > 0 && (
              <button
                type="button"
                onClick={() =>
                  collectFee({
                    studentId: student.id,
                    amount: Math.min(student.feeDueTotal, 20000),
                    discount: 0,
                    mode: 'UPI',
                    term: 'Q3 (Oct–Dec)',
                    remarks: 'Paid via Parent Mobile App UPI',
                  })
                }
                className="w-full py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
              >
                Pay {formatINR(Math.min(student.feeDueTotal, 20000))} via UPI
              </button>
            )}
          </div>
        )}

        {/* Homework Submission */}
        {(!compactMobile || mobileSection === 'homework') && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="font-semibold flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" /> Homework ({classHomeworks.length})
            </span>
            <div className="space-y-2">
              {classHomeworks.map((hw) => {
                const sub = homeworkSubmissions.find(
                  (s) => s.homeworkId === hw.id && s.studentId === student.id
                );
                const status = sub?.status || 'missing';
                return (
                  <div key={hw.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <strong className="text-slate-900 dark:text-slate-100">{hw.subject}</strong>
                      <span className="font-mono text-slate-400">Due {hw.dueDate}</span>
                    </div>
                    <p className="text-xs font-medium">{hw.title}</p>
                    <div className="flex items-center justify-between">
                      <StatusLabel
                        tone={status === 'checked' ? 'success' : status === 'submitted' ? 'neutral' : 'danger'}
                        text={status === 'checked' ? `Checked (${sub?.grade})` : status}
                      />
                      {status === 'missing' && (
                        <button
                          type="button"
                          onClick={() =>
                            submitHomework(
                              hw.id,
                              student.id,
                              `${student.name.split(' ')[0]}_${hw.subject}_Upload.pdf`,
                              'Submitted via Mobile App'
                            )
                          }
                          className="px-2.5 py-1 text-[11px] font-medium rounded bg-blue-600 text-white cursor-pointer"
                        >
                          Quick Submit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PTM Slot Booking */}
        {(!compactMobile || mobileSection === 'ptm') && ptm && (
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="font-semibold flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-blue-600" /> PTM Booking ({ptm.date})
            </span>
            <p className="text-[11px] text-slate-500">{ptm.title} · {ptm.roomNo}</p>
            {mySlot ? (
              <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs">
                <p className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Booked: {mySlot.timeRange}
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-1">
                  24h prior WhatsApp & App reminder active.
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {slots
                  .filter((s) => !s.studentId)
                  .slice(0, 3)
                  .map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => bookPTMSlot(slot.id, student.id)}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 flex items-center justify-between text-xs cursor-pointer"
                    >
                      <span className="font-mono">{slot.timeRange}</span>
                      <span className="text-blue-600 font-medium">Book Slot</span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Leave Application Modal */}
      <Modal open={leaveOpen} title="Apply Student Leave" onClose={() => setLeaveOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLeaveRequest({
              applicantType: 'Student',
              applicantId: student.id,
              applicantName: student.name,
              meta: `Class ${student.className}`,
              fromDate: leaveDate,
              toDate: leaveDate,
              reason: leaveReason,
            });
            setLeaveOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium mb-1">Leave Date</label>
            <input
              type="date"
              value={leaveDate}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Reason</label>
            <textarea
              rows={3}
              required
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setLeaveOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white cursor-pointer">
              Submit Leave
            </button>
          </div>
        </form>
      </Modal>

      {/* Feedback Modal */}
      <Modal open={feedbackOpen} title="Send Feedback / Query to School" onClose={() => setFeedbackOpen(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!fbSubject.trim()) return;
            submitComplaint({
              parentName: student.parentName,
              studentName: student.name,
              className: student.className,
              category: 'Academics',
              subject: fbSubject.trim(),
              description: fbDesc.trim() || fbSubject.trim(),
            });
            setFbSubject('');
            setFbDesc('');
            setFeedbackOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium mb-1">Subject</label>
            <input
              required
              value={fbSubject}
              onChange={(e) => setFbSubject(e.target.value)}
              placeholder="e.g., Request extra math practice sheet"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Details</label>
            <textarea
              rows={3}
              value={fbDesc}
              onChange={(e) => setFbDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFeedbackOpen(false)} className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white flex items-center gap-1.5 cursor-pointer">
              <Send className="w-3.5 h-3.5" /> Submit Ticket
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );

  if (compactMobile) {
    return (
      <div className="mx-auto w-[375px] max-w-full rounded-[32px] border-[6px] border-slate-900 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 shadow-2xl overflow-hidden">
        <div className="bg-slate-900 text-white px-5 py-2.5 flex items-center justify-between text-[11px] font-mono">
          <span className="flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5 text-blue-400" /> VidyaSetu Parent App
          </span>
          <span>9:41 AM</span>
        </div>
        <div className="p-3.5 max-h-[680px] overflow-y-auto">{content}</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {role === 'student' ? 'My Student Learning Portal' : 'Parent Family Portal'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live attendance, UPI fee payment, homework uploads, PTM slot booking, and bus status
          </p>
        </div>
        <span className="text-xs text-slate-500 flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> Synced live with School Admin
        </span>
      </div>
      {content}
    </div>
  );
};

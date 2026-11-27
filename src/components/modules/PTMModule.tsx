import React, { useMemo, useState } from 'react';
import { Bell, Calendar, Clock, Plus, UserCheck, Users } from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { PTMSlot } from '../../types/school';
import { Modal, StatusLabel } from '../ui/DataPrimitives';

export const PTMModule: React.FC = () => {
  const {
    role,
    roleProfile,
    ptms,
    ptmSlots,
    students,
    schedulePTM,
    bookPTMSlot,
    reschedulePTMSlot,
    updatePTMSlotNotes,
  } = useSchool();

  const [selectedPtmId, setSelectedPtmId] = useState<string>(ptms[0]?.id || 'PTM-01');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [notesSlot, setNotesSlot] = useState<PTMSlot | null>(null);

  // Schedule form
  const [title, setTitle] = useState('Unit Test 2 & Winter Readiness PTM');
  const [date, setDate] = useState('2026-12-05');
  const [className, setClassName] = useState('8A');
  const [roomNo, setRoomNo] = useState('Block B · Room 204');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('12:00');
  const [slotDurationMin, setSlotDurationMin] = useState('15');
  const [slotCount, setSlotCount] = useState('6');

  // Notes form
  const [attStatus, setAttStatus] = useState<PTMSlot['attendanceStatus']>('attended');
  const [teacherNotes, setTeacherNotes] = useState('');
  const [actionPoints, setActionPoints] = useState('');

  const activePtm = ptms.find((p) => p.id === selectedPtmId) || ptms[0];
  const slotsForPtm = useMemo(
    () => ptmSlots.filter((s) => s.ptmId === activePtm?.id),
    [activePtm?.id, ptmSlots]
  );

  const isParent = role === 'parent';
  const linkedStudent = students.find((s) => s.id === (roleProfile.linkedStudentId || 'STU-8A-01'));
  const parentExistingSlot = slotsForPtm.find((s) => s.studentId === linkedStudent?.id);

  const summary = useMemo(() => {
    const booked = slotsForPtm.filter((s) => !!s.studentId).length;
    const attended = slotsForPtm.filter((s) => s.attendanceStatus === 'attended').length;
    const skipped = slotsForPtm.filter((s) => s.attendanceStatus === 'skipped').length;
    return { total: slotsForPtm.length, booked, attended, skipped };
  }, [slotsForPtm]);

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    schedulePTM({
      title: title.trim(),
      date,
      className,
      teacherName: roleProfile.name,
      roomNo,
      slotDurationMin: Number(slotDurationMin) || 15,
      startTime,
      endTime,
      notifyChannels: ['In-App', 'WhatsApp', 'SMS', 'Email'],
      slotCount: Number(slotCount) || 6,
    });
    setScheduleOpen(false);
  };

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesSlot) return;
    updatePTMSlotNotes(notesSlot.id, attStatus, teacherNotes, actionPoints);
    setNotesSlot(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            PTM (Parent-Teacher Meeting) Notifier & Slot Scheduler
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish time slots with auto WhatsApp/SMS/Email alerts, 1-day reminders, meeting notes, and attended vs skipped tracking
          </p>
        </div>
        {!isParent && role !== 'student' && (
          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Schedule New PTM
          </button>
        )}
      </div>

      {/* PTM Selector + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {ptms.map((ptm) => {
            const pSlots = ptmSlots.filter((s) => s.ptmId === ptm.id);
            const bookedCount = pSlots.filter((s) => !!s.studentId).length;
            return (
              <button
                key={ptm.id}
                type="button"
                onClick={() => setSelectedPtmId(ptm.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  activePtm?.id === ptm.id
                    ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    Class {ptm.className}
                  </span>
                  <span className="font-mono">{ptm.date}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {ptm.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {ptm.teacherName} · {ptm.roomNo}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400">
                  <span>{bookedCount}/{pSlots.length} slots booked</span>
                  <span>{ptm.notifyChannels.join(' · ')}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Slot Grid & Notes */}
        {activePtm && (
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {activePtm.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {activePtm.date}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {activePtm.startTime}–{activePtm.endTime}</span>
                  <span className="inline-flex items-center gap-1"><Users className="w-3.5 h-3.5" /> {activePtm.roomNo}</span>
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span>Booked: <strong>{summary.booked}/{summary.total}</strong></span>
                <span className="text-emerald-700 dark:text-emerald-400">Attended: <strong>{summary.attended}</strong></span>
                <span className="text-red-700 dark:text-red-400">Skipped: <strong>{summary.skipped}</strong></span>
              </div>
            </div>

            {isParent && parentExistingSlot && (
              <div className="p-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>
                    Your slot is confirmed for <strong>{parentExistingSlot.timeRange}</strong>. Reminder scheduled 24h before PTM.
                  </span>
                </div>
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  Pick any open slot below to reschedule
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {slotsForPtm.map((slot) => {
                const isBooked = !!slot.studentId;
                const isMine = slot.studentId === linkedStudent?.id;
                return (
                  <div
                    key={slot.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                      isMine
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {slot.timeRange}
                        </span>
                        <StatusLabel
                          tone={
                            slot.attendanceStatus === 'attended'
                              ? 'success'
                              : slot.attendanceStatus === 'skipped'
                              ? 'danger'
                              : isBooked
                              ? 'neutral'
                              : 'warning'
                          }
                          text={
                            slot.attendanceStatus === 'attended'
                              ? 'Attended'
                              : slot.attendanceStatus === 'skipped'
                              ? 'Skipped'
                              : isBooked
                              ? 'Booked'
                              : 'Open Slot'
                          }
                        />
                      </div>

                      {isBooked ? (
                        <div className="mt-2">
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {slot.parentName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Ward: {slot.studentName} · 1-Day Reminder: {slot.reminderSent ? 'Armed' : 'Pending'}
                          </p>
                          {slot.teacherNotes && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                              <strong>Notes:</strong> {slot.teacherNotes}
                            </p>
                          )}
                          {slot.actionPoints && (
                            <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-0.5">
                              <strong>Action:</strong> {slot.actionPoints}
                            </p>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                          Available for parent booking
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      {!isBooked && linkedStudent && (
                        <button
                          type="button"
                          onClick={() =>
                            parentExistingSlot && isParent
                              ? reschedulePTMSlot(parentExistingSlot.id, slot.id, linkedStudent.id)
                              : bookPTMSlot(slot.id, linkedStudent.id)
                          }
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                        >
                          {parentExistingSlot && isParent
                            ? 'Reschedule Here'
                            : isParent
                            ? 'Book This Slot'
                            : `Book for ${linkedStudent.name.split(' ')[0]}`}
                        </button>
                      )}
                      {isBooked && !isParent && role !== 'student' && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotesSlot(slot);
                            setAttStatus(slot.attendanceStatus === 'pending' ? 'attended' : slot.attendanceStatus);
                            setTeacherNotes(slot.teacherNotes || '');
                            setActionPoints(slot.actionPoints || '');
                          }}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Notes & Attendance
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* SCHEDULE PTM MODAL */}
      <Modal
        open={scheduleOpen}
        title="Schedule Parent-Teacher Meeting"
        subtitle="Generates bookable slots and sends WhatsApp, SMS & Email invites to parents"
        onClose={() => setScheduleOpen(false)}
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">PTM Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Class / Wing</label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="8A">Class 8A</option>
                <option value="8B">Class 8B</option>
                <option value="9A">Class 9A</option>
                <option value="10A">Class 10A</option>
                <option value="All Classes">All Classes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Venue / Room</label>
              <input
                value={roomNo}
                onChange={(e) => setRoomNo(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Slot Mins</label>
              <input
                type="number"
                value={slotDurationMin}
                onChange={(e) => setSlotDurationMin(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Total Slots</label>
              <input
                type="number"
                min={2}
                max={16}
                value={slotCount}
                onChange={(e) => setSlotCount(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setScheduleOpen(false)}
              className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Publish PTM & Notify Parents
            </button>
          </div>
        </form>
      </Modal>

      {/* MEETING NOTES MODAL */}
      <Modal
        open={!!notesSlot}
        title="Post-Meeting Notes & Attendance"
        subtitle={notesSlot ? `${notesSlot.parentName} (${notesSlot.studentName})` : ''}
        onClose={() => setNotesSlot(null)}
      >
        <form onSubmit={handleSaveNotes} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Attendance Status</label>
            <div className="flex gap-2">
              {(['attended', 'skipped', 'pending'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAttStatus(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                    attStatus === st
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Discussion Notes</label>
            <textarea
              rows={3}
              value={teacherNotes}
              onChange={(e) => setTeacherNotes(e.target.value)}
              placeholder="Academic progress, classroom participation, strengths..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Agreed Action Points</label>
            <input
              value={actionPoints}
              onChange={(e) => setActionPoints(e.target.value)}
              placeholder="e.g., 20 mins daily Math practice; parent to review weekly test."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNotesSlot(null)}
              className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
            >
              Save Meeting Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

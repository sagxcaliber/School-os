import React, { useState } from 'react';
import {
  HeartPulse,
  Megaphone,
  MessageSquareWarning,
  Plus,
  Send,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { TODAY_ISO } from '../../data/seedData';
import { BehaviourLog, ComplaintItem, SimulatedAlertMessage } from '../../types/school';
import { StatusLabel } from '../ui/DataPrimitives';

export const CampusSafetyModule: React.FC<{
  initialSection?: 'communication' | 'safety' | 'complaints';
}> = ({ initialSection = 'communication' }) => {
  const {
    alertsLog,
    sendBroadcastMessage,
    students,
    behaviourLogs,
    addBehaviourLog,
    healthVisits,
    addHealthVisit,
    visitors,
    addVisitorPass,
    checkoutVisitor,
    complaints,
    updateComplaintStatus,
    roleProfile,
  } = useSchool();

  const [section, setSection] = useState<'communication' | 'safety' | 'complaints'>(initialSection);
  React.useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  // Broadcast form
  const [channel, setChannel] = useState<SimulatedAlertMessage['channel']>('WhatsApp');
  const [category, setCategory] = useState<SimulatedAlertMessage['category']>('Circular');
  const [targetGroup, setTargetGroup] = useState('All Parents (300 Families)');
  const [msgText, setMsgText] = useState('');

  // Visitor / Gate pass form
  const [passType, setPassType] = useState<'Visitor' | 'Early Leave Pass'>('Visitor');
  const [visName, setVisName] = useState('');
  const [visPhone, setVisPhone] = useState('+91 98110 ');
  const [visPurpose, setVisPurpose] = useState('');

  // Behaviour / Health quick forms
  const [bhStudentId, setBhStudentId] = useState('STU-8A-01');
  const [bhType, setBhType] = useState<BehaviourLog['type']>('Appreciation');
  const [bhSummary, setBhSummary] = useState('');

  const [hlStudentId, setHlStudentId] = useState('STU-8A-01');
  const [hlComplaint, setHlComplaint] = useState('');
  const [hlAction, setHlAction] = useState('');

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    sendBroadcastMessage({
      channel,
      category,
      recipientName: targetGroup,
      recipientContact: 'School Broadcast Gateway',
      message: msgText.trim(),
    });
    setMsgText('');
  };

  const handleGatePass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visName.trim() || !visPurpose.trim()) return;
    addVisitorPass({
      type: passType,
      personName: visName.trim(),
      phone: visPhone.trim(),
      purpose: visPurpose.trim(),
      whomToMeet: passType === 'Early Leave Pass' ? 'Class Teacher & Parent Pickup' : 'Admin Office',
      checkIn: new Date().toTimeString().slice(0, 5),
    });
    setVisName('');
    setVisPurpose('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Communication Hub, Campus Safety & Parent Feedback
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Circulars & emergency broadcasts, discipline & health logs, gate visitor passes, and grievance resolution
          </p>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 w-fit">
          {[
            { id: 'communication', label: 'Communication Hub' },
            { id: 'safety', label: 'Discipline, Health & Gate' },
            { id: 'complaints', label: 'Feedback & Complaints' },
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

      {/* COMMUNICATION HUB */}
      {section === 'communication' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form
            onSubmit={handleBroadcast}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-blue-600" /> Send Notice, Circular or Broadcast
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as SimulatedAlertMessage['channel'])}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="SMS">SMS</option>
                  <option value="Email">Email</option>
                  <option value="In-App">In-App Notice</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SimulatedAlertMessage['category'])}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Circular">Circular</option>
                  <option value="Emergency">Emergency Broadcast</option>
                  <option value="PTM">PTM</option>
                  <option value="Fee Reminder">Fee Reminder</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Audience</label>
              <select
                value={targetGroup}
                onChange={(e) => setTargetGroup(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="All Parents (300 Families)">All Parents (300 Families)</option>
                <option value="Class 8A Parents (15 Families)">Class 8A Parents</option>
                <option value="Class 10 Parents (Board Batch)">Class 10 Parents (Board Batch)</option>
                <option value="All Teachers & Staff (25)">All Teachers & Staff (25)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Message Body</label>
              <textarea
                rows={4}
                required
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write circular or urgent school announcement…"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Dispatch Broadcast
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-base font-semibold">Message & Alert Delivery History ({alertsLog.length})</h2>
            <div className="max-h-[460px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {alertsLog.map((m) => (
                <div key={m.id} className="py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      {m.channel} · {m.category} · {m.status}
                    </span>
                    <span className="font-mono">{m.timestamp}</span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">
                    To: {m.recipientName} ({m.recipientContact})
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{m.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DISCIPLINE, HEALTH & GATE */}
      {section === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Gate & Visitors */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Visitor & Early-Leave Gate Pass
            </h2>
            <form onSubmit={handleGatePass} className="space-y-2.5 text-xs">
              <select
                value={passType}
                onChange={(e) => setPassType(e.target.value as 'Visitor' | 'Early Leave Pass')}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Visitor">Campus Visitor Entry</option>
                <option value="Early Leave Pass">Student Early-Leave Pass</option>
              </select>
              <input
                required
                value={visName}
                onChange={(e) => setVisName(e.target.value)}
                placeholder="Visitor / Escort Name"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                value={visPurpose}
                onChange={(e) => setVisPurpose(e.target.value)}
                placeholder="Purpose (e.g., Admission Tour / Dental Appt)"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="w-full py-1.5 rounded-lg bg-blue-600 text-white font-medium cursor-pointer">
                Issue Gate Pass
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {visitors.map((v) => (
                <div key={v.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{v.personName} <span className="font-mono text-slate-400">({v.passNo})</span></p>
                    <p className="text-[11px] text-slate-500">{v.type} · {v.purpose} · In {v.checkIn}</p>
                  </div>
                  {v.status === 'Inside' ? (
                    <button
                      type="button"
                      onClick={() => checkoutVisitor(v.id)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      Check Out
                    </button>
                  ) : (
                    <span className="text-[11px] text-emerald-600">{v.status}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Behaviour & Discipline */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-amber-600" /> Behaviour & Counsellor Log
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const stu = students.find((s) => s.id === bhStudentId);
                if (!stu || !bhSummary.trim()) return;
                addBehaviourLog({
                  studentId: stu.id,
                  studentName: stu.name,
                  className: stu.className,
                  date: TODAY_ISO,
                  type: bhType,
                  summary: bhSummary.trim(),
                  reportedBy: roleProfile.name,
                });
                setBhSummary('');
              }}
              className="space-y-2.5 text-xs"
            >
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={bhStudentId}
                  onChange={(e) => setBhStudentId(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {students.slice(0, 30).map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.className})</option>
                  ))}
                </select>
                <select
                  value={bhType}
                  onChange={(e) => setBhType(e.target.value as BehaviourLog['type'])}
                  className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Appreciation">Appreciation</option>
                  <option value="Warning">Warning</option>
                  <option value="Counselling">Counselling</option>
                  <option value="Discipline">Discipline</option>
                </select>
              </div>
              <input
                required
                value={bhSummary}
                onChange={(e) => setBhSummary(e.target.value)}
                placeholder="Incident or appreciation summary…"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="w-full py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium flex items-center justify-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> Add Behaviour Entry
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {behaviourLogs.map((b) => (
                <div key={b.id} className="py-2.5">
                  <div className="flex justify-between">
                    <strong>{b.studentName} ({b.className})</strong>
                    <span className="font-mono text-[11px] text-slate-400">{b.date}</span>
                  </div>
                  <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">{b.type}</p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{b.summary}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Health & Infirmary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-red-600" /> Infirmary & Health Visits
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const stu = students.find((s) => s.id === hlStudentId);
                if (!stu || !hlComplaint.trim()) return;
                addHealthVisit({
                  studentId: stu.id,
                  studentName: stu.name,
                  className: stu.className,
                  date: TODAY_ISO,
                  time: new Date().toTimeString().slice(0, 5),
                  complaint: hlComplaint.trim(),
                  actionTaken: hlAction.trim() || 'First-aid provided in infirmary.',
                  parentNotified: true,
                  nurseName: 'Sr. Rose Mathew',
                });
                setHlComplaint('');
                setHlAction('');
              }}
              className="space-y-2.5 text-xs"
            >
              <select
                value={hlStudentId}
                onChange={(e) => setHlStudentId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {students.slice(0, 30).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.className})</option>
                ))}
              </select>
              <input
                required
                value={hlComplaint}
                onChange={(e) => setHlComplaint(e.target.value)}
                placeholder="Symptom / Complaint…"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={hlAction}
                onChange={(e) => setHlAction(e.target.value)}
                placeholder="Care / Action taken…"
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="w-full py-1.5 rounded-lg bg-red-600 text-white font-medium cursor-pointer">
                Log Infirmary Visit
              </button>
            </form>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {healthVisits.map((h) => (
                <div key={h.id} className="py-2.5">
                  <div className="flex justify-between">
                    <strong>{h.studentName} ({h.className})</strong>
                    <span className="font-mono text-[11px] text-slate-400">{h.date}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{h.complaint} — {h.actionTaken}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COMPLAINTS & FEEDBACK BOX */}
      {section === 'complaints' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <MessageSquareWarning className="w-4 h-4 text-blue-600" /> Parent Complaints & Feedback Tickets
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {complaints.map((c) => (
              <div key={c.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-400">{c.ticketNo}</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{c.subject}</span>
                    <StatusLabel
                      tone={c.status === 'Resolved' ? 'success' : c.status === 'In Review' ? 'warning' : 'danger'}
                      text={c.status}
                    />
                  </div>
                  <p className="text-slate-500">
                    {c.parentName} (Ward: {c.studentName} · Class {c.className}) · {c.category} · {c.createdAt}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">{c.description}</p>
                  {c.resolutionNote && (
                    <p className="text-emerald-700 dark:text-emerald-400">
                      Resolution: {c.resolutionNote}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={c.status}
                    onChange={(e) =>
                      updateComplaintStatus(
                        c.id,
                        e.target.value as ComplaintItem['status'],
                        c.resolutionNote || 'Reviewed by Principal & Admin Team.'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="Open">Open</option>
                    <option value="In Review">In Review</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

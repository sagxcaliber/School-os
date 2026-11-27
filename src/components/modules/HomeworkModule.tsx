import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Send,
} from 'lucide-react';
import { useSchool } from '../../context/SchoolContext';
import { HomeworkSubmission } from '../../types/school';
import { SingleBarChart } from '../charts/Charts';
import { exportToCsv, Modal, StatusLabel } from '../ui/DataPrimitives';

export const HomeworkModule: React.FC = () => {
  const {
    role,
    roleProfile,
    homeworks,
    homeworkSubmissions,
    students,
    liveMetrics,
    createHomework,
    submitHomework,
    gradeHomework,
    openStudentProfile,
  } = useSchool();

  const [selectedHwId, setSelectedHwId] = useState<string>(homeworks[0]?.id || 'HW-01');
  const [subView, setSubView] = useState<'checker' | 'analytics'>('checker');

  // Assign Homework modal
  const [assignOpen, setAssignOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Mathematics');
  const [className, setClassName] = useState('8A');
  const [dueDate, setDueDate] = useState('2026-11-24');
  const [description, setDescription] = useState('');
  const [attachmentName, setAttachmentName] = useState('Worksheet_Unit5.pdf');
  const [maxMarks, setMaxMarks] = useState('20');

  // Check / Grade Modal
  const [gradingSub, setGradingSub] = useState<HomeworkSubmission | null>(null);
  const [marksInput, setMarksInput] = useState('18');
  const [gradeInput, setGradeInput] = useState('A1');
  const [remarksInput, setRemarksInput] = useState('Well structured and accurate.');

  // Student Submit Modal
  const [submitOpenForHw, setSubmitOpenForHw] = useState<string | null>(null);
  const [uploadFileName, setUploadFileName] = useState('Aarav_Maths_HW_Scan.pdf');
  const [studentNote, setStudentNote] = useState('Completed Q1–Q10 cleanly.');

  const activeHw = homeworks.find((h) => h.id === selectedHwId) || homeworks[0];
  const isParentOrStudent = role === 'parent' || role === 'student';
  const linkedStudent = students.find((s) => s.id === (roleProfile.linkedStudentId || 'STU-8A-01'));

  const activeSubmissions = useMemo(() => {
    if (!activeHw) return [];
    return homeworkSubmissions
      .filter((s) => s.homeworkId === activeHw.id)
      .map((s) => ({
        sub: s,
        student: students.find((st) => st.id === s.studentId),
      }))
      .filter((x) => !!x.student);
  }, [activeHw, homeworkSubmissions, students]);

  const classCompletionChart = useMemo(() => {
    const classes = ['7A', '8A', '8B', '10A'];
    return classes.map((cls) => {
      const ids = homeworks.filter((h) => h.className === cls).map((h) => h.id);
      const subs = homeworkSubmissions.filter((s) => ids.includes(s.homeworkId));
      const done = subs.filter((s) => s.status !== 'missing').length;
      const pct = subs.length ? Math.round((done / subs.length) * 100) : 0;
      return { label: `Class ${cls}`, value: pct, highlight: cls === '8B' };
    });
  }, [homeworkSubmissions, homeworks]);

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createHomework({
      title: title.trim(),
      subject,
      className,
      assignedBy: roleProfile.name,
      dueDate,
      description: description.trim() || 'Complete all questions and attach PDF/photo.',
      attachmentName: attachmentName.trim() || undefined,
      maxMarks: Number(maxMarks) || 20,
    });
    setTitle('');
    setDescription('');
    setAssignOpen(false);
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingSub) return;
    gradeHomework(gradingSub.id, Number(marksInput) || 0, gradeInput, remarksInput);
    setGradingSub(null);
  };

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitOpenForHw || !linkedStudent) return;
    submitHomework(submitOpenForHw, linkedStudent.id, uploadFileName, studentNote);
    setSubmitOpenForHw(null);
  };

  // Parent/Student Focused Homework View
  if (isParentOrStudent && linkedStudent) {
    const myHomeworks = homeworks.filter((h) => h.className === linkedStudent.className);
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Homework Tracker · {linkedStudent.name} (Class {linkedStudent.className})
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Submit pending assignments and review teacher grades & feedback
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myHomeworks.map((hw) => {
            const sub = homeworkSubmissions.find(
              (s) => s.homeworkId === hw.id && s.studentId === linkedStudent.id
            );
            const status = sub?.status || 'missing';
            return (
              <div
                key={hw.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{hw.subject} · {hw.assignedBy}</span>
                    <span className="font-mono">Due {hw.dueDate}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-1.5">
                    {hw.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {hw.description}
                  </p>
                  {hw.attachmentName && (
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" /> {hw.attachmentName}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <StatusLabel
                    tone={
                      status === 'checked'
                        ? 'success'
                        : status === 'submitted'
                        ? 'neutral'
                        : status === 'late'
                        ? 'warning'
                        : 'danger'
                    }
                    text={
                      status === 'checked'
                        ? `Checked · ${sub?.grade} (${sub?.marks}/${hw.maxMarks})`
                        : status === 'submitted'
                        ? 'Submitted · Awaiting Check'
                        : status === 'late'
                        ? 'Late Submission'
                        : 'Pending Submission'
                    }
                  />
                  {status === 'missing' && (
                    <button
                      type="button"
                      onClick={() => setSubmitOpenForHw(hw.id)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Submit Now
                    </button>
                  )}
                </div>
                {sub?.teacherRemarks && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/40 p-2.5 rounded-lg">
                    Teacher Remark: {sub.teacherRemarks}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <Modal
          open={!!submitOpenForHw}
          title="Submit Homework"
          subtitle="Upload scanned pages or PDF document"
          onClose={() => setSubmitOpenForHw(null)}
        >
          <form onSubmit={handleStudentSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">Attachment Filename</label>
              <input
                required
                value={uploadFileName}
                onChange={(e) => setUploadFileName(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Note to Teacher</label>
              <textarea
                rows={3}
                value={studentNote}
                onChange={(e) => setStudentNote(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSubmitOpenForHw(null)}
                className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Submit Homework
              </button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Homework Checker & Completion Analytics
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Assign classwork, inspect student submissions, grade with remarks, and track chronic non-submitters
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSubView('checker')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                subView === 'checker'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Assign & Check
            </button>
            <button
              type="button"
              onClick={() => setSubView('analytics')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                subView === 'analytics'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Class Completion & Defaulters
            </button>
          </div>
          <button
            type="button"
            onClick={() => setAssignOpen(true)}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Assign Homework
          </button>
        </div>
      </div>

      {subView === 'checker' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Homework List */}
          <div className="xl:col-span-4 space-y-2.5">
            {homeworks.map((hw) => {
              const subs = homeworkSubmissions.filter((s) => s.homeworkId === hw.id);
              const done = subs.filter((s) => s.status !== 'missing').length;
              const isSelected = activeHw?.id === hw.id;
              return (
                <button
                  key={hw.id}
                  type="button"
                  onClick={() => setSelectedHwId(hw.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-blue-700 dark:text-blue-400">
                      Class {hw.className} · {hw.subject}
                    </span>
                    <span className="font-mono">Due {hw.dueDate}</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {hw.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-mono tabular-nums">
                    {done}/{subs.length} submitted or checked
                  </p>
                </button>
              );
            })}
          </div>

          {/* Per-Student Submissions Table */}
          {activeHw && (
            <div className="xl:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Class {activeHw.className} · {activeHw.subject} · Assigned by {activeHw.assignedBy}
                  </p>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {activeHw.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {activeHw.description}
                  </p>
                </div>
                {activeHw.attachmentName && (
                  <span className="inline-flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400">
                    <BookOpen className="w-3.5 h-3.5" /> {activeHw.attachmentName}
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-2 font-medium">Roll</th>
                      <th className="py-2 px-2 font-medium">Student</th>
                      <th className="py-2 px-2 font-medium">Submission</th>
                      <th className="py-2 px-2 font-medium">Grade / Marks</th>
                      <th className="py-2 px-2 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {activeSubmissions.map(({ sub, student }) => {
                      if (!student) return null;
                      return (
                        <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-2 font-mono text-slate-500">
                            {String(student.rollNo).padStart(2, '0')}
                          </td>
                          <td className="py-2.5 px-2">
                            <button
                              type="button"
                              onClick={() => openStudentProfile(student.id)}
                              className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 cursor-pointer"
                            >
                              {student.name}
                            </button>
                            {sub.fileName && (
                              <p className="text-[11px] text-slate-500 font-mono">{sub.fileName}</p>
                            )}
                          </td>
                          <td className="py-2.5 px-2">
                            <StatusLabel
                              tone={
                                sub.status === 'checked'
                                  ? 'success'
                                  : sub.status === 'submitted'
                                  ? 'neutral'
                                  : sub.status === 'late'
                                  ? 'warning'
                                  : 'danger'
                              }
                              text={
                                sub.status === 'checked'
                                  ? 'Checked'
                                  : sub.status === 'submitted'
                                  ? 'Submitted'
                                  : sub.status === 'late'
                                  ? 'Late'
                                  : 'Missing'
                              }
                            />
                          </td>
                          <td className="py-2.5 px-2 font-mono">
                            {sub.status === 'checked'
                              ? `${sub.grade} (${sub.marks}/${activeHw.maxMarks})`
                              : '—'}
                          </td>
                          <td className="py-2.5 px-2 text-right space-x-2">
                            {sub.status === 'missing' && (
                              <button
                                type="button"
                                onClick={() =>
                                  submitHomework(
                                    activeHw.id,
                                    student.id,
                                    `${student.name.split(' ')[0]}_ManualUpload.pdf`,
                                    'Submitted in class notebook'
                                  )
                                }
                                className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                Mark Submitted
                              </button>
                            )}
                            {sub.status !== 'missing' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setGradingSub(sub);
                                  setMarksInput(String(sub.marks ?? activeHw.maxMarks - 2));
                                  setGradeInput(sub.grade ?? 'A1');
                                  setRemarksInput(sub.teacherRemarks ?? 'Good conceptual clarity.');
                                }}
                                className="px-2.5 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                              >
                                {sub.status === 'checked' ? 'Edit Grade' : 'Check & Grade'}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ANALYTICS & NEVER-SUBMITTERS */}
      {subView === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Class-Wise Homework Completion %
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Section 8B highlighted in amber for immediate mentor intervention
            </p>
            <SingleBarChart data={classCompletionChart} />
          </div>

          <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                Students With Repeated Missing Homework
              </h2>
              <button
                type="button"
                onClick={() =>
                  exportToCsv(
                    'homework-missing-report.csv',
                    liveMetrics.neverSubmitStudents.map((x) => ({
                      AdmissionNo: x.student.admissionNo,
                      Student: x.student.name,
                      Class: x.student.className,
                      Parent: x.student.parentName,
                      ParentPhone: x.student.parentPhone,
                      MissingAssignments: x.missingCount,
                    }))
                  )
                }
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> CSV
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
              {liveMetrics.neverSubmitStudents.slice(0, 10).map((item) => (
                <div key={item.student.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <button
                      type="button"
                      onClick={() => openStudentProfile(item.student.id)}
                      className="font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 cursor-pointer"
                    >
                      {item.student.name}
                    </button>
                    <p className="text-[11px] text-slate-500">
                      Class {item.student.className} · Parent: {item.student.parentName}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-red-700 dark:text-red-400">
                    {item.missingCount} missing
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN HOMEWORK MODAL */}
      <Modal
        open={assignOpen}
        title="Assign New Class Homework"
        subtitle="Automatically notifies students & parents in the selected class"
        onClose={() => setAssignOpen(false)}
      >
        <form onSubmit={handleAssignSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Assignment Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Algebraic Identities Practice Sheet 5"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="Social Science">Social Science</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Class</label>
              <select
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {['8A', '8B', '9A', '10A', '7A', '6A'].map((c) => (
                  <option key={c} value={c}>
                    Class {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Attachment File</label>
              <input
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Max Marks</label>
              <input
                type="number"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Instructions</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write clear instructions for students and parents..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignOpen(false)}
              className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
            >
              Publish Homework
            </button>
          </div>
        </form>
      </Modal>

      {/* CHECK & GRADE MODAL */}
      <Modal
        open={!!gradingSub}
        title="Check Homework & Return Grade"
        onClose={() => setGradingSub(null)}
      >
        <form onSubmit={handleGradeSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Marks Awarded</label>
              <input
                type="number"
                min={0}
                max={activeHw?.maxMarks || 20}
                value={marksInput}
                onChange={(e) => setMarksInput(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Grade</label>
              <select
                value={gradeInput}
                onChange={(e) => setGradeInput(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="A1">A1 (Outstanding)</option>
                <option value="A2">A2 (Very Good)</option>
                <option value="B1">B1 (Good)</option>
                <option value="B2">B2 (Needs Polish)</option>
                <option value="C1">C1 (Redo Requested)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Teacher Remarks</label>
            <textarea
              rows={3}
              value={remarksInput}
              onChange={(e) => setRemarksInput(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setGradingSub(null)}
              className="px-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Save & Return to Student
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

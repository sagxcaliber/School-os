import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { generateSeedState, ROLE_PROFILES, TODAY_ISO } from '../data/seedData';
import { TRANSLATIONS } from '../i18n/translations';
import {
  AdmissionLead,
  AttendanceRecord,
  AttendanceStatus,
  AuditEntry,
  BehaviourLog,
  ComplaintItem,
  ExamMark,
  ExpenseRecord,
  FeePayment,
  HealthVisit,
  HomeworkAssignment,
  HomeworkSubmission,
  InventoryItem,
  Language,
  LeaveRequest,
  LibraryBook,
  PayrollSlip,
  PTMEvent,
  PTMSlot,
  RoleProfile,
  SchoolEvent,
  SchoolSettings,
  SimulatedAlertMessage,
  StaffMember,
  Student,
  ThemeMode,
  TimetableSlot,
  TransportRoute,
  UserRole,
  VisitorEntry,
} from '../types/school';

export interface ToastItem {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface SmartInsight {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  targetTab: string;
  metric: string;
}

interface SchoolContextValue {
  // Navigation & UI Preferences
  role: UserRole;
  roleProfile: RoleProfile;
  switchRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedStudentId: string;
  openStudentProfile: (studentId: string) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  language: Language;
  toggleLanguage: () => void;
  t: (typeof TRANSLATIONS)['en'];
  parentMobilePreview: boolean;
  setParentMobilePreview: (v: boolean) => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (v: boolean) => void;

  // Demo Guided Flow (5 steps)
  demoStep: number | null; // 1..5 or null
  startDemoMode: () => void;
  setDemoStep: (step: number | null) => void;
  jumpToDemoStep: (step: number) => void;

  // Toasts
  toasts: ToastItem[];
  pushToast: (title: string, subtitle?: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;

  // Data Collections
  settings: SchoolSettings;
  updateSettings: (patch: Partial<SchoolSettings>) => void;
  staff: StaffMember[];
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  workingDates: string[];
  feeStructures: ReturnType<typeof generateSeedState>['feeStructures'];
  feePayments: FeePayment[];
  expenses: ExpenseRecord[];
  payrollSlips: PayrollSlip[];
  homeworks: HomeworkAssignment[];
  homeworkSubmissions: HomeworkSubmission[];
  ptms: PTMEvent[];
  ptmSlots: PTMSlot[];
  admissions: AdmissionLead[];
  examSchedules: ReturnType<typeof generateSeedState>['examSchedules'];
  examMarks: ExamMark[];
  timetable: TimetableSlot[];
  transportRoutes: TransportRoute[];
  libraryBooks: LibraryBook[];
  inventory: InventoryItem[];
  leaveRequests: LeaveRequest[];
  events: SchoolEvent[];
  behaviourLogs: BehaviourLog[];
  healthVisits: HealthVisit[];
  visitors: VisitorEntry[];
  complaints: ComplaintItem[];
  alertsLog: SimulatedAlertMessage[];
  auditLogs: AuditEntry[];

  // Live Derived Analytics
  liveMetrics: {
    totalStudents: number;
    presentTodayCount: number;
    absentTodayCount: number;
    lateTodayCount: number;
    todayAttendancePct: number;
    feesCollectedToday: number;
    totalFeesCollected: number;
    totalAnnualFeeTarget: number;
    totalPendingDues: number;
    collectionRatePct: number;
    absentTeachers: StaffMember[];
    lowAttendanceStudents: Array<{ student: Student; pct: number }>;
    neverSubmitStudents: Array<{ student: Student; missingCount: number }>;
    smartInsights: SmartInsight[];
  };

  // Interactive Mutations
  markStudentAttendance: (studentId: string, status: AttendanceStatus, date?: string) => void;
  markClassAllPresent: (className: string, date?: string) => void;
  updateStaffAttendance: (staffId: string, status: StaffMember['statusToday']) => void;

  collectFee: (input: {
    studentId: string;
    amount: number;
    discount: number;
    mode: FeePayment['mode'];
    term: string;
    remarks: string;
  }) => FeePayment | null;
  sendFeeReminder: (studentIds: string[]) => void;
  addExpense: (input: Omit<ExpenseRecord, 'id'>) => void;
  releasePayrollSlip: (slipId: string, bonusDelta?: number) => void;

  createHomework: (input: Omit<HomeworkAssignment, 'id' | 'assignedDate'>) => void;
  submitHomework: (homeworkId: string, studentId: string, fileName: string, note: string) => void;
  gradeHomework: (submissionId: string, marks: number, grade: string, remarks: string) => void;

  schedulePTM: (input: Omit<PTMEvent, 'id'> & { slotCount: number }) => void;
  bookPTMSlot: (slotId: string, studentId: string) => void;
  reschedulePTMSlot: (oldSlotId: string, newSlotId: string, studentId: string) => void;
  updatePTMSlotNotes: (
    slotId: string,
    attendanceStatus: PTMSlot['attendanceStatus'],
    teacherNotes: string,
    actionPoints: string
  ) => void;

  addAdmissionLead: (input: Omit<AdmissionLead, 'id' | 'enquiryNo' | 'createdAt'>) => void;
  advanceAdmissionStage: (leadId: string, stage: AdmissionLead['stage']) => void;
  saveExamMark: (examName: string, studentId: string, subject: string, obtainedMarks: number) => void;
  promotionOverrides: Record<string, 'Promoted' | 'Compartment' | 'Detained' | 'Graduated'>;
  promotedFromMap: Record<string, string>;
  setPromotionOverride: (studentId: string, decision: 'Promoted' | 'Compartment' | 'Detained' | 'Graduated') => void;
  executeClassPromotion: (className: string) => void;
  assignSubstituteTeacher: (slotId: string, substituteStaffId: string) => void;

  sendBroadcastMessage: (input: {
    channel: SimulatedAlertMessage['channel'];
    category: SimulatedAlertMessage['category'];
    recipientName: string;
    recipientContact: string;
    message: string;
  }) => void;

  toggleBusStatus: (routeId: string, status: TransportRoute['liveStatus']) => void;
  issueLibraryBook: (bookId: string, studentId: string) => void;
  returnLibraryBook: (bookId: string, studentId: string) => void;
  restockInventory: (itemId: string, qty: number) => void;
  reviewLeaveRequest: (leaveId: string, decision: 'Approved' | 'Rejected') => void;
  submitLeaveRequest: (input: Omit<LeaveRequest, 'id' | 'status' | 'appliedAt'>) => void;
  addSchoolEvent: (input: Omit<SchoolEvent, 'id'>) => void;
  addBehaviourLog: (input: Omit<BehaviourLog, 'id'>) => void;
  addHealthVisit: (input: Omit<HealthVisit, 'id'>) => void;
  addVisitorPass: (input: Omit<VisitorEntry, 'id' | 'passNo' | 'status'>) => void;
  checkoutVisitor: (visitorId: string) => void;
  submitComplaint: (input: Omit<ComplaintItem, 'id' | 'ticketNo' | 'createdAt' | 'status'>) => void;
  updateComplaintStatus: (complaintId: string, status: ComplaintItem['status'], resolutionNote: string) => void;
}

const SchoolContext = createContext<SchoolContextValue | null>(null);

const formatNowTimestamp = () => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${TODAY_ISO} ${hh}:${mm}`;
};

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const seed = useMemo(() => generateSeedState(), []);

  const [role, setRole] = useState<UserRole>('owner');
  const [activeTab, setActiveTab] = useState<string>('command');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('STU-8A-01');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [language, setLanguage] = useState<Language>('en');
  const [parentMobilePreview, setParentMobilePreview] = useState<boolean>(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Core Data States
  const [settings, setSettings] = useState<SchoolSettings>(seed.settings);
  const [staff, setStaff] = useState<StaffMember[]>(seed.staff);
  const [students, setStudents] = useState<Student[]>(seed.students);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(seed.attendanceRecords);
  const [feePayments, setFeePayments] = useState<FeePayment[]>(seed.feePayments);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>(seed.expenses);
  const [payrollSlips, setPayrollSlips] = useState<PayrollSlip[]>(seed.payrollSlips);
  const [homeworks, setHomeworks] = useState<HomeworkAssignment[]>(seed.homeworks);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<HomeworkSubmission[]>(seed.homeworkSubmissions);
  const [ptms, setPtms] = useState<PTMEvent[]>(seed.ptms);
  const [ptmSlots, setPtmSlots] = useState<PTMSlot[]>(seed.ptmSlots);
  const [admissions, setAdmissions] = useState<AdmissionLead[]>(seed.admissions);
  const [examMarks, setExamMarks] = useState<ExamMark[]>(seed.examMarks);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(seed.timetable);
  const [transportRoutes, setTransportRoutes] = useState<TransportRoute[]>(seed.transportRoutes);
  const [libraryBooks, setLibraryBooks] = useState<LibraryBook[]>(seed.libraryBooks);
  const [inventory, setInventory] = useState<InventoryItem[]>(seed.inventory);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(seed.leaveRequests);
  const [events, setEvents] = useState<SchoolEvent[]>(seed.events);
  const [behaviourLogs, setBehaviourLogs] = useState<BehaviourLog[]>(seed.behaviourLogs);
  const [healthVisits, setHealthVisits] = useState<HealthVisit[]>(seed.healthVisits);
  const [visitors, setVisitors] = useState<VisitorEntry[]>(seed.visitors);
  const [complaints, setComplaints] = useState<ComplaintItem[]>(seed.complaints);
  const [alertsLog, setAlertsLog] = useState<SimulatedAlertMessage[]>(seed.alertsLog);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>(seed.auditLogs);
  const [promotionOverrides, setPromotionOverrides] = useState<
    Record<string, 'Promoted' | 'Compartment' | 'Detained' | 'Graduated'>
  >({});
  const [promotedFromMap, setPromotedFromMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const roleProfile = useMemo(
    () => ROLE_PROFILES.find((r) => r.role === role) || ROLE_PROFILES[0],
    [role]
  );

  const pushToast = (title: string, subtitle?: string, tone: ToastItem['tone'] = 'success') => {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, title, subtitle, tone }, ...prev].slice(0, 4));
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const appendAudit = (module: string, action: string, details: string, customRole?: UserRole) => {
    const actor = ROLE_PROFILES.find((r) => r.role === (customRole || role)) || roleProfile;
    const entry: AuditEntry = {
      id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: formatNowTimestamp(),
      actorName: actor.name,
      actorRole: actor.role,
      module,
      action,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const switchRole = (nextRole: UserRole) => {
    setRole(nextRole);
    const defaultTabByRole: Record<UserRole, string> = {
      owner: 'command',
      principal: 'command',
      teacher: 'attendance',
      accountant: 'finance',
      parent: 'portal',
      student: 'portal',
    };
    setActiveTab(defaultTabByRole[nextRole]);
    const prof = ROLE_PROFILES.find((p) => p.role === nextRole);
    pushToast(`Switched to ${prof?.title || nextRole}`, `Viewing workspace as ${prof?.name}`, 'info');
  };

  const openStudentProfile = (studentId: string) => {
    setSelectedStudentId(studentId);
    setActiveTab('students');
  };

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'));

  const jumpToDemoStep = (step: number) => {
    setDemoStep(step);
    if (step === 1) {
      setRole('teacher');
      setActiveTab('attendance');
    } else if (step === 2) {
      setRole('accountant');
      setActiveTab('finance');
    } else if (step === 3) {
      setRole('teacher');
      setActiveTab('homework');
    } else if (step === 4) {
      setRole('owner');
      setActiveTab('ptm');
    } else if (step === 5) {
      setRole('owner');
      setActiveTab('command');
    }
  };

  const startDemoMode = () => {
    jumpToDemoStep(1);
    pushToast('Guided Demo Started', 'Follow the 5-step story bar at the top of your workspace.', 'info');
  };

  // Live Derived Analytics
  const liveMetrics = useMemo(() => {
    const todayRecs = attendanceRecords.filter((r) => r.date === TODAY_ISO);
    const presentTodayCount = todayRecs.filter((r) => r.status === 'present').length;
    const absentTodayCount = todayRecs.filter((r) => r.status === 'absent').length;
    const lateTodayCount = todayRecs.filter((r) => r.status === 'late').length;
    const todayAttendancePct = students.length
      ? Number((((presentTodayCount + lateTodayCount) / students.length) * 100).toFixed(1))
      : 0;

    const feesCollectedToday = feePayments
      .filter((p) => p.date === TODAY_ISO)
      .reduce((acc, p) => acc + p.amount, 0);

    const totalFeesCollected = students.reduce((acc, s) => acc + s.feePaidTotal, 0);
    const totalAnnualFeeTarget = students.reduce((acc, s) => acc + s.annualFeeTotal, 0);
    const totalPendingDues = students.reduce((acc, s) => acc + s.feeDueTotal, 0);
    const collectionRatePct = totalAnnualFeeTarget
      ? Number(((totalFeesCollected / totalAnnualFeeTarget) * 100).toFixed(1))
      : 0;

    const absentTeachers = staff.filter((s) => s.statusToday !== 'present');

    // Compute per-student attendance %
    const byStudent = new Map<string, { present: number; total: number }>();
    for (const r of attendanceRecords) {
      const curr = byStudent.get(r.studentId) || { present: 0, total: 0 };
      curr.total += 1;
      if (r.status === 'present' || r.status === 'late') curr.present += 1;
      byStudent.set(r.studentId, curr);
    }

    const lowAttendanceStudents: Array<{ student: Student; pct: number }> = [];
    for (const stu of students) {
      const stat = byStudent.get(stu.id);
      if (stat && stat.total > 0) {
        const pct = Number(((stat.present / stat.total) * 100).toFixed(1));
        if (pct < settings.lowAttendanceThreshold) {
          lowAttendanceStudents.push({ student: stu, pct });
        }
      }
    }

    // Never submit homework report
    const missingMap = new Map<string, number>();
    for (const sub of homeworkSubmissions) {
      if (sub.status === 'missing') {
        missingMap.set(sub.studentId, (missingMap.get(sub.studentId) || 0) + 1);
      }
    }
    const neverSubmitStudents: Array<{ student: Student; missingCount: number }> = [];
    for (const [stuId, count] of missingMap.entries()) {
      const stu = students.find((s) => s.id === stuId);
      if (stu) neverSubmitStudents.push({ student: stu, missingCount: count });
    }
    neverSubmitStudents.sort((a, b) => b.missingCount - a.missingCount);

    // At-risk students (low attendance + pending fees)
    const atRiskCount = lowAttendanceStudents.filter((x) => x.student.feeDueTotal > 0).length;

    // Class 8B completion
    const hw8B = homeworks.filter((h) => h.className === '8B').map((h) => h.id);
    const subs8B = homeworkSubmissions.filter((s) => hw8B.includes(s.homeworkId));
    const done8B = subs8B.filter((s) => s.status !== 'missing').length;
    const pct8B = subs8B.length ? Math.round((done8B / subs8B.length) * 100) : 100;

    const smartInsights: SmartInsight[] = [
      {
        id: 'INS-1',
        severity: 'critical',
        title: `${atRiskCount} students flagged at risk (Attendance <${settings.lowAttendanceThreshold}% + Pending Dues)`,
        detail: 'Counsellor & accounts follow-up recommended before Unit Test 2 admit cards are issued.',
        targetTab: 'attendance',
        metric: `${atRiskCount} students`,
      },
      {
        id: 'INS-2',
        severity: 'warning',
        title: `Class 8B homework completion at ${pct8B}% (down 20% vs school avg)`,
        detail: 'English & Essay assignments show elevated missing submissions in Section 8B.',
        targetTab: 'homework',
        metric: `${pct8B}% done`,
      },
      {
        id: 'INS-3',
        severity: 'warning',
        title: `${absentTeachers.length} teachers unavailable today — substitute allocation needed`,
        detail: `${absentTeachers.map((t) => t.name).join(', ')} have scheduled periods in Classes 8A, 8B & 9A.`,
        targetTab: 'timetable',
        metric: `${absentTeachers.length} staff`,
      },
      {
        id: 'INS-4',
        severity: 'info',
        title: `${inventory.filter((i) => i.stock < i.minThreshold).length} inventory items below reorder threshold`,
        detail: 'Winter Blazers (Medium), Class 8 NCERT Bundles, and Exam Answer Booklets need restocking.',
        targetTab: 'inventory',
        metric: 'Low stock',
      },
    ];

    return {
      totalStudents: students.length,
      presentTodayCount,
      absentTodayCount,
      lateTodayCount,
      todayAttendancePct,
      feesCollectedToday,
      totalFeesCollected,
      totalAnnualFeeTarget,
      totalPendingDues,
      collectionRatePct,
      absentTeachers,
      lowAttendanceStudents,
      neverSubmitStudents,
      smartInsights,
    };
  }, [attendanceRecords, feePayments, homeworkSubmissions, homeworks, inventory, settings.lowAttendanceThreshold, staff, students]);

  // --- MUTATIONS ---

  const markStudentAttendance = (studentId: string, status: AttendanceStatus, date = TODAY_ISO) => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) return;

    setAttendanceRecords((prev) => {
      const idx = prev.findIndex((r) => r.date === date && r.studentId === studentId);
      const updated: AttendanceRecord = {
        date,
        studentId,
        status,
        markedBy: roleProfile.name,
        markedAt: formatNowTimestamp(),
      };
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });

    appendAudit('Attendance', `Marked ${status.toUpperCase()}`, `${stu.name} (${stu.className}) on ${date}`);

    if (status === 'absent' && settings.whatsappAutoAbsentAlert) {
      const alertMsg: SimulatedAlertMessage = {
        id: `MSG-${Date.now()}`,
        channel: 'WhatsApp',
        recipientName: stu.parentName,
        recipientContact: stu.parentPhone,
        studentName: stu.name,
        category: 'Absence',
        message: `Shantiniketan Public School: Dear ${stu.parentName}, your ward ${stu.name} (Class ${stu.className}) was marked ABSENT today (${date}). Please confirm reason in VidyaSetu Parent App.`,
        timestamp: formatNowTimestamp(),
        status: 'Delivered',
      };
      setAlertsLog((prev) => [alertMsg, ...prev]);
      pushToast(
        `${stu.name} marked Absent`,
        `Auto WhatsApp alert dispatched to ${stu.parentName} (${stu.parentPhone})`,
        'warning'
      );
    } else {
      pushToast(`${stu.name} marked ${status}`, `Class ${stu.className} · ${date}`, 'success');
    }
  };

  const markClassAllPresent = (className: string, date = TODAY_ISO) => {
    const classIds = new Set(students.filter((s) => s.className === className).map((s) => s.id));
    setAttendanceRecords((prev) => {
      const filtered = prev.filter((r) => !(r.date === date && classIds.has(r.studentId)));
      const additions: AttendanceRecord[] = Array.from(classIds).map((id) => ({
        date,
        studentId: id,
        status: 'present',
        markedBy: roleProfile.name,
        markedAt: formatNowTimestamp(),
      }));
      return [...filtered, ...additions];
    });
    appendAudit('Attendance', 'Mark All Present', `Class ${className} (${classIds.size} students) on ${date}`);
    pushToast(`Class ${className}: All ${classIds.size} students marked Present`, `Saved for ${date}`);
  };

  const updateStaffAttendance = (staffId: string, status: StaffMember['statusToday']) => {
    const member = staff.find((s) => s.id === staffId);
    setStaff((prev) =>
      prev.map((s) =>
        s.id === staffId
          ? {
              ...s,
              statusToday: status,
              checkInTime: status === 'present' ? s.checkInTime || '07:55' : null,
            }
          : s
      )
    );
    if (member) {
      appendAudit('Staff Attendance', `Marked ${status}`, `${member.name}`);
      pushToast(`${member.name} marked ${status}`);
    }
  };

  const collectFee = (input: {
    studentId: string;
    amount: number;
    discount: number;
    mode: FeePayment['mode'];
    term: string;
    remarks: string;
  }) => {
    const stu = students.find((s) => s.id === input.studentId);
    if (!stu) return null;

    const receiptNum = `SPS/26-27/${2600 + feePayments.length + 1}`;
    const payment: FeePayment = {
      id: `PAY-${Date.now()}`,
      receiptNo: receiptNum,
      studentId: stu.id,
      studentName: stu.name,
      className: stu.className,
      amount: input.amount,
      discount: input.discount,
      mode: input.mode,
      date: TODAY_ISO,
      term: input.term,
      collectedBy: roleProfile.name,
      remarks: input.remarks || 'Fee installment collected',
    };

    setFeePayments((prev) => [payment, ...prev]);
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== stu.id) return s;
        const settled = input.amount + input.discount;
        const newPaid = Math.min(s.annualFeeTotal, s.feePaidTotal + settled);
        const newDue = Math.max(0, s.annualFeeTotal - newPaid);
        const newStatus: Student['feeStatus'] = newDue === 0 ? 'paid' : 'partial';
        return {
          ...s,
          feePaidTotal: newPaid,
          feeDueTotal: newDue,
          feeStatus: newStatus,
          lastPaymentDate: TODAY_ISO,
        };
      })
    );

    const receiptMsg: SimulatedAlertMessage = {
      id: `MSG-${Date.now()}`,
      channel: 'WhatsApp',
      recipientName: stu.parentName,
      recipientContact: stu.parentPhone,
      studentName: stu.name,
      category: 'Fee Reminder',
      message: `Thank you! Fee receipt ${receiptNum} for ₹${input.amount.toLocaleString('en-IN')} (${input.term}) received for ${stu.name}.`,
      timestamp: formatNowTimestamp(),
      status: 'Delivered',
    };
    setAlertsLog((prev) => [receiptMsg, ...prev]);
    appendAudit('Finance', 'Fee Collected', `${receiptNum} · ${stu.name} (${stu.className}) · ₹${input.amount.toLocaleString('en-IN')}`);
    pushToast(`Receipt ${receiptNum} Generated`, `₹${input.amount.toLocaleString('en-IN')} collected from ${stu.name}`);
    return payment;
  };

  const sendFeeReminder = (studentIds: string[]) => {
    const targets = students.filter((s) => studentIds.includes(s.id) && s.feeDueTotal > 0);
    const msgs: SimulatedAlertMessage[] = targets.map((stu, i) => ({
      id: `MSG-${Date.now()}-${i}`,
      channel: 'WhatsApp',
      recipientName: stu.parentName,
      recipientContact: stu.parentPhone,
      studentName: stu.name,
      category: 'Fee Reminder',
      message: `Reminder: Pending school fee of ₹${stu.feeDueTotal.toLocaleString('en-IN')} for ${stu.name} (Class ${stu.className}). Pay via VidyaSetu Parent App or Accounts Desk.`,
      timestamp: formatNowTimestamp(),
      status: 'Delivered',
    }));
    setAlertsLog((prev) => [...msgs, ...prev]);
    appendAudit('Finance', 'Fee Reminders Sent', `Dispatched to ${targets.length} parent(s)`);
    pushToast(`Fee reminder sent to ${targets.length} parent(s)`, 'Delivered via WhatsApp & SMS');
  };

  const addExpense = (input: Omit<ExpenseRecord, 'id'>) => {
    const rec: ExpenseRecord = { ...input, id: `EXP-${Date.now()}` };
    setExpenses((prev) => [rec, ...prev]);
    appendAudit('Finance', 'Expense Recorded', `${input.category}: ₹${input.amount.toLocaleString('en-IN')} (${input.vendor})`);
    pushToast('Expense Recorded', `₹${input.amount.toLocaleString('en-IN')} · ${input.category}`);
  };

  const releasePayrollSlip = (slipId: string, bonusDelta = 0) => {
    setPayrollSlips((prev) =>
      prev.map((slip) => {
        if (slip.id !== slipId) return slip;
        const newBonus = slip.bonus + bonusDelta;
        return {
          ...slip,
          bonus: newBonus,
          netPay: slip.baseSalary + slip.allowances + newBonus - slip.pfDeduction - slip.tdsDeduction - slip.leaveDeduction,
          status: 'Paid',
          paidDate: TODAY_ISO,
        };
      })
    );
    appendAudit('Payroll', 'Salary Disbursed', `Payslip ${slipId} marked Paid`);
    pushToast('Salary Disbursed', `Payslip ${slipId} updated & marked Paid`);
  };

  const createHomework = (input: Omit<HomeworkAssignment, 'id' | 'assignedDate'>) => {
    const hwId = `HW-${Date.now().toString().slice(-4)}`;
    const hw: HomeworkAssignment = { ...input, id: hwId, assignedDate: TODAY_ISO };
    setHomeworks((prev) => [hw, ...prev]);

    const classStudents = students.filter((s) => s.className === input.className);
    const subs: HomeworkSubmission[] = classStudents.map((stu) => ({
      id: `SUB-${hwId}-${stu.id}`,
      homeworkId: hwId,
      studentId: stu.id,
      status: 'missing',
    }));
    setHomeworkSubmissions((prev) => [...subs, ...prev]);

    setAlertsLog((prev) => [
      {
        id: `MSG-${Date.now()}`,
        channel: 'In-App',
        recipientName: `Class ${input.className} Students & Parents`,
        recipientContact: `${classStudents.length} Families`,
        category: 'Homework',
        message: `New ${input.subject} homework assigned: "${input.title}" (Due ${input.dueDate}).`,
        timestamp: formatNowTimestamp(),
        status: 'Delivered',
      },
      ...prev,
    ]);
    appendAudit('Homework', 'Assigned Homework', `${input.className} · ${input.subject}: ${input.title}`);
    pushToast('Homework Assigned', `${input.title} · Notified ${classStudents.length} students in ${input.className}`);
  };

  const submitHomework = (homeworkId: string, studentId: string, fileName: string, note: string) => {
    setHomeworkSubmissions((prev) => {
      const exists = prev.some((s) => s.homeworkId === homeworkId && s.studentId === studentId);
      if (exists) {
        return prev.map((s) =>
          s.homeworkId === homeworkId && s.studentId === studentId
            ? {
                ...s,
                status: 'submitted',
                submittedAt: formatNowTimestamp(),
                fileName: fileName || 'Homework_Scan.pdf',
                studentNote: note,
              }
            : s
        );
      }
      return [
        {
          id: `SUB-${homeworkId}-${studentId}`,
          homeworkId,
          studentId,
          status: 'submitted',
          submittedAt: formatNowTimestamp(),
          fileName: fileName || 'Homework_Scan.pdf',
          studentNote: note,
        },
        ...prev,
      ];
    });
    appendAudit('Homework', 'Student Submitted', `Homework ${homeworkId} submitted by ${studentId}`);
    pushToast('Homework Submitted', 'Teacher can now review and grade your upload.');
  };

  const gradeHomework = (submissionId: string, marks: number, grade: string, remarks: string) => {
    setHomeworkSubmissions((prev) =>
      prev.map((s) =>
        s.id === submissionId
          ? {
              ...s,
              status: 'checked',
              marks,
              grade,
              teacherRemarks: remarks,
              checkedAt: formatNowTimestamp(),
            }
          : s
      )
    );
    appendAudit('Homework', 'Checked & Graded', `Submission ${submissionId} graded ${grade} (${marks} marks)`);
    pushToast('Homework Checked & Returned', `Grade ${grade} · ${marks} marks saved`);
  };

  const schedulePTM = (input: Omit<PTMEvent, 'id'> & { slotCount: number }) => {
    const ptmId = `PTM-${Date.now().toString().slice(-4)}`;
    const { slotCount, ...eventData } = input;
    const newPtm: PTMEvent = { ...eventData, id: ptmId };
    setPtms((prev) => [newPtm, ...prev]);

    // Generate slots
    const [startH, startM] = input.startTime.split(':').map(Number);
    const newSlots: PTMSlot[] = [];
    for (let i = 0; i < slotCount; i++) {
      const totalStart = startH * 60 + startM + i * input.slotDurationMin;
      const totalEnd = totalStart + input.slotDurationMin;
      const fmt = (m: number) => {
        const hh = Math.floor(m / 60);
        const mm = m % 60;
        const suffix = hh >= 12 ? 'PM' : 'AM';
        const h12 = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
        return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${suffix}`;
      };
      newSlots.push({
        id: `SLOT-${ptmId}-${i + 1}`,
        ptmId,
        timeRange: `${fmt(totalStart)} – ${fmt(totalEnd)}`,
        reminderSent: false,
        attendanceStatus: 'pending',
      });
    }
    setPtmSlots((prev) => [...newSlots, ...prev]);

    setAlertsLog((prev) => [
      {
        id: `MSG-${Date.now()}`,
        channel: 'WhatsApp',
        recipientName: `Parents of ${input.className}`,
        recipientContact: `Auto-Broadcast (${input.notifyChannels.join(', ')})`,
        category: 'PTM',
        message: `PTM Scheduled: "${input.title}" on ${input.date} (${input.startTime}–${input.endTime}) in ${input.roomNo}. Tap to book your slot.`,
        timestamp: formatNowTimestamp(),
        status: 'Delivered',
      },
      ...prev,
    ]);
    appendAudit('PTM', 'PTM Scheduled', `${input.title} for ${input.className} on ${input.date} (${slotCount} slots)`);
    pushToast('PTM Scheduled & Parents Notified', `${slotCount} bookable slots published via ${input.notifyChannels.join(', ')}`);
  };

  const bookPTMSlot = (slotId: string, studentId: string) => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) return;
    setPtmSlots((prev) =>
      prev.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              studentId: stu.id,
              studentName: stu.name,
              parentName: stu.parentName,
              bookedAt: formatNowTimestamp(),
              reminderSent: true,
            }
          : slot
      )
    );
    setAlertsLog((prev) => [
      {
        id: `MSG-${Date.now()}`,
        channel: 'SMS',
        recipientName: stu.parentName,
        recipientContact: stu.parentPhone,
        studentName: stu.name,
        category: 'PTM',
        message: `PTM Slot Confirmed for ${stu.name}. Reminder scheduled 24 hours prior to meeting.`,
        timestamp: formatNowTimestamp(),
        status: 'Delivered',
      },
      ...prev,
    ]);
    appendAudit('PTM', 'Slot Booked', `${stu.parentName} booked slot ${slotId} for ${stu.name}`);
    pushToast('PTM Slot Confirmed', `1-day prior reminder armed for ${stu.parentName}`);
  };

  const reschedulePTMSlot = (oldSlotId: string, newSlotId: string, studentId: string) => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) return;
    setPtmSlots((prev) =>
      prev.map((slot) => {
        if (slot.id === oldSlotId) {
          return {
            ...slot,
            studentId: undefined,
            studentName: undefined,
            parentName: undefined,
            bookedAt: undefined,
            reminderSent: false,
          };
        }
        if (slot.id === newSlotId) {
          return {
            ...slot,
            studentId: stu.id,
            studentName: stu.name,
            parentName: stu.parentName,
            bookedAt: formatNowTimestamp(),
            reminderSent: true,
          };
        }
        return slot;
      })
    );
    appendAudit('PTM', 'Slot Rescheduled', `${stu.parentName} moved from ${oldSlotId} to ${newSlotId}`);
    pushToast('PTM Slot Rescheduled', 'Updated confirmation sent to parent & teacher.');
  };

  const updatePTMSlotNotes = (
    slotId: string,
    attendanceStatus: PTMSlot['attendanceStatus'],
    teacherNotes: string,
    actionPoints: string
  ) => {
    setPtmSlots((prev) =>
      prev.map((s) =>
        s.id === slotId ? { ...s, attendanceStatus, teacherNotes, actionPoints } : s
      )
    );
    appendAudit('PTM', 'Meeting Notes Saved', `Slot ${slotId} marked ${attendanceStatus}`);
    pushToast('Meeting Notes Saved', `Status updated to ${attendanceStatus}`);
  };

  const addAdmissionLead = (input: Omit<AdmissionLead, 'id' | 'enquiryNo' | 'createdAt'>) => {
    const lead: AdmissionLead = {
      ...input,
      id: `ADM-${Date.now()}`,
      enquiryNo: `ENQ-2026-${108 + admissions.length}`,
      createdAt: TODAY_ISO,
    };
    setAdmissions((prev) => [lead, ...prev]);
    appendAudit('Admissions', 'New Enquiry Added', `${lead.enquiryNo} · ${lead.studentName} (${lead.applyingClass})`);
    pushToast('Enquiry Logged', `${lead.enquiryNo} created for ${lead.studentName}`);
  };

  const advanceAdmissionStage = (leadId: string, stage: AdmissionLead['stage']) => {
    const lead = admissions.find((l) => l.id === leadId);
    setAdmissions((prev) => prev.map((l) => (l.id === leadId ? { ...l, stage } : l)));
    if (lead && stage === 'Enrolled') {
      const gradeNum = parseInt(lead.applyingClass.replace(/\D/g, ''), 10) || 6;
      const newClass = `${gradeNum}A`;
      const newStudentId = `STU-${newClass}-${String(students.length + 1).slice(-2)}`;
      const newAdmNo = `SPS-2026-${String(students.length + 101).padStart(4, '0')}`;
      const newStu: Student = {
        id: newStudentId,
        admissionNo: newAdmNo,
        rollNo: students.filter((s) => s.className === newClass).length + 1,
        name: lead.studentName,
        classGrade: gradeNum,
        section: 'A',
        className: newClass,
        gender: 'Male',
        dob: '2014-06-15',
        bloodGroup: 'O+',
        parentName: lead.parentName,
        parentRelation: 'Father',
        parentPhone: lead.phone,
        parentEmail: lead.email,
        address: 'Dwarka Sector 11, New Delhi',
        transportRouteId: 'RT-01',
        house: 'Tagore',
        scholarshipPct: 0,
        annualFeeTotal: 80000,
        feePaidTotal: 20000,
        feeDueTotal: 60000,
        feeStatus: 'partial',
        lastPaymentDate: TODAY_ISO,
        allergies: 'None reported',
        medicalNotes: 'Cleared medical check',
        documents: [{ name: 'Birth Certificate', verified: true, uploadedAt: TODAY_ISO }],
      };
      setStudents((prev) => [newStu, ...prev]);
      appendAudit('Admissions', 'Student Enrolled', `${lead.studentName} enrolled as ${newAdmNo} in Class ${newClass}`);
      pushToast('Admission Confirmed & ID Generated', `${lead.studentName} enrolled (${newAdmNo}) in Class ${newClass}`);
    } else if (lead) {
      appendAudit('Admissions', 'Stage Updated', `${lead.studentName} moved to ${stage}`);
      pushToast(`Pipeline Updated`, `${lead.studentName} → ${stage}`);
    }
  };

  const saveExamMark = (examName: string, studentId: string, subject: string, obtainedMarks: number) => {
    setExamMarks((prev) => {
      const idx = prev.findIndex(
        (m) => m.examName === examName && m.studentId === studentId && m.subject === subject
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], obtainedMarks };
        return copy;
      }
      return [
        ...prev,
        {
          id: `MK-${Date.now()}`,
          examName,
          studentId,
          subject,
          maxMarks: 100,
          obtainedMarks,
        },
      ];
    });
    appendAudit('Exams', 'Marks Updated', `${studentId} · ${subject}: ${obtainedMarks}/100`);
    pushToast('Marks Saved', `${subject}: ${obtainedMarks}/100`);
  };

  const setPromotionOverride = (
    studentId: string,
    decision: 'Promoted' | 'Compartment' | 'Detained' | 'Graduated'
  ) => {
    const stu = students.find((s) => s.id === studentId);
    setPromotionOverrides((prev) => ({ ...prev, [studentId]: decision }));
    if (stu) {
      appendAudit('Year-End Promotion', `Manual Result Override`, `${stu.name} (${stu.className}) set to ${decision}`);
      pushToast(`Result Updated: ${decision}`, `${stu.name} marked ${decision}`);
    }
  };

  const executeClassPromotion = (className: string) => {
    const classStudents = students.filter((s) => s.className === className);
    if (!classStudents.length) return;

    let promotedCount = 0;
    let detainedCount = 0;
    const newFromEntries: Record<string, string> = {};

    const evaluateAuto = (stu: Student): 'Promoted' | 'Compartment' | 'Detained' | 'Graduated' => {
      if (promotionOverrides[stu.id]) return promotionOverrides[stu.id];
      const marks = examMarks.filter((m) => m.studentId === stu.id);
      const failedSubjects = marks.filter((m) => m.obtainedMarks < 33).length;
      const recs = attendanceRecords.filter((r) => r.studentId === stu.id);
      const present = recs.filter((r) => r.status === 'present' || r.status === 'late').length;
      const attPct = recs.length ? (present / recs.length) * 100 : 100;

      if (failedSubjects >= 2 || attPct < settings.lowAttendanceThreshold - 10) return 'Detained';
      if (failedSubjects === 1 || attPct < settings.lowAttendanceThreshold) return 'Compartment';
      return stu.classGrade >= 10 ? 'Graduated' : 'Promoted';
    };

    const decisions = new Map<string, 'Promoted' | 'Compartment' | 'Detained' | 'Graduated'>();
    for (const stu of classStudents) {
      const dec = evaluateAuto(stu);
      decisions.set(stu.id, dec);
      if (dec === 'Promoted' || dec === 'Graduated') {
        promotedCount++;
        newFromEntries[stu.id] = stu.className;
      } else {
        detainedCount++;
      }
    }

    setStudents((prev) =>
      prev.map((stu) => {
        const dec = decisions.get(stu.id);
        if (!dec) return stu;
        if (dec === 'Promoted') {
          const nextGrade = stu.classGrade + 1;
          const nextClass = `${nextGrade}${stu.section}`;
          const baseQuarterly = nextGrade <= 5 ? 16000 : nextGrade <= 8 ? 20000 : 24000;
          const nextAnnual = Math.round(baseQuarterly * 4 * (1 - stu.scholarshipPct / 100));
          return {
            ...stu,
            classGrade: nextGrade,
            className: nextClass,
            annualFeeTotal: nextAnnual,
          };
        }
        if (dec === 'Graduated') {
          return {
            ...stu,
            className: 'Alumni-10',
          };
        }
        return stu;
      })
    );

    setPromotedFromMap((prev) => ({ ...prev, ...newFromEntries }));
    setAlertsLog((prev) => [
      {
        id: `MSG-${Date.now()}`,
        channel: 'WhatsApp',
        recipientName: `Parents of Class ${className}`,
        recipientContact: `${classStudents.length} Families`,
        category: 'Circular',
        message: `Annual Result Published for Class ${className}: ${promotedCount} students promoted to next class; ${detainedCount} placed in Compartment/Detained review. View Report Card in VidyaSetu App.`,
        timestamp: formatNowTimestamp(),
        status: 'Delivered',
      },
      ...prev,
    ]);
    appendAudit(
      'Year-End Promotion',
      'Batch Promotion Executed',
      `Class ${className}: ${promotedCount} Promoted/Graduated, ${detainedCount} Compartment/Detained`
    );
    pushToast(
      `Year-End Promotion Complete (${className})`,
      `${promotedCount} moved to next class · ${detainedCount} held for Compartment/Detained`
    );
  };

  const assignSubstituteTeacher = (slotId: string, substituteStaffId: string) => {
    const sub = staff.find((s) => s.id === substituteStaffId);
    if (!sub) return;
    setTimetable((prev) =>
      prev.map((slot) =>
        slot.id === slotId
          ? { ...slot, substituteTeacherId: sub.id, substituteTeacherName: sub.name }
          : slot
      )
    );
    appendAudit('Timetable', 'Substitute Assigned', `Slot ${slotId} covered by ${sub.name}`);
    pushToast('Substitute Assigned', `${sub.name} assigned to cover period`);
  };

  const sendBroadcastMessage = (input: {
    channel: SimulatedAlertMessage['channel'];
    category: SimulatedAlertMessage['category'];
    recipientName: string;
    recipientContact: string;
    message: string;
  }) => {
    const msg: SimulatedAlertMessage = {
      id: `MSG-${Date.now()}`,
      ...input,
      timestamp: formatNowTimestamp(),
      status: 'Delivered',
    };
    setAlertsLog((prev) => [msg, ...prev]);
    appendAudit('Communication', `${input.channel} Sent`, `${input.category} to ${input.recipientName}`);
    pushToast(`${input.channel} Dispatched`, `Sent to ${input.recipientName}`);
  };

  const toggleBusStatus = (routeId: string, status: TransportRoute['liveStatus']) => {
    setTransportRoutes((prev) =>
      prev.map((r) => (r.id === routeId ? { ...r, liveStatus: status } : r))
    );
    appendAudit('Transport', 'Bus Status Updated', `${routeId} → ${status}`);
    pushToast('Fleet Status Updated', `Route ${routeId} is now "${status}"`);
  };

  const issueLibraryBook = (bookId: string, studentId: string) => {
    const stu = students.find((s) => s.id === studentId);
    if (!stu) return;
    setLibraryBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId || b.availableCopies <= 0) return b;
        return {
          ...b,
          availableCopies: b.availableCopies - 1,
          issuedTo: [
            ...(b.issuedTo || []),
            {
              studentId: stu.id,
              studentName: stu.name,
              className: stu.className,
              issueDate: TODAY_ISO,
              dueDate: '2026-12-04',
              overdueDays: 0,
              fineAmount: 0,
            },
          ],
        };
      })
    );
    appendAudit('Library', 'Book Issued', `${bookId} issued to ${stu.name}`);
    pushToast('Book Issued', `Issued to ${stu.name} (Due Dec 4)`);
  };

  const returnLibraryBook = (bookId: string, studentId: string) => {
    setLibraryBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        return {
          ...b,
          availableCopies: Math.min(b.totalCopies, b.availableCopies + 1),
          issuedTo: (b.issuedTo || []).filter((x) => x.studentId !== studentId),
        };
      })
    );
    appendAudit('Library', 'Book Returned', `Book ${bookId} returned by ${studentId}`);
    pushToast('Book Returned', 'Copy checked back into shelf inventory');
  };

  const restockInventory = (itemId: string, qty: number) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, stock: item.stock + qty, lastRestocked: TODAY_ISO }
          : item
      )
    );
    appendAudit('Inventory', 'Stock Added', `+${qty} units added to ${itemId}`);
    pushToast('Inventory Restocked', `+${qty} units logged`);
  };

  const reviewLeaveRequest = (leaveId: string, decision: 'Approved' | 'Rejected') => {
    const req = leaveRequests.find((l) => l.id === leaveId);
    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId ? { ...l, status: decision, reviewedBy: roleProfile.name } : l
      )
    );
    if (req) {
      appendAudit('HR & Leave', `Leave ${decision}`, `${req.applicantName} (${req.fromDate} to ${req.toDate})`);
      pushToast(`Leave ${decision}`, `${req.applicantName}`);
    }
  };

  const submitLeaveRequest = (input: Omit<LeaveRequest, 'id' | 'status' | 'appliedAt'>) => {
    const req: LeaveRequest = {
      ...input,
      id: `LV-${Date.now()}`,
      status: 'Pending',
      appliedAt: formatNowTimestamp(),
    };
    setLeaveRequests((prev) => [req, ...prev]);
    appendAudit('HR & Leave', 'Leave Applied', `${input.applicantName} (${input.fromDate})`);
    pushToast('Leave Application Submitted', 'Sent to Principal / Class Teacher for approval');
  };

  const addSchoolEvent = (input: Omit<SchoolEvent, 'id'>) => {
    const evt: SchoolEvent = { ...input, id: `EVT-${Date.now()}` };
    setEvents((prev) => [evt, ...prev]);
    appendAudit('Events', 'Event Created', `${input.title} on ${input.date}`);
    pushToast('Event Published', `${input.title} added to academic calendar`);
  };

  const addBehaviourLog = (input: Omit<BehaviourLog, 'id'>) => {
    const log: BehaviourLog = { ...input, id: `BH-${Date.now()}` };
    setBehaviourLogs((prev) => [log, ...prev]);
    appendAudit('Discipline', `${input.type} Logged`, `${input.studentName}: ${input.summary}`);
    pushToast('Behaviour Note Logged', `${input.studentName} (${input.type})`);
  };

  const addHealthVisit = (input: Omit<HealthVisit, 'id'>) => {
    const visit: HealthVisit = { ...input, id: `HL-${Date.now()}` };
    setHealthVisits((prev) => [visit, ...prev]);
    appendAudit('Infirmary', 'Health Visit Logged', `${input.studentName}: ${input.complaint}`);
    pushToast('Infirmary Visit Recorded', `${input.studentName}`);
  };

  const addVisitorPass = (input: Omit<VisitorEntry, 'id' | 'passNo' | 'status'>) => {
    const pass: VisitorEntry = {
      ...input,
      id: `VIS-${Date.now()}`,
      passNo: input.type === 'Early Leave Pass' ? `ELP-${120 + visitors.length}` : `GATE-${402 + visitors.length}`,
      status: input.type === 'Early Leave Pass' ? 'Approved Exit' : 'Inside',
    };
    setVisitors((prev) => [pass, ...prev]);
    appendAudit('Gate Security', `${input.type} Issued`, `${pass.passNo} · ${input.personName}`);
    pushToast(`${input.type} Issued`, `Pass ${pass.passNo} generated`);
  };

  const checkoutVisitor = (visitorId: string) => {
    setVisitors((prev) =>
      prev.map((v) =>
        v.id === visitorId
          ? { ...v, status: 'Checked Out', checkOut: formatNowTimestamp().split(' ')[1] }
          : v
      )
    );
    pushToast('Visitor Checked Out', 'Gate register updated');
  };

  const submitComplaint = (input: Omit<ComplaintItem, 'id' | 'ticketNo' | 'createdAt' | 'status'>) => {
    const item: ComplaintItem = {
      ...input,
      id: `CMP-${Date.now()}`,
      ticketNo: `FB-2026-0${20 + complaints.length}`,
      createdAt: TODAY_ISO,
      status: 'Open',
    };
    setComplaints((prev) => [item, ...prev]);
    appendAudit('Feedback', 'Ticket Submitted', `${item.ticketNo} · ${input.subject}`);
    pushToast('Feedback Submitted', `Ticket ${item.ticketNo} assigned to admin desk`);
  };

  const updateComplaintStatus = (
    complaintId: string,
    status: ComplaintItem['status'],
    resolutionNote: string
  ) => {
    setComplaints((prev) =>
      prev.map((c) => (c.id === complaintId ? { ...c, status, resolutionNote } : c))
    );
    appendAudit('Feedback', `Ticket ${status}`, `Complaint ${complaintId} updated`);
    pushToast(`Ticket marked ${status}`, 'Parent notified in portal');
  };

  const updateSettings = (patch: Partial<SchoolSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    appendAudit('Settings', 'School Settings Saved', Object.keys(patch).join(', '));
    pushToast('Settings Saved', 'Changes applied across all role portals');
  };

  return (
    <SchoolContext.Provider
      value={{
        role,
        roleProfile,
        switchRole,
        activeTab,
        setActiveTab,
        selectedStudentId,
        openStudentProfile,
        theme,
        toggleTheme,
        language,
        toggleLanguage,
        t: TRANSLATIONS[language],
        parentMobilePreview,
        setParentMobilePreview,
        globalSearchOpen,
        setGlobalSearchOpen,
        demoStep,
        startDemoMode,
        setDemoStep,
        jumpToDemoStep,
        toasts,
        pushToast,
        dismissToast,
        settings,
        updateSettings,
        staff,
        students,
        attendanceRecords,
        workingDates: seed.workingDates,
        feeStructures: seed.feeStructures,
        feePayments,
        expenses,
        payrollSlips,
        homeworks,
        homeworkSubmissions,
        ptms,
        ptmSlots,
        admissions,
        examSchedules: seed.examSchedules,
        examMarks,
        timetable,
        transportRoutes,
        libraryBooks,
        inventory,
        leaveRequests,
        events,
        behaviourLogs,
        healthVisits,
        visitors,
        complaints,
        alertsLog,
        auditLogs,
        liveMetrics,
        markStudentAttendance,
        markClassAllPresent,
        updateStaffAttendance,
        collectFee,
        sendFeeReminder,
        addExpense,
        releasePayrollSlip,
        createHomework,
        submitHomework,
        gradeHomework,
        schedulePTM,
        bookPTMSlot,
        reschedulePTMSlot,
        updatePTMSlotNotes,
        addAdmissionLead,
        advanceAdmissionStage,
        saveExamMark,
        promotionOverrides,
        promotedFromMap,
        setPromotionOverride,
        executeClassPromotion,
        assignSubstituteTeacher,
        sendBroadcastMessage,
        toggleBusStatus,
        issueLibraryBook,
        returnLibraryBook,
        restockInventory,
        reviewLeaveRequest,
        submitLeaveRequest,
        addSchoolEvent,
        addBehaviourLog,
        addHealthVisit,
        addVisitorPass,
        checkoutVisitor,
        submitComplaint,
        updateComplaintStatus,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export function useSchool() {
  const ctx = useContext(SchoolContext);
  if (!ctx) throw new Error('useSchool must be used inside SchoolProvider');
  return ctx;
}

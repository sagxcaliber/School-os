export type UserRole =
  | 'owner'
  | 'principal'
  | 'teacher'
  | 'accountant'
  | 'parent'
  | 'student';

export type Language = 'en' | 'hi';
export type ThemeMode = 'light' | 'dark';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave';
export type HomeworkStatus = 'submitted' | 'late' | 'missing' | 'checked';
export type FeeStatus = 'paid' | 'partial' | 'overdue';

export interface RoleProfile {
  role: UserRole;
  name: string;
  title: string;
  email: string;
  avatar: string;
  loginEmail: string;
  demoPin: string;
  linkedClassId?: string;
  linkedStudentId?: string;
}

export interface Student {
  id: string;
  admissionNo: string;
  rollNo: number;
  name: string;
  classGrade: number; // 1 to 10
  section: 'A' | 'B';
  className: string; // e.g. "8A"
  gender: 'Male' | 'Female';
  dob: string;
  bloodGroup: string;
  parentName: string;
  parentRelation: 'Father' | 'Mother' | 'Guardian';
  parentPhone: string;
  parentEmail: string;
  address: string;
  transportRouteId: string | null;
  house: 'Tagore' | 'Raman' | 'Sarojini' | 'Vivekananda';
  scholarshipPct: number;
  annualFeeTotal: number;
  feePaidTotal: number;
  feeDueTotal: number;
  feeStatus: FeeStatus;
  lastPaymentDate: string;
  allergies: string;
  medicalNotes: string;
  documents: { name: string; verified: boolean; uploadedAt: string }[];
}

export interface StaffMember {
  id: string;
  empCode: string;
  name: string;
  roleTitle: string;
  department: string;
  subjects: string[];
  classTeacherOf: string | null;
  phone: string;
  email: string;
  joiningDate: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  statusToday: 'present' | 'absent' | 'leave';
  checkInTime: string | null;
  checkOutTime: string | null;
  performanceRating: number;
  performanceNote: string;
}

export interface AttendanceRecord {
  date: string; // YYYY-MM-DD
  studentId: string;
  status: AttendanceStatus;
  markedBy: string;
  markedAt: string;
}

export interface SimulatedAlertMessage {
  id: string;
  channel: 'WhatsApp' | 'SMS' | 'Email' | 'In-App';
  recipientName: string;
  recipientContact: string;
  studentName?: string;
  category: 'Absence' | 'Fee Reminder' | 'PTM' | 'Circular' | 'Emergency' | 'Homework';
  message: string;
  timestamp: string;
  status: 'Delivered' | 'Sent' | 'Read';
}

export interface FeeStructureItem {
  id: string;
  classRange: string; // e.g. "Classes 1-5", "Classes 6-8", "Classes 9-10"
  tuition: number;
  lab: number;
  exam: number;
  librarySports: number;
  annualCharges: number;
  transportOptional: number;
  totalQuarterly: number;
}

export interface FeePayment {
  id: string;
  receiptNo: string;
  studentId: string;
  studentName: string;
  className: string;
  amount: number;
  discount: number;
  mode: 'UPI' | 'Card' | 'NetBanking' | 'Cash' | 'Cheque';
  date: string;
  term: string;
  collectedBy: string;
  remarks: string;
}

export interface ExpenseRecord {
  id: string;
  date: string;
  category: 'Salaries' | 'Utilities' | 'Maintenance' | 'Supplies' | 'Transport Fuel' | 'Events';
  description: string;
  vendor: string;
  amount: number;
  approvedBy: string;
  paymentMode: 'Bank Transfer' | 'UPI' | 'Cash';
}

export interface PayrollSlip {
  id: string;
  staffId: string;
  staffName: string;
  empCode: string;
  roleTitle: string;
  month: string;
  baseSalary: number;
  allowances: number;
  bonus: number;
  pfDeduction: number;
  tdsDeduction: number;
  leaveDeduction: number;
  netPay: number;
  status: 'Paid' | 'Pending';
  paidDate?: string;
}

export interface HomeworkAssignment {
  id: string;
  title: string;
  subject: string;
  className: string;
  assignedBy: string;
  assignedDate: string;
  dueDate: string;
  description: string;
  attachmentName?: string;
  maxMarks: number;
}

export interface HomeworkSubmission {
  id: string;
  homeworkId: string;
  studentId: string;
  status: HomeworkStatus;
  submittedAt?: string;
  fileName?: string;
  studentNote?: string;
  marks?: number;
  grade?: string;
  teacherRemarks?: string;
  checkedAt?: string;
}

export interface PTMEvent {
  id: string;
  title: string;
  date: string;
  className: string; // e.g. "8A" or "All Classes"
  teacherName: string;
  roomNo: string;
  slotDurationMin: number;
  startTime: string;
  endTime: string;
  notifyChannels: ('In-App' | 'WhatsApp' | 'SMS' | 'Email')[];
}

export interface PTMSlot {
  id: string;
  ptmId: string;
  timeRange: string;
  studentId?: string;
  studentName?: string;
  parentName?: string;
  bookedAt?: string;
  reminderSent: boolean;
  attendanceStatus: 'pending' | 'attended' | 'skipped';
  teacherNotes?: string;
  actionPoints?: string;
}

export interface AdmissionLead {
  id: string;
  enquiryNo: string;
  studentName: string;
  applyingClass: string;
  parentName: string;
  phone: string;
  email: string;
  source: 'Website' | 'Walk-in' | 'Referral' | 'Newspaper';
  stage: 'New Enquiry' | 'Campus Tour' | 'Assessment' | 'Fee Offered' | 'Enrolled';
  followUpDate: string;
  notes: string;
  createdAt: string;
}

export interface ExamSchedule {
  id: string;
  examName: string;
  term: 'Term 1' | 'Term 2' | 'Unit Test 2';
  classRange: string;
  startDate: string;
  endDate: string;
  status: 'Completed' | 'Ongoing' | 'Upcoming';
}

export interface ExamMark {
  id: string;
  examName: string;
  studentId: string;
  subject: string;
  maxMarks: number;
  obtainedMarks: number;
}

export interface TimetableSlot {
  id: string;
  className: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  period: number; // 1 to 7
  time: string;
  subject: string;
  teacherId: string;
  teacherName: string;
  substituteTeacherId?: string;
  substituteTeacherName?: string;
  room: string;
}

export interface TransportRoute {
  id: string;
  routeCode: string;
  routeName: string;
  busNo: string;
  driverName: string;
  driverPhone: string;
  conductorName: string;
  capacity: number;
  monthlyFee: number;
  liveStatus: 'On Route' | 'At School' | 'Delayed 5m' | 'Completed';
  currentStop: string;
  etaNextStop: string;
  stops: string[];
}

export interface LibraryBook {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  shelf: string;
  totalCopies: number;
  availableCopies: number;
  issuedTo?: {
    studentId: string;
    studentName: string;
    className: string;
    issueDate: string;
    dueDate: string;
    overdueDays: number;
    fineAmount: number;
  }[];
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Uniforms' | 'Books' | 'Lab Equipment' | 'Sports' | 'Stationery';
  stock: number;
  minThreshold: number;
  unitPrice: number;
  supplier: string;
  lastRestocked: string;
}

export interface LeaveRequest {
  id: string;
  applicantType: 'Student' | 'Staff';
  applicantId: string;
  applicantName: string;
  meta: string; // e.g. "Class 8A" or "Mathematics Dept"
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedAt: string;
  reviewedBy?: string;
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  endDate?: string;
  category: 'Holiday' | 'Exam' | 'PTM' | 'Cultural' | 'Sports';
  audience: string;
  description: string;
  reminderSet: boolean;
}

export interface BehaviourLog {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string;
  type: 'Appreciation' | 'Warning' | 'Counselling' | 'Discipline';
  summary: string;
  counsellorNote?: string;
  reportedBy: string;
}

export interface HealthVisit {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string;
  time: string;
  complaint: string;
  actionTaken: string;
  parentNotified: boolean;
  nurseName: string;
}

export interface VisitorEntry {
  id: string;
  passNo: string;
  type: 'Visitor' | 'Early Leave Pass';
  personName: string;
  phone: string;
  purpose: string;
  whomToMeet: string;
  studentId?: string;
  studentClass?: string;
  checkIn: string;
  checkOut?: string;
  status: 'Inside' | 'Checked Out' | 'Approved Exit';
}

export interface ComplaintItem {
  id: string;
  ticketNo: string;
  parentName: string;
  studentName: string;
  className: string;
  category: 'Transport' | 'Academics' | 'Fees' | 'Infrastructure' | 'Canteen';
  subject: string;
  description: string;
  createdAt: string;
  status: 'Open' | 'In Review' | 'Resolved';
  resolutionNote?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  module: string;
  action: string;
  details: string;
}

export interface SchoolSettings {
  schoolName: string;
  tagline: string;
  affiliationNo: string;
  academicYear: string;
  primaryColor: string;
  address: string;
  phone: string;
  email: string;
  smsGatewayEnabled: boolean;
  whatsappAutoAbsentAlert: boolean;
  lowAttendanceThreshold: number;
}

import {
  AdmissionLead,
  AttendanceRecord,
  AttendanceStatus,
  AuditEntry,
  BehaviourLog,
  ComplaintItem,
  ExamMark,
  ExamSchedule,
  ExpenseRecord,
  FeePayment,
  FeeStructureItem,
  HealthVisit,
  HomeworkAssignment,
  HomeworkStatus,
  HomeworkSubmission,
  InventoryItem,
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
  TimetableSlot,
  TransportRoute,
  VisitorEntry,
} from '../types/school';

export const TODAY_ISO = '2026-11-20';

export const SCHOOL_IMAGES = {
  crest: '/src/assets/images/school_crest_emblem_1795225974651.jpg',
  owner: '/src/assets/images/avatar_school_owner_1795225974689.jpg',
  teacher: '/src/assets/images/avatar_indian_teacher_1795225975767.jpg',
  parent: '/src/assets/images/avatar_indian_parent_1795225974675.jpg',
};

export const ROLE_PROFILES: RoleProfile[] = [
  {
    role: 'owner',
    name: 'Rajeshwar Singhania',
    title: 'Managing Director & Owner',
    email: 'owner@shantiniketanschool.edu.in',
    loginEmail: 'owner@vidyasetu.demo',
    demoPin: '1001',
    avatar: SCHOOL_IMAGES.owner,
  },
  {
    role: 'principal',
    name: 'Dr. Meera Deshmukh',
    title: 'Principal (M.Ed, Ph.D)',
    email: 'principal@shantiniketanschool.edu.in',
    loginEmail: 'principal@vidyasetu.demo',
    demoPin: '1002',
    avatar: SCHOOL_IMAGES.teacher,
  },
  {
    role: 'teacher',
    name: 'Mrs. Ananya Sharma',
    title: 'Senior PGT Mathematics · Class 8A Mentor',
    email: 'ananya.sharma@shantiniketanschool.edu.in',
    loginEmail: 'teacher@vidyasetu.demo',
    demoPin: '1003',
    avatar: SCHOOL_IMAGES.teacher,
    linkedClassId: '8A',
  },
  {
    role: 'accountant',
    name: 'CA Suresh Kulkarni',
    title: 'Chief Accounts & Payroll Officer',
    email: 'accounts@shantiniketanschool.edu.in',
    loginEmail: 'accounts@vidyasetu.demo',
    demoPin: '1004',
    avatar: SCHOOL_IMAGES.owner,
  },
  {
    role: 'parent',
    name: 'Vikram Malhotra',
    title: 'Parent of Aarav Malhotra (Class 8A)',
    email: 'vikram.malhotra@gmail.com',
    loginEmail: 'parent@vidyasetu.demo',
    demoPin: '1005',
    avatar: SCHOOL_IMAGES.parent,
    linkedStudentId: 'STU-8A-01',
  },
  {
    role: 'student',
    name: 'Aarav Malhotra',
    title: 'Student · Class 8A · Roll No. 01',
    email: 'aarav.8a@shantiniketanschool.edu.in',
    loginEmail: 'student@vidyasetu.demo',
    demoPin: '1006',
    avatar: SCHOOL_IMAGES.parent,
    linkedStudentId: 'STU-8A-01',
  },
];

// Deterministic PRNG for repeatable demo data across reloads
function mulberry32(seed: number) {
  let t = seed;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST_NAMES_M = [
  'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
  'Shaurya', 'Atharv', 'Kabir', 'Rohan', 'Devansh', 'Pranav', 'Siddharth', 'Kunal', 'Harsh', 'Yash',
  'Nikhil', 'Kartik', 'Ritvik', 'Tanmay', 'Manav',
];

const FIRST_NAMES_F = [
  'Ananya', 'Diya', 'Aadhya', 'Pari', 'Myra', 'Saanvi', 'Anika', 'Navya', 'Kiara', 'Ira',
  'Prisha', 'Riya', 'Kavya', 'Shruti', 'Nandini', 'Tanvi', 'Mehek', 'Aarohi', 'Siya', 'Vanya',
  'Aditi', 'Bhavya', 'Chahat', 'Gauri', 'Jhanvi',
];

const LAST_NAMES = [
  'Malhotra', 'Sharma', 'Verma', 'Patel', 'Nair', 'Gupta', 'Iyer', 'Reddy', 'Joshi', 'Kulkarni',
  'Kapoor', 'Mehta', 'Bhatia', 'Agarwal', 'Chauhan', 'Desai', 'Bose', 'Mishra', 'Tiwari', 'Rao',
  'Singhal', 'Khanna', 'Banerjee', 'Choudhary', 'Srivastava',
];

const PARENT_FIRST_M = [
  'Vikram', 'Rajesh', 'Sanjay', 'Amit', 'Pradeep', 'Manoj', 'Deepak', 'Suresh', 'Rakesh', 'Alok',
  'Nitin', 'Pankaj', 'Vivek', 'Gaurav', 'Ashish', 'Harish', 'Tarun', 'Dinesh', 'Naveen', 'Subhash',
];

const BLOOD_GROUPS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-'];
const HOUSES: Student['house'][] = ['Tagore', 'Raman', 'Sarojini', 'Vivekananda'];
const DELHI_LOCALITIES = [
  'Sector 12, Dwarka', 'Vasant Kunj Pocket C', 'Janakpuri Block B', 'Rohini Sector 9',
  'Pitampura Madhuban Enclave', 'Punjabi Bagh West', 'Vikaspuri Block G', 'Paschim Vihar',
];

export const INITIAL_SETTINGS: SchoolSettings = {
  schoolName: 'Shantiniketan Public School',
  tagline: 'Excellence in Character & Knowledge · CBSE Affiliation No. 2730491',
  affiliationNo: 'CBSE-2730491',
  academicYear: '2026–2027 (April – March)',
  primaryColor: '#1D4ED8',
  address: 'Plot 14, Knowledge Park, Sector 11, Dwarka, New Delhi – 110075',
  phone: '+91 11 2508 4410',
  email: 'admin@shantiniketanschool.edu.in',
  smsGatewayEnabled: true,
  whatsappAutoAbsentAlert: true,
  lowAttendanceThreshold: 75,
};

export const INITIAL_FEE_STRUCTURES: FeeStructureItem[] = [
  {
    id: 'FS-1-5',
    classRange: 'Classes 1–5 (Primary)',
    tuition: 11500,
    lab: 500,
    exam: 800,
    librarySports: 1200,
    annualCharges: 2000,
    transportOptional: 3600,
    totalQuarterly: 16000,
  },
  {
    id: 'FS-6-8',
    classRange: 'Classes 6–8 (Middle)',
    tuition: 14000,
    lab: 1400,
    exam: 1000,
    librarySports: 1400,
    annualCharges: 2200,
    transportOptional: 3600,
    totalQuarterly: 20000,
  },
  {
    id: 'FS-9-10',
    classRange: 'Classes 9–10 (Secondary)',
    tuition: 16500,
    lab: 2200,
    exam: 1500,
    librarySports: 1600,
    annualCharges: 2200,
    transportOptional: 3600,
    totalQuarterly: 24000,
  },
];

export const INITIAL_TRANSPORT_ROUTES: TransportRoute[] = [
  {
    id: 'RT-01',
    routeCode: 'R-01',
    routeName: 'Dwarka Sectors 6–14 Loop',
    busNo: 'DL-1PC-4821',
    driverName: 'Ramesh Yadav',
    driverPhone: '+91 98114 22019',
    conductorName: 'Mahesh Kumar',
    capacity: 42,
    monthlyFee: 1200,
    liveStatus: 'At School',
    currentStop: 'School Gate 2',
    etaNextStop: 'Parked (Morning Drop Done)',
    stops: ['Dwarka Sec 6 Market', 'Dwarka Sec 10 Metro', 'Dwarka Sec 12', 'School Campus'],
  },
  {
    id: 'RT-02',
    routeCode: 'R-02',
    routeName: 'Janakpuri & Vikaspuri Express',
    busNo: 'DL-1PC-5190',
    driverName: 'Satpal Singh',
    driverPhone: '+91 98119 45011',
    conductorName: 'Raju Tiwari',
    capacity: 42,
    monthlyFee: 1350,
    liveStatus: 'At School',
    currentStop: 'School Bay 3',
    etaNextStop: 'Afternoon Dispatch 2:10 PM',
    stops: ['Janakpuri West', 'District Centre', 'Vikaspuri PVR', 'Uttam Nagar East', 'School Campus'],
  },
  {
    id: 'RT-03',
    routeCode: 'R-03',
    routeName: 'Vasant Kunj & Mahipalpur',
    busNo: 'DL-1PC-6034',
    driverName: 'Harinder Gill',
    driverPhone: '+91 98103 88741',
    conductorName: 'Sohan Lal',
    capacity: 36,
    monthlyFee: 1500,
    liveStatus: 'Delayed 5m',
    currentStop: 'Rangpuri Crossing (Afternoon Prep)',
    etaNextStop: '5 mins to Gate 1',
    stops: ['Vasant Kunj C-Block', 'Masoodpur', 'Mahipalpur', 'Dwarka Link Rd', 'School Campus'],
  },
  {
    id: 'RT-04',
    routeCode: 'R-04',
    routeName: 'Paschim Vihar & Punjabi Bagh',
    busNo: 'DL-1PC-7712',
    driverName: 'Baldev Raj',
    driverPhone: '+91 98182 34092',
    conductorName: 'Dinesh Bisht',
    capacity: 42,
    monthlyFee: 1500,
    liveStatus: 'At School',
    currentStop: 'School Bay 1',
    etaNextStop: 'Afternoon Dispatch 2:10 PM',
    stops: ['Punjabi Bagh Club', 'Paschim Vihar East', 'Peera Garhi', 'Janakpuri B1', 'School Campus'],
  },
];

export function generateSeedState() {
  const rand = mulberry32(20261120);

  // 1. Generate 25 Teachers & Staff
  const staffDefs: Array<{
    name: string;
    role: string;
    dept: string;
    subjects: string[];
    classOf: string | null;
    salary: number;
    statusToday?: 'present' | 'absent' | 'leave';
  }> = [
    { name: 'Dr. Meera Deshmukh', role: 'Principal', dept: 'Administration', subjects: ['Leadership'], classOf: null, salary: 115000 },
    { name: 'Mrs. Ananya Sharma', role: 'PGT Mathematics', dept: 'Mathematics', subjects: ['Mathematics'], classOf: '8A', salary: 62000 },
    { name: 'Mr. Arvind Subramanian', role: 'PGT Physics', dept: 'Science', subjects: ['Science', 'Physics'], classOf: '10A', salary: 64000 },
    { name: 'Mrs. Kavita Nair', role: 'TGT English', dept: 'Languages', subjects: ['English'], classOf: '8B', salary: 54000 },
    { name: 'Mr. Rohit Chauhan', role: 'TGT Social Science', dept: 'Humanities', subjects: ['Social Science'], classOf: '9A', salary: 52000, statusToday: 'absent' },
    { name: 'Mrs. Sunita Verma', role: 'PGT Chemistry', dept: 'Science', subjects: ['Science', 'Chemistry'], classOf: '10B', salary: 61000 },
    { name: 'Mr. Deepak Joshi', role: 'TGT Hindi & Sanskrit', dept: 'Languages', subjects: ['Hindi'], classOf: '7A', salary: 49000 },
    { name: 'Ms. Priya Menon', role: 'TGT Computer Science', dept: 'IT & Coding', subjects: ['Computer'], classOf: '7B', salary: 56000 },
    { name: 'Mr. Vivek Tiwari', role: 'TGT Mathematics', dept: 'Mathematics', subjects: ['Mathematics'], classOf: '9B', salary: 53000, statusToday: 'leave' },
    { name: 'Mrs. Shalini Kapoor', role: 'PRT General', dept: 'Primary', subjects: ['English', 'EVS'], classOf: '5A', salary: 44000 },
    { name: 'Mrs. Neeta Agarwal', role: 'PRT Mathematics', dept: 'Primary', subjects: ['Mathematics'], classOf: '5B', salary: 44000 },
    { name: 'Ms. Ritu Bose', role: 'PRT Hindi', dept: 'Primary', subjects: ['Hindi', 'Art'], classOf: '4A', salary: 42000 },
    { name: 'Mr. Manish Kulkarni', role: 'PRT Science', dept: 'Primary', subjects: ['EVS', 'Science'], classOf: '6A', salary: 46000 },
    { name: 'Mrs. Pooja Malhotra', role: 'TGT Biology', dept: 'Science', subjects: ['Science'], classOf: '6B', salary: 51000 },
    { name: 'Mrs. Archana Mishra', role: 'PRT Foundation', dept: 'Primary', subjects: ['English', 'Math'], classOf: '1A', salary: 40000 },
    { name: 'Ms. Swati Bansal', role: 'PRT Foundation', dept: 'Primary', subjects: ['Hindi', 'EVS'], classOf: '1B', salary: 40000 },
    { name: 'Mrs. Rekha Iyer', role: 'PRT Foundation', dept: 'Primary', subjects: ['English', 'Math'], classOf: '2A', salary: 41000 },
    { name: 'Ms. Nidhi Saxena', role: 'PRT Foundation', dept: 'Primary', subjects: ['EVS', 'Hindi'], classOf: '2B', salary: 41000 },
    { name: 'Mrs. Geeta Chauhan', role: 'PRT Primary', dept: 'Primary', subjects: ['Mathematics', 'English'], classOf: '3A', salary: 42000 },
    { name: 'Mr. Alok Srivastava', role: 'PRT Primary', dept: 'Primary', subjects: ['Social Studies', 'Hindi'], classOf: '3B', salary: 42000 },
    { name: 'Mrs. Seema Bhatia', role: 'PRT Primary', dept: 'Primary', subjects: ['English', 'Science'], classOf: '4B', salary: 43000 },
    { name: 'Mr. Vikramaditya Rao', role: 'Physical Education Head', dept: 'Sports', subjects: ['Sports & Yoga'], classOf: null, salary: 45000 },
    { name: 'CA Suresh Kulkarni', role: 'Accounts Officer', dept: 'Finance', subjects: [], classOf: null, salary: 68000 },
    { name: 'Sr. Rose Mathew', role: 'School Nurse & Wellness', dept: 'Health', subjects: [], classOf: null, salary: 39000 },
    { name: 'Mr. Harish Rawat', role: 'Chief Librarian', dept: 'Library', subjects: [], classOf: null, salary: 41000 },
  ];

  const staff: StaffMember[] = staffDefs.map((s, idx) => {
    const statusToday = s.statusToday ?? 'present';
    return {
      id: `STF-${String(idx + 1).padStart(2, '0')}`,
      empCode: `SPS-${101 + idx}`,
      name: s.name,
      roleTitle: s.role,
      department: s.dept,
      subjects: s.subjects,
      classTeacherOf: s.classOf,
      phone: `+91 9810${String(110000 + idx * 3421).slice(0, 6)}`,
      email: `${s.name.toLowerCase().replace(/[^a-z]/g, '.').replace(/\.+/g, '.')}@shantiniketanschool.edu.in`,
      joiningDate: `${2017 + (idx % 7)}-04-01`,
      baseSalary: s.salary,
      allowances: Math.round(s.salary * 0.2),
      deductions: Math.round(s.salary * 0.08),
      statusToday,
      checkInTime: statusToday === 'present' ? `07:${42 + (idx % 14)}` : null,
      checkOutTime: statusToday === 'present' && idx % 3 === 0 ? '14:35' : null,
      performanceRating: Number((4.2 + (idx % 8) * 0.1).toFixed(1)),
      performanceNote:
        idx === 1
          ? 'Led Class 8A to 96% math benchmark in Term 1; strong parent rapport.'
          : 'Consistent syllabus completion and proactive parent communication.',
    };
  });

  // 2. Generate 300 Students across Classes 1-10 (Sections A & B, 15 per section)
  const students: Student[] = [];
  for (let grade = 1; grade <= 10; grade++) {
    for (const sec of ['A', 'B'] as const) {
      const className = `${grade}${sec}`;
      const baseQuarterly = grade <= 5 ? 16000 : grade <= 8 ? 20000 : 24000;
      const annualFee = baseQuarterly * 4;

      for (let r = 1; r <= 15; r++) {
        const id = `STU-${className}-${String(r).padStart(2, '0')}`;
        const isFeaturedAarav = className === '8A' && r === 1;
        const isFemale = isFeaturedAarav ? false : (grade + r) % 2 === 0;
        const firstName = isFeaturedAarav
          ? 'Aarav'
          : isFemale
          ? FIRST_NAMES_F[Math.floor(rand() * FIRST_NAMES_F.length)]
          : FIRST_NAMES_M[Math.floor(rand() * FIRST_NAMES_M.length)];
        const lastName = isFeaturedAarav
          ? 'Malhotra'
          : LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
        const parentFirst = isFeaturedAarav
          ? 'Vikram'
          : PARENT_FIRST_M[Math.floor(rand() * PARENT_FIRST_M.length)];

        const scholarshipPct = r === 14 ? 25 : r === 15 ? 10 : 0;
        const effectiveAnnual = Math.round(annualFee * (1 - scholarshipPct / 100));

        // Realistic mix: ~72% paid up to Q3, ~16% partial, ~12% overdue
        const roll = rand();
        let feePaidTotal = Math.round(effectiveAnnual * 0.75); // Q1+Q2+Q3 paid
        let feeStatus: Student['feeStatus'] = 'paid';
        if (isFeaturedAarav) {
          // Give Aarav a realistic Q3 balance so Accountant Demo Flow Step 2 can collect it live!
          feePaidTotal = Math.round(effectiveAnnual * 0.5);
          feeStatus = 'partial';
        } else if (roll < 0.14) {
          feePaidTotal = Math.round(effectiveAnnual * 0.25);
          feeStatus = 'overdue';
        } else if (roll < 0.30) {
          feePaidTotal = Math.round(effectiveAnnual * 0.5);
          feeStatus = 'partial';
        }

        const feeDueTotal = Math.max(0, effectiveAnnual - feePaidTotal);
        const routePick = r % 3 === 0 ? null : INITIAL_TRANSPORT_ROUTES[(grade + r) % 4].id;

        students.push({
          id,
          admissionNo: `SPS-202${(grade % 5) + 1}-${String(students.length + 101).padStart(4, '0')}`,
          rollNo: r,
          name: `${firstName} ${lastName}`,
          classGrade: grade,
          section: sec,
          className,
          gender: isFemale ? 'Female' : 'Male',
          dob: `${2021 - grade}-${String(((r + grade) % 12) + 1).padStart(2, '0')}-${String(((r * 2) % 27) + 1).padStart(2, '0')}`,
          bloodGroup: BLOOD_GROUPS[(grade + r) % BLOOD_GROUPS.length],
          parentName: `${parentFirst} ${lastName}`,
          parentRelation: 'Father',
          parentPhone: isFeaturedAarav
            ? '+91 98110 77420'
            : `+91 98${String(10000000 + Math.floor(rand() * 89999999))}`,
          parentEmail: isFeaturedAarav
            ? 'vikram.malhotra@gmail.com'
            : `${parentFirst.toLowerCase()}.${lastName.toLowerCase()}@gmail.com`,
          address: `${12 + r * 3}, ${DELHI_LOCALITIES[(grade + r) % DELHI_LOCALITIES.length]}, New Delhi`,
          transportRouteId: routePick,
          house: HOUSES[(grade + r) % HOUSES.length],
          scholarshipPct,
          annualFeeTotal: effectiveAnnual,
          feePaidTotal,
          feeDueTotal,
          feeStatus,
          lastPaymentDate: feeStatus === 'overdue' ? '2026-07-12' : '2026-10-08',
          allergies: r % 11 === 0 ? 'Mild Peanut Allergy' : 'None reported',
          medicalNotes: r % 13 === 0 ? 'Wears corrective spectacles' : 'Fit for all sports & activities',
          documents: [
            { name: 'Birth Certificate', verified: true, uploadedAt: '2024-04-02' },
            { name: 'Aadhaar Card Copy', verified: true, uploadedAt: '2024-04-02' },
            { name: 'Transfer Certificate (Previous School)', verified: grade > 1, uploadedAt: '2024-04-05' },
            { name: 'Immunization Record', verified: true, uploadedAt: '2025-04-10' },
          ],
        });
      }
    }
  }

  // 3. Generate 3 months of attendance (Sep, Oct, Nov 2026 working days up to 2026-11-20)
  const workingDates: string[] = [];
  const start = new Date('2026-09-01T00:00:00');
  const end = new Date('2026-11-20T00:00:00');
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const day = d.getDay();
    const iso = d.toISOString().slice(0, 10);
    // Exclude Sundays & Diwali break (Nov 1-2) & Gandhi Jayanti (Oct 2)
    if (day !== 0 && iso !== '2026-10-02' && iso !== '2026-11-01' && iso !== '2026-11-02') {
      workingDates.push(iso);
    }
  }

  const attendanceRecords: AttendanceRecord[] = [];
  // Choose ~18 students across school who chronically miss school (<75%) for realistic Smart Alerts
  const chronicAbsentIds = new Set(
    students.filter((_, idx) => idx % 17 === 4).map((s) => s.id)
  );

  for (const dateStr of workingDates) {
    const isToday = dateStr === TODAY_ISO;
    for (let i = 0; i < students.length; i++) {
      const stu = students[i];
      // Leave Class 8A unmarked for some realism? No, mark Class 8A present except 2 students so teacher can also toggle Aarav in demo!
      const isChronic = chronicAbsentIds.has(stu.id);
      const p = rand();
      let status: AttendanceStatus = 'present';
      if (isToday && stu.className === '8A') {
        // Keep Aarav present initially so Demo Step 1 ("Mark Aarav absent -> parent gets alert") pops clearly!
        status = stu.rollNo === 5 || stu.rollNo === 11 ? 'absent' : stu.rollNo === 8 ? 'late' : 'present';
      } else if (isChronic) {
        status = p < 0.34 ? 'absent' : p < 0.42 ? 'late' : 'present';
      } else {
        status = p < 0.055 ? 'absent' : p < 0.08 ? 'late' : p < 0.095 ? 'leave' : 'present';
      }

      attendanceRecords.push({
        date: dateStr,
        studentId: stu.id,
        status,
        markedBy: 'Class Teacher',
        markedAt: `${dateStr} 08:25`,
      });
    }
  }

  // 4. Fee Payments (3 months + today)
  const feePayments: FeePayment[] = [];
  let rcCounter = 2601;
  for (let i = 0; i < students.length; i++) {
    const stu = students[i];
    if (stu.feePaidTotal > 0) {
      const modes: FeePayment['mode'][] = ['UPI', 'NetBanking', 'Card', 'Cheque', 'Cash'];
      const isTodayPay = i % 28 === 0;
      const date = isTodayPay
        ? TODAY_ISO
        : i % 3 === 0
        ? '2026-10-10'
        : i % 3 === 1
        ? '2026-09-14'
        : '2026-11-05';
      feePayments.push({
        id: `PAY-${rcCounter}`,
        receiptNo: `SPS/26-27/${rcCounter}`,
        studentId: stu.id,
        studentName: stu.name,
        className: stu.className,
        amount: isTodayPay ? 20000 : Math.min(stu.feePaidTotal, 20000),
        discount: stu.scholarshipPct > 0 ? 2500 : 0,
        mode: modes[i % modes.length],
        date,
        term: isTodayPay ? 'Q3 (Oct–Dec)' : 'Q2 (Jul–Sep)',
        collectedBy: 'CA Suresh Kulkarni',
        remarks: stu.scholarshipPct > 0 ? `${stu.scholarshipPct}% Merit Scholarship Applied` : 'Regular Term Installment',
      });
      rcCounter++;
    }
  }

  // 5. Expenses (Sep, Oct, Nov 2026)
  const expenses: ExpenseRecord[] = [
    { id: 'EXP-01', date: '2026-11-01', category: 'Salaries', description: 'October Staff Payroll Disbursement (25 Staff)', vendor: 'HDFC Payroll Batch', amount: 1245000, approvedBy: 'Rajeshwar Singhania', paymentMode: 'Bank Transfer' },
    { id: 'EXP-02', date: '2026-11-06', category: 'Utilities', description: 'BSES Electricity & Solar Grid Maintenance', vendor: 'BSES Rajdhani Power', amount: 74500, approvedBy: 'CA Suresh Kulkarni', paymentMode: 'Bank Transfer' },
    { id: 'EXP-03', date: '2026-11-10', category: 'Transport Fuel', description: 'Diesel & CNG Fleet Refill (4 Buses)', vendor: 'IndianOil Dwarka', amount: 68200, approvedBy: 'CA Suresh Kulkarni', paymentMode: 'UPI' },
    { id: 'EXP-04', date: '2026-11-14', category: 'Maintenance', description: 'RO Water Coolers & Smartboard Servicing', vendor: 'EduCare Infra Pvt Ltd', amount: 34800, approvedBy: 'Dr. Meera Deshmukh', paymentMode: 'Bank Transfer' },
    { id: 'EXP-05', date: '2026-11-18', category: 'Supplies', description: 'Chemistry Lab Reagents & Exam Answer Sheets', vendor: 'National Science Emporium', amount: 29400, approvedBy: 'Dr. Meera Deshmukh', paymentMode: 'UPI' },
    { id: 'EXP-06', date: '2026-10-01', category: 'Salaries', description: 'September Staff Payroll Disbursement', vendor: 'HDFC Payroll Batch', amount: 1240000, approvedBy: 'Rajeshwar Singhania', paymentMode: 'Bank Transfer' },
    { id: 'EXP-07', date: '2026-10-12', category: 'Utilities', description: 'Electricity, High-Speed Fiber & Water', vendor: 'BSES & Airtel', amount: 81200, approvedBy: 'CA Suresh Kulkarni', paymentMode: 'Bank Transfer' },
    { id: 'EXP-08', date: '2026-10-19', category: 'Events', description: 'Inter-House Science Exhibition & Awards', vendor: 'Creative Stage Works', amount: 48500, approvedBy: 'Dr. Meera Deshmukh', paymentMode: 'Bank Transfer' },
    { id: 'EXP-09', date: '2026-09-01', category: 'Salaries', description: 'August Staff Payroll Disbursement', vendor: 'HDFC Payroll Batch', amount: 1235000, approvedBy: 'Rajeshwar Singhania', paymentMode: 'Bank Transfer' },
    { id: 'EXP-10', date: '2026-09-15', category: 'Maintenance', description: 'Playground Turf & Basketball Court Repair', vendor: 'Apex Sports Infra', amount: 92000, approvedBy: 'Rajeshwar Singhania', paymentMode: 'Bank Transfer' },
  ];

  // 6. Payroll Slips (November 2026)
  const payrollSlips: PayrollSlip[] = staff.map((s, idx) => {
    const pf = Math.round(s.baseSalary * 0.06);
    const tds = s.baseSalary > 60000 ? Math.round(s.baseSalary * 0.05) : 0;
    const leaveDed = s.statusToday === 'absent' ? 1500 : 0;
    const bonus = idx === 1 || idx === 2 ? 3000 : 0;
    const netPay = s.baseSalary + s.allowances + bonus - pf - tds - leaveDed;
    return {
      id: `PAYSLIP-${s.empCode}`,
      staffId: s.id,
      staffName: s.name,
      empCode: s.empCode,
      roleTitle: s.roleTitle,
      month: 'November 2026',
      baseSalary: s.baseSalary,
      allowances: s.allowances,
      bonus,
      pfDeduction: pf,
      tdsDeduction: tds,
      leaveDeduction: leaveDed,
      netPay,
      status: idx < 18 ? 'Paid' : 'Pending',
      paidDate: idx < 18 ? '2026-11-05' : undefined,
    };
  });

  // 7. Homework Assignments & Submissions
  const homeworks: HomeworkAssignment[] = [
    {
      id: 'HW-01',
      title: 'Linear Equations & Word Problems Worksheet',
      subject: 'Mathematics',
      className: '8A',
      assignedBy: 'Mrs. Ananya Sharma',
      assignedDate: '2026-11-18',
      dueDate: '2026-11-22',
      description: 'Solve Exercise 2.4 Q1 to Q10 in notebook and upload photo/PDF scan.',
      attachmentName: 'Ch2_Linear_Equations_WS.pdf',
      maxMarks: 20,
    },
    {
      id: 'HW-02',
      title: 'Force, Pressure & Friction Lab Report',
      subject: 'Science',
      className: '8A',
      assignedBy: 'Mr. Arvind Subramanian',
      assignedDate: '2026-11-15',
      dueDate: '2026-11-19',
      description: 'Document spring balance readings and friction comparison table.',
      attachmentName: 'Friction_Lab_Template.docx',
      maxMarks: 15,
    },
    {
      id: 'HW-03',
      title: 'Essay: Role of Renewable Energy in Rural India',
      subject: 'English',
      className: '8B',
      assignedBy: 'Mrs. Kavita Nair',
      assignedDate: '2026-11-14',
      dueDate: '2026-11-18',
      description: 'Write 300–350 words with clear introduction, body, and conclusion.',
      attachmentName: 'Essay_Rubric.pdf',
      maxMarks: 20,
    },
    {
      id: 'HW-04',
      title: 'Quadratic Equations Practice Set 4',
      subject: 'Mathematics',
      className: '10A',
      assignedBy: 'Mrs. Ananya Sharma',
      assignedDate: '2026-11-17',
      dueDate: '2026-11-21',
      description: 'Board exam pattern 4-mark application problems.',
      attachmentName: 'Class10_Quadratics.pdf',
      maxMarks: 25,
    },
    {
      id: 'HW-05',
      title: 'मुहावरे एवं वाक्य प्रयोग (अभ्यास पत्र)',
      subject: 'Hindi',
      className: '7A',
      assignedBy: 'Mr. Deepak Joshi',
      assignedDate: '2026-11-16',
      dueDate: '2026-11-20',
      description: 'पाठ 9 से 15 मुहावरों का अर्थ लिखकर वाक्य बनाइए।',
      attachmentName: 'Hindi_Muhavare.pdf',
      maxMarks: 10,
    },
  ];

  const homeworkSubmissions: HomeworkSubmission[] = [];
  for (const hw of homeworks) {
    const classStudents = students.filter((s) => s.className === hw.className);
    for (let i = 0; i < classStudents.length; i++) {
      const stu = classStudents[i];
      let status: HomeworkStatus;
      if (hw.id === 'HW-01' && stu.id === 'STU-8A-01') {
        // Aarav has HW-01 pending so Demo Flow Step 3 works seamlessly!
        status = 'missing';
      } else if (hw.className === '8B') {
        // Class 8B intentionally has ~40% missing to back up the Smart Alert!
        status = i % 5 < 2 ? 'missing' : i % 5 === 2 ? 'late' : 'checked';
      } else {
        const mod = i % 6;
        status = mod < 3 ? 'checked' : mod === 3 ? 'submitted' : mod === 4 ? 'late' : 'missing';
      }

      homeworkSubmissions.push({
        id: `SUB-${hw.id}-${stu.id}`,
        homeworkId: hw.id,
        studentId: stu.id,
        status,
        submittedAt: status !== 'missing' ? `${hw.assignedDate} 18:${10 + (i % 40)}` : undefined,
        fileName: status !== 'missing' ? `${stu.name.split(' ')[0]}_${hw.subject}_HW.pdf` : undefined,
        marks: status === 'checked' ? Math.max(8, hw.maxMarks - (i % 5)) : undefined,
        grade: status === 'checked' ? (i % 5 <= 1 ? 'A1' : i % 5 <= 3 ? 'A2' : 'B1') : undefined,
        teacherRemarks:
          status === 'checked' ? 'Neat presentation and step-by-step working.' : undefined,
        checkedAt: status === 'checked' ? '2026-11-19 15:20' : undefined,
      });
    }
  }

  // 8. PTMs & Slots
  const ptms: PTMEvent[] = [
    {
      id: 'PTM-01',
      title: 'Term 1 Academic Review & Mid-Year PTM',
      date: '2026-11-28',
      className: '8A',
      teacherName: 'Mrs. Ananya Sharma',
      roomNo: 'Block B · Room 204',
      slotDurationMin: 15,
      startTime: '09:00',
      endTime: '12:30',
      notifyChannels: ['In-App', 'WhatsApp', 'SMS', 'Email'],
    },
    {
      id: 'PTM-02',
      title: 'Pre-Board Readiness & Stream Counselling PTM',
      date: '2026-11-29',
      className: '10A',
      teacherName: 'Mr. Arvind Subramanian',
      roomNo: 'Block A · Room 102',
      slotDurationMin: 15,
      startTime: '09:30',
      endTime: '13:00',
      notifyChannels: ['In-App', 'WhatsApp', 'Email'],
    },
  ];

  const class8AStudents = students.filter((s) => s.className === '8A');
  const ptmSlots: PTMSlot[] = [
    { id: 'SLOT-01', ptmId: 'PTM-01', timeRange: '09:00 AM – 09:15 AM', studentId: class8AStudents[1].id, studentName: class8AStudents[1].name, parentName: class8AStudents[1].parentName, bookedAt: '2026-11-18 11:20', reminderSent: true, attendanceStatus: 'attended', teacherNotes: 'Strong in Science; advised daily 20-min Algebra practice.', actionPoints: 'Complete practice sheet 3 before Dec 5.' },
    { id: 'SLOT-02', ptmId: 'PTM-01', timeRange: '09:15 AM – 09:30 AM', studentId: class8AStudents[2].id, studentName: class8AStudents[2].name, parentName: class8AStudents[2].parentName, bookedAt: '2026-11-18 14:05', reminderSent: true, attendanceStatus: 'pending' },
    { id: 'SLOT-03', ptmId: 'PTM-01', timeRange: '09:30 AM – 09:45 AM', reminderSent: false, attendanceStatus: 'pending' }, // Open slot for Parent Demo Flow Step 4!
    { id: 'SLOT-04', ptmId: 'PTM-01', timeRange: '09:45 AM – 10:00 AM', studentId: class8AStudents[3].id, studentName: class8AStudents[3].name, parentName: class8AStudents[3].parentName, bookedAt: '2026-11-19 09:10', reminderSent: true, attendanceStatus: 'skipped', teacherNotes: 'Parent missed slot; follow-up WhatsApp sent.', actionPoints: 'Reschedule phone call on Monday.' },
    { id: 'SLOT-05', ptmId: 'PTM-01', timeRange: '10:00 AM – 10:15 AM', reminderSent: false, attendanceStatus: 'pending' },
    { id: 'SLOT-06', ptmId: 'PTM-01', timeRange: '10:15 AM – 10:30 AM', reminderSent: false, attendanceStatus: 'pending' },
    { id: 'SLOT-07', ptmId: 'PTM-02', timeRange: '09:30 AM – 09:45 AM', studentId: 'STU-10A-01', studentName: students.find((s) => s.id === 'STU-10A-01')?.name, parentName: students.find((s) => s.id === 'STU-10A-01')?.parentName, bookedAt: '2026-11-19 16:40', reminderSent: true, attendanceStatus: 'pending' },
    { id: 'SLOT-08', ptmId: 'PTM-02', timeRange: '09:45 AM – 10:00 AM', reminderSent: false, attendanceStatus: 'pending' },
  ];

  // 9. Admissions CRM Leads
  const admissions: AdmissionLead[] = [
    { id: 'ADM-01', enquiryNo: 'ENQ-2026-104', studentName: 'Reyansh Bhardwaj', applyingClass: 'Class 6', parentName: 'Siddharth Bhardwaj', phone: '+91 98112 34901', email: 'siddharth.b@gmail.com', source: 'Website', stage: 'Assessment', followUpDate: '2026-11-22', notes: 'Interaction test scheduled for Saturday 10:30 AM.', createdAt: '2026-11-14' },
    { id: 'ADM-02', enquiryNo: 'ENQ-2026-105', studentName: 'Myra Sengupta', applyingClass: 'Class 1', parentName: 'Debashish Sengupta', phone: '+91 98711 88420', email: 'debashish.s@yahoo.com', source: 'Referral', stage: 'Fee Offered', followUpDate: '2026-11-21', notes: 'Sibling already in Class 5A; 10% sibling concession discussed.', createdAt: '2026-11-12' },
    { id: 'ADM-03', enquiryNo: 'ENQ-2026-106', studentName: 'Kairav Oberoi', applyingClass: 'Class 9', parentName: 'Nitin Oberoi', phone: '+91 99104 51209', email: 'nitin.oberoi@outlook.com', source: 'Walk-in', stage: 'Campus Tour', followUpDate: '2026-11-23', notes: 'Interested in Science stream labs and bus route R-02.', createdAt: '2026-11-17' },
    { id: 'ADM-04', enquiryNo: 'ENQ-2026-107', studentName: 'Suhana Chawla', applyingClass: 'Class 4', parentName: 'Priyanka Chawla', phone: '+91 98180 67213', email: 'priyanka.c@gmail.com', source: 'Website', stage: 'New Enquiry', followUpDate: '2026-11-20', notes: 'Requested fee brochure and transport route details.', createdAt: '2026-11-19' },
    { id: 'ADM-05', enquiryNo: 'ENQ-2026-101', studentName: 'Vedant Deshpande', applyingClass: 'Class 7', parentName: 'Prakash Deshpande', phone: '+91 98109 30012', email: 'prakash.d@gmail.com', source: 'Referral', stage: 'Enrolled', followUpDate: '2026-11-10', notes: 'Admission confirmed. ID SPS-2026-0301 issued.', createdAt: '2026-11-03' },
  ];

  // 10. Exams & Marks
  const examSchedules: ExamSchedule[] = [
    { id: 'EXM-01', examName: 'Term 1 Half-Yearly Examination', term: 'Term 1', classRange: 'Classes 1–10', startDate: '2026-09-18', endDate: '2026-09-29', status: 'Completed' },
    { id: 'EXM-02', examName: 'Unit Test 2 (Cycle Assessment)', term: 'Unit Test 2', classRange: 'Classes 6–10', startDate: '2026-11-24', endDate: '2026-11-27', status: 'Upcoming' },
    { id: 'EXM-03', examName: 'Term 2 Annual & Pre-Board Examination', term: 'Term 2', classRange: 'Classes 1–10', startDate: '2027-02-15', endDate: '2027-03-04', status: 'Upcoming' },
  ];

  const subjects = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi'];
  const examMarks: ExamMark[] = [];
  // Populate Term 1 marks for Classes 8A, 8B, 9A, 10A so report cards, analytics & topper lists are rich
  const examSampleStudents = students.filter((s) => ['8A', '8B', '9A', '10A'].includes(s.className));
  for (let i = 0; i < examSampleStudents.length; i++) {
    const stu = examSampleStudents[i];
    for (let j = 0; j < subjects.length; j++) {
      const base = stu.rollNo <= 3 ? 86 : stu.rollNo <= 8 ? 74 : 62;
      const variance = Math.floor(rand() * 14);
      examMarks.push({
        id: `MK-${stu.id}-${j}`,
        examName: 'Term 1 Half-Yearly Examination',
        studentId: stu.id,
        subject: subjects[j],
        maxMarks: 100,
        obtainedMarks: Math.min(99, base + variance),
      });
    }
  }

  // 11. Timetable for 8A, 8B, 9A, 10A (shows clash / substitute opportunity for absent Rohit Chauhan!)
  const timetable: TimetableSlot[] = [
    { id: 'TT-1', className: '8A', day: 'Mon', period: 1, time: '08:15–09:00', subject: 'Mathematics', teacherId: 'STF-02', teacherName: 'Mrs. Ananya Sharma', room: '204' },
    { id: 'TT-2', className: '8A', day: 'Mon', period: 2, time: '09:00–09:45', subject: 'Science', teacherId: 'STF-03', teacherName: 'Mr. Arvind Subramanian', room: 'Lab 1' },
    { id: 'TT-3', className: '8A', day: 'Mon', period: 3, time: '09:45–10:30', subject: 'English', teacherId: 'STF-04', teacherName: 'Mrs. Kavita Nair', room: '204' },
    { id: 'TT-4', className: '8A', day: 'Mon', period: 4, time: '10:50–11:35', subject: 'Social Science', teacherId: 'STF-05', teacherName: 'Mr. Rohit Chauhan', room: '204' },
    { id: 'TT-5', className: '8A', day: 'Mon', period: 5, time: '11:35–12:20', subject: 'Hindi', teacherId: 'STF-07', teacherName: 'Mr. Deepak Joshi', room: '204' },
    { id: 'TT-6', className: '8A', day: 'Mon', period: 6, time: '12:20–01:05', subject: 'Computer', teacherId: 'STF-08', teacherName: 'Ms. Priya Menon', room: 'Comp Lab' },
    { id: 'TT-7', className: '8B', day: 'Mon', period: 1, time: '08:15–09:00', subject: 'English', teacherId: 'STF-04', teacherName: 'Mrs. Kavita Nair', room: '205' },
    { id: 'TT-8', className: '8B', day: 'Mon', period: 2, time: '09:00–09:45', subject: 'Mathematics', teacherId: 'STF-09', teacherName: 'Mr. Vivek Tiwari', room: '205' },
    { id: 'TT-9', className: '8B', day: 'Mon', period: 3, time: '09:45–10:30', subject: 'Social Science', teacherId: 'STF-05', teacherName: 'Mr. Rohit Chauhan', room: '205' },
    { id: 'TT-10', className: '9A', day: 'Mon', period: 2, time: '09:00–09:45', subject: 'Social Science', teacherId: 'STF-05', teacherName: 'Mr. Rohit Chauhan', room: '301' },
    { id: 'TT-11', className: '10A', day: 'Mon', period: 1, time: '08:15–09:00', subject: 'Science', teacherId: 'STF-03', teacherName: 'Mr. Arvind Subramanian', room: '305' },
    { id: 'TT-12', className: '10A', day: 'Mon', period: 4, time: '10:50–11:35', subject: 'Mathematics', teacherId: 'STF-02', teacherName: 'Mrs. Ananya Sharma', room: '305' },
  ];

  // 12. Library Books
  const libraryBooks: LibraryBook[] = [
    {
      id: 'LIB-01',
      isbn: '978-81-7450-821-2',
      title: 'Concepts of Physics (Vol. 1)',
      author: 'H.C. Verma',
      category: 'Science Reference',
      shelf: 'S-12',
      totalCopies: 18,
      availableCopies: 16,
      issuedTo: [
        { studentId: 'STU-10A-02', studentName: students.find((s) => s.id === 'STU-10A-02')?.name || 'Student', className: '10A', issueDate: '2026-11-01', dueDate: '2026-11-15', overdueDays: 5, fineAmount: 50 },
        { studentId: 'STU-8A-01', studentName: 'Aarav Malhotra', className: '8A', issueDate: '2026-11-12', dueDate: '2026-11-26', overdueDays: 0, fineAmount: 0 },
      ],
    },
    {
      id: 'LIB-02',
      isbn: '978-01-4342-211-9',
      title: 'Wings of Fire: An Autobiography',
      author: 'A.P.J. Abdul Kalam',
      category: 'Biography',
      shelf: 'B-04',
      totalCopies: 14,
      availableCopies: 13,
      issuedTo: [
        { studentId: 'STU-8B-03', studentName: students.find((s) => s.id === 'STU-8B-03')?.name || 'Student', className: '8B', issueDate: '2026-10-28', dueDate: '2026-11-11', overdueDays: 9, fineAmount: 90 },
      ],
    },
    { id: 'LIB-03', isbn: '978-93-5253-108-7', title: 'NCERT Exemplar Mathematics Class 8', author: 'NCERT Editorial', category: 'Textbook', shelf: 'M-02', totalCopies: 25, availableCopies: 25, issuedTo: [] },
    { id: 'LIB-04', isbn: '978-01-4306-662-0', title: 'Malgudi Days', author: 'R.K. Narayan', category: 'Literature', shelf: 'L-08', totalCopies: 12, availableCopies: 12, issuedTo: [] },
  ];

  // 13. Inventory & Assets
  const inventory: InventoryItem[] = [
    { id: 'INV-01', sku: 'UNI-BLZ-M', name: 'Winter School Blazer (Medium)', category: 'Uniforms', stock: 18, minThreshold: 25, unitPrice: 1450, supplier: 'Raymond Schoolwear', lastRestocked: '2026-10-15' },
    { id: 'INV-02', sku: 'LAB-MIC-04', name: 'Compound Optical Microscope', category: 'Lab Equipment', stock: 24, minThreshold: 15, unitPrice: 6800, supplier: 'LabTech India', lastRestocked: '2026-08-20' },
    { id: 'INV-03', sku: 'BK-SET-08', name: 'Class 8 Complete NCERT Book Bundle', category: 'Books', stock: 9, minThreshold: 15, unitPrice: 1280, supplier: 'Delhi Book Depot', lastRestocked: '2026-09-02' },
    { id: 'INV-04', sku: 'SPT-CRK-12', name: 'SG Kashmir Willow Cricket Kits', category: 'Sports', stock: 12, minThreshold: 8, unitPrice: 3200, supplier: 'Meerut Sports Co.', lastRestocked: '2026-10-22' },
    { id: 'INV-05', sku: 'STN-EXM-A4', name: 'Main Exam Ruled Answer Booklets (Pack of 100)', category: 'Stationery', stock: 14, minThreshold: 20, unitPrice: 420, supplier: 'Navneet Papers', lastRestocked: '2026-11-04' },
  ];

  // 14. Leave Requests
  const leaveRequests: LeaveRequest[] = [
    { id: 'LV-01', applicantType: 'Staff', applicantId: 'STF-09', applicantName: 'Mr. Vivek Tiwari', meta: 'Mathematics Dept', fromDate: '2026-11-20', toDate: '2026-11-21', reason: 'Family wedding out of station', status: 'Approved', appliedAt: '2026-11-17', reviewedBy: 'Dr. Meera Deshmukh' },
    { id: 'LV-02', applicantType: 'Staff', applicantId: 'STF-05', applicantName: 'Mr. Rohit Chauhan', meta: 'Humanities Dept', fromDate: '2026-11-20', toDate: '2026-11-20', reason: 'Sudden viral fever', status: 'Pending', appliedAt: '2026-11-20 06:45' },
    { id: 'LV-03', applicantType: 'Student', applicantId: 'STU-8A-05', applicantName: class8AStudents[4].name, meta: 'Class 8A', fromDate: '2026-11-20', toDate: '2026-11-22', reason: 'Doctor advised rest for seasonal flu', status: 'Pending', appliedAt: '2026-11-19 20:15' },
    { id: 'LV-04', applicantType: 'Student', applicantId: 'STU-9A-03', applicantName: students.find((s) => s.id === 'STU-9A-03')?.name || 'Student', meta: 'Class 9A', fromDate: '2026-11-25', toDate: '2026-11-26', reason: 'Zonal Badminton Tournament Participation', status: 'Pending', appliedAt: '2026-11-19 17:40' },
  ];

  // 15. School Events
  const events: SchoolEvent[] = [
    { id: 'EVT-01', title: 'Unit Test 2 Begins (Classes 6–10)', date: '2026-11-24', endDate: '2026-11-27', category: 'Exam', audience: 'Classes 6–10', description: 'Syllabus circular shared via Parent App and WhatsApp.', reminderSet: true },
    { id: 'EVT-02', title: 'Term 1 PTM (Class 8A & Middle Wing)', date: '2026-11-28', category: 'PTM', audience: 'Parents & Teachers', description: '15-minute pre-booked parent review slots.', reminderSet: true },
    { id: 'EVT-03', title: 'Annual Day & Cultural Showcase "Udaan 2026"', date: '2026-12-12', category: 'Cultural', audience: 'All Students & Parents', description: 'Main Auditorium · Chief Guest arrival at 4:30 PM.', reminderSet: true },
    { id: 'EVT-04', title: 'Inter-House Athletics Meet', date: '2026-12-19', category: 'Sports', audience: 'All Classes', description: 'Track & field finals across Tagore, Raman, Sarojini & Vivekananda houses.', reminderSet: false },
    { id: 'EVT-05', title: 'Winter Vacation', date: '2026-12-28', endDate: '2027-01-06', category: 'Holiday', audience: 'Whole School', description: 'School reopens Thursday, Jan 7, 2027 at 8:15 AM.', reminderSet: false },
  ];

  // 16. Behaviour, Health, Visitors, Complaints
  const behaviourLogs: BehaviourLog[] = [
    { id: 'BH-01', studentId: 'STU-8A-01', studentName: 'Aarav Malhotra', className: '8A', date: '2026-11-12', type: 'Appreciation', summary: 'Led Robotics Club showcase team and assisted Class 6 juniors.', reportedBy: 'Ms. Priya Menon' },
    { id: 'BH-02', studentId: 'STU-8B-04', studentName: students.find((s) => s.id === 'STU-8B-04')?.name || 'Student', className: '8B', date: '2026-11-16', type: 'Warning', summary: 'Repeatedly arriving late to first period and missing lab manual.', counsellorNote: 'Scheduled 1-on-1 check-in with student & parent.', reportedBy: 'Mrs. Kavita Nair' },
    { id: 'BH-03', studentId: 'STU-9A-07', studentName: students.find((s) => s.id === 'STU-9A-07')?.name || 'Student', className: '9A', date: '2026-11-18', type: 'Counselling', summary: 'Exam anxiety counselling session completed; study planner created.', counsellorNote: 'Follow-up after Unit Test 2.', reportedBy: 'Dr. Meera Deshmukh' },
  ];

  const healthVisits: HealthVisit[] = [
    { id: 'HL-01', studentId: 'STU-5A-02', studentName: students.find((s) => s.id === 'STU-5A-02')?.name || 'Student', className: '5A', date: '2026-11-20', time: '10:15 AM', complaint: 'Minor scrape during recess', actionTaken: 'Antiseptic dressing applied; resumed class.', parentNotified: true, nurseName: 'Sr. Rose Mathew' },
    { id: 'HL-02', studentId: 'STU-8A-01', studentName: 'Aarav Malhotra', className: '8A', date: '2026-10-14', time: '11:40 AM', complaint: 'Mild headache & dehydration', actionTaken: 'ORS hydration and 20 min rest in infirmary.', parentNotified: true, nurseName: 'Sr. Rose Mathew' },
  ];

  const visitors: VisitorEntry[] = [
    { id: 'VIS-01', passNo: 'GATE-401', type: 'Visitor', personName: 'Siddharth Bhardwaj', phone: '+91 98112 34901', purpose: 'Admission Inquiry & Campus Tour', whomToMeet: 'Admissions Office', checkIn: '10:05 AM', status: 'Inside' },
    { id: 'VIS-02', passNo: 'ELP-118', type: 'Early Leave Pass', personName: 'Meenakshi Iyer', phone: '+91 98101 55421', purpose: 'Dental Appointment (Parent Verified)', whomToMeet: 'Class 6B', studentId: 'STU-6B-03', studentClass: '6B', checkIn: '11:30 AM', checkOut: '11:42 AM', status: 'Approved Exit' },
  ];

  const complaints: ComplaintItem[] = [
    { id: 'CMP-01', ticketNo: 'FB-2026-019', parentName: 'Rakesh Khanna', studentName: students.find((s) => s.className === '4A')?.name || 'Student', className: '4A', category: 'Transport', subject: 'Bus R-03 morning arrival delayed by 10 mins at Mahipalpur stop', description: 'Please check traffic diversion timing at Mahipalpur flyover so kids reach before assembly.', createdAt: '2026-11-18', status: 'In Review', resolutionNote: 'Transport coordinator revising departure by 10 mins earlier.' },
    { id: 'CMP-02', ticketNo: 'FB-2026-018', parentName: 'Vikram Malhotra', studentName: 'Aarav Malhotra', className: '8A', category: 'Canteen', subject: 'Request more fresh fruit bowls in lunch menu', description: 'Parents of middle wing would appreciate seasonal fruit options.', createdAt: '2026-11-11', status: 'Resolved', resolutionNote: 'Seasonal fruit bowl added on Mon/Wed/Fri effective Nov 15.' },
  ];

  // 17. Simulated Alert Messages & Audit Trail
  const alertsLog: SimulatedAlertMessage[] = [
    {
      id: 'MSG-01',
      channel: 'WhatsApp',
      recipientName: students.find((s) => s.id === 'STU-8A-05')?.parentName || 'Parent',
      recipientContact: students.find((s) => s.id === 'STU-8A-05')?.parentPhone || '+91 98110 00001',
      studentName: students.find((s) => s.id === 'STU-8A-05')?.name,
      category: 'Absence',
      message: 'Dear Parent, your ward was marked ABSENT today (20 Nov 2026) in Class 8A. Please reply or submit a leave note in VidyaSetu Parent App.',
      timestamp: '2026-11-20 08:31',
      status: 'Read',
    },
    {
      id: 'MSG-02',
      channel: 'SMS',
      recipientName: 'Class 8A Parents (15)',
      recipientContact: 'Broadcast Group 8A',
      category: 'PTM',
      message: 'Shantiniketan Public School: Term 1 PTM for Class 8A is scheduled on Sat, 28 Nov (09:00 AM - 12:30 PM). Book your 15-min slot on VidyaSetu App.',
      timestamp: '2026-11-18 10:15',
      status: 'Delivered',
    },
  ];

  const auditLogs: AuditEntry[] = [
    { id: 'AUD-01', timestamp: '2026-11-20 09:42', actorName: 'CA Suresh Kulkarni', actorRole: 'accountant', module: 'Finance', action: 'Fee Collected', details: 'Receipt SPS/26-27/2601 · ₹20,000 via UPI' },
    { id: 'AUD-02', timestamp: '2026-11-20 08:30', actorName: 'Mrs. Ananya Sharma', actorRole: 'teacher', module: 'Attendance', action: 'Class Attendance Submitted', details: 'Class 8A marked (12 Present, 2 Absent, 1 Late)' },
    { id: 'AUD-03', timestamp: '2026-11-19 16:15', actorName: 'Dr. Meera Deshmukh', actorRole: 'principal', module: 'HR & Leave', action: 'Leave Approved', details: 'Approved leave for Mr. Vivek Tiwari (20–21 Nov)' },
    { id: 'AUD-04', timestamp: '2026-11-19 14:10', actorName: 'Rajeshwar Singhania', actorRole: 'owner', module: 'Settings', action: 'Policy Updated', details: 'Low attendance alert threshold verified at 75%' },
  ];

  return {
    settings: INITIAL_SETTINGS,
    staff,
    students,
    attendanceRecords,
    feeStructures: INITIAL_FEE_STRUCTURES,
    feePayments,
    expenses,
    payrollSlips,
    homeworks,
    homeworkSubmissions,
    ptms,
    ptmSlots,
    admissions,
    examSchedules,
    examMarks,
    timetable,
    transportRoutes: INITIAL_TRANSPORT_ROUTES,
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
    workingDates,
  };
}

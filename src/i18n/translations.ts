import { Language, UserRole } from '../types/school';

export const TRANSLATIONS: Record<
  Language,
  {
    appName: string;
    schoolName: string;
    academicYear: string;
    switchRole: string;
    demoMode: string;
    parentMobilePreview: string;
    searchPlaceholder: string;
    notifications: string;
    groups: {
      command: string;
      core: string;
      academics: string;
      operations: string;
      governance: string;
    };
    nav: Record<string, string>;
    roles: Record<UserRole, string>;
    common: {
      save: string;
      cancel: string;
      exportCsv: string;
      print: string;
      add: string;
      filter: string;
      search: string;
      markAllPresent: string;
      sendReminder: string;
      collectFee: string;
      today: string;
      viewProfile: string;
      approve: string;
      reject: string;
      all: string;
    };
    dashboard: {
      title: string;
      subtitle: string;
      attendanceToday: string;
      feesCollectedToday: string;
      pendingDues: string;
      absentTeachers: string;
      smartInsights: string;
      incomeVsExpense: string;
      collectionGauge: string;
      upcomingEvents: string;
      recentAudit: string;
    };
  }
> = {
  en: {
    appName: 'VidyaSetu OS',
    schoolName: 'Shantiniketan Public School',
    academicYear: 'AY 2026–27 (Apr–Mar)',
    switchRole: 'Switch Role',
    demoMode: 'Guided Demo',
    parentMobilePreview: 'Parent Mobile View',
    searchPlaceholder: 'Search student, parent, teacher, receipt no…',
    notifications: 'Alerts & Logs',
    groups: {
      command: 'Executive',
      core: 'Core Modules',
      academics: 'Academics',
      operations: 'Operations & Care',
      governance: 'Owner Control & Pitch',
    },
    nav: {
      command: 'Command Center',
      attendance: 'Attendance',
      finance: 'Finance & Payroll',
      homework: 'Homework Checker',
      ptm: 'PTM Notifier',
      students: 'Students 360°',
      admissions: 'Admissions CRM',
      exams: 'Exams & Reports',
      timetable: 'Timetable',
      communication: 'Communication Hub',
      transport: 'Transport & Fleet',
      library: 'Library',
      inventory: 'Inventory & Assets',
      hr: 'Staff HR & Leave',
      safety: 'Discipline, Health & Gate',
      complaints: 'Feedback Box',
      events: 'Events Calendar',
      reports: 'Reports & Audit',
      settings: 'Settings',
      pitch: 'Client Pitch & Tech Spec',
      portal: 'My Family Portal',
    },
    roles: {
      owner: 'Owner / Admin',
      principal: 'Principal',
      teacher: 'Teacher',
      accountant: 'Accountant',
      parent: 'Parent',
      student: 'Student',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      exportCsv: 'Export CSV',
      print: 'Print',
      add: 'Add New',
      filter: 'Filter',
      search: 'Search',
      markAllPresent: 'Mark All Present',
      sendReminder: 'Send Fee Reminder',
      collectFee: 'Collect Fee',
      today: 'Today',
      viewProfile: '360° Profile',
      approve: 'Approve',
      reject: 'Reject',
      all: 'All',
    },
    dashboard: {
      title: 'Owner Command Center',
      subtitle: 'Live school pulse across academics, attendance, finance, and campus operations',
      attendanceToday: "Today's Attendance",
      feesCollectedToday: 'Fees Collected Today',
      pendingDues: 'Total Pending Dues',
      absentTeachers: 'Teachers Absent Today',
      smartInsights: 'Smart Alerts & Insights',
      incomeVsExpense: 'Monthly Income vs Expense (INR)',
      collectionGauge: 'Annual Fee Collection Rate',
      upcomingEvents: 'Upcoming Events & PTMs',
      recentAudit: 'Live Audit Trail',
    },
  },
  hi: {
    appName: 'विद्यासेतु OS',
    schoolName: 'शांतिनिकेतन पब्लिक स्कूल',
    academicYear: 'सत्र 2026–27 (अप्रैल–मार्च)',
    switchRole: 'भूमिका बदलें',
    demoMode: 'गाइडेड डेमो',
    parentMobilePreview: 'अभिभावक मोबाइल व्यू',
    searchPlaceholder: 'छात्र, अभिभावक, शिक्षक या रसीद खोजें…',
    notifications: 'अलर्ट और लॉग',
    groups: {
      command: 'प्रबंधन केंद्र',
      core: 'मुख्य मॉड्यूल',
      academics: 'शैक्षणिक',
      operations: 'संचालन व सुरक्षा',
      governance: 'नियंत्रण व रिपोर्ट',
    },
    nav: {
      command: 'ओनर कमांड सेंटर',
      attendance: 'उपस्थिति (Attendance)',
      finance: 'वित्त और वेतन',
      homework: 'गृहकार्य चेकर',
      ptm: 'पीटीएम (PTM) सूचक',
      students: 'छात्र 360° प्रोफ़ाइल',
      admissions: 'प्रवेश व पूछताछ CRM',
      exams: 'परीक्षा व अंकपत्र',
      timetable: 'समय-सारणी',
      communication: 'संदेश व सूचना केंद्र',
      transport: 'परिवहन (बस रूट)',
      library: 'पुस्तकालय',
      inventory: 'भंडार व संपत्ति',
      hr: 'स्टाफ HR व अवकाश',
      safety: 'अनुशासन, स्वास्थ्य व गेट',
      complaints: 'शिकायत व सुझाव पेटिका',
      events: 'कार्यक्रम कैलेंडर',
      reports: 'रिपोर्ट और ऑडिट लॉग',
      settings: 'विद्यालय सेटिंग्स',
      pitch: 'क्लाइंट पिच व तकनीकी दस्तावेज़',
      portal: 'मेरा पारिवारिक पोर्टल',
    },
    roles: {
      owner: 'स्वामी / एडमिन',
      principal: 'प्रधानाचार्य',
      teacher: 'शिक्षक',
      accountant: 'लेखापाल',
      parent: 'अभिभावक',
      student: 'छात्र',
    },
    common: {
      save: 'सहेजें',
      cancel: 'रद्द करें',
      exportCsv: 'CSV डाउनलोड',
      print: 'प्रिंट करें',
      add: 'नया जोड़ें',
      filter: 'फ़िल्टर',
      search: 'खोजें',
      markAllPresent: 'सभी को उपस्थित करें',
      sendReminder: 'शुल्क अनुस्मारक भेजें',
      collectFee: 'शुल्क जमा करें',
      today: 'आज',
      viewProfile: '360° प्रोफ़ाइल',
      approve: 'स्वीकृत करें',
      reject: 'अस्वीकार करें',
      all: 'सभी',
    },
    dashboard: {
      title: 'ओनर कमांड सेंटर',
      subtitle: 'उपस्थिति, शुल्क संग्रह, शैक्षणिक प्रगति और परिसर संचालन का लाइव विवरण',
      attendanceToday: 'आज की उपस्थिति',
      feesCollectedToday: 'आज जमा शुल्क',
      pendingDues: 'कुल बकाया शुल्क',
      absentTeachers: 'आज अनुपस्थित शिक्षक',
      smartInsights: 'स्मार्ट अलर्ट व अंतर्दृष्टि',
      incomeVsExpense: 'मासिक आय बनाम व्यय (INR)',
      collectionGauge: 'वार्षिक शुल्क संग्रह दर',
      upcomingEvents: 'आगामी कार्यक्रम व PTM',
      recentAudit: 'लाइव ऑडिट लॉग',
    },
  },
};

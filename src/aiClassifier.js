// src/aiClassifier.js
// Rule-based NLP & weighted scoring expert system for Student Help Desk

export const MODULES = {
  Transportation: [
    'Late Bus / Delay in Bus',
    'Bus Overspeed & Rash Driving',
    'Bus Route / Pass Issue',
  ],
  Hostel: [
    'Poor Mess / Food Quality',
    'Room Maintenance / Water / Electricity',
    'Hostel Wi-Fi & Security',
  ],
  Academic: [
    'Faculty / Class Schedule Issue',
    'Course Material / Syllabus Query',
    'Attendance Discrepancy',
  ],
  Examination: [
    'Exam Timetable / Admit Card',
    'Marks / Result Correction',
    'Re-evaluation Request',
  ],
  'Fees and Scholarship': [
    'Fee Payment Receipt / Refund',
    'Scholarship Approval Delay',
    'Fine / Late Fee Dispute',
  ],
  Library: [
    'Book Availability / Issue Limit',
    'Digital Library / E-Journal Access',
    'Library Card / Fine Issue',
  ],
  'Technical and IT': [
    'Campus Wi-Fi / Internet Down',
    'Student Portal / ERP Login Error',
    'Computer Lab Hardware / Software',
  ],
  'Student Welfare and Personal Issues': [
    'Medical / Health Center Support',
    'Counseling & Anti-Ragging',
    'ID Card / Bonafide Certificate',
  ],
};

// Phrase match = +5 points | Single-word keyword match = +2 points
const RULES = [
  // Transportation
  {
    module: 'Transportation',
    subModule: 'Late Bus / Delay in Bus',
    phrases: [
      'delay in bus',
      'bus delay',
      'bus delayed',
      'late bus',
      'bus is late',
      'bus did not arrive',
      'bus arrived late',
      'pickup delay',
      'timing issue',
    ],
    keywords: ['bus', 'delay', 'delayed', 'late', 'timing', 'pickup', 'arrive', 'driver', 'stop'],
  },
  {
    module: 'Transportation',
    subModule: 'Bus Overspeed & Rash Driving',
    phrases: [
      'bus overspeed',
      'rash driving',
      'fast driving',
      'dangerous driving',
      'over speeding',
      'speed limit',
    ],
    keywords: ['overspeed', 'speed', 'speeding', 'rash', 'fast', 'brake', 'accident', 'reckless'],
  },
  {
    module: 'Transportation',
    subModule: 'Bus Route / Pass Issue',
    phrases: [
      'bus pass',
      'bus route',
      'route change',
      'transport pass',
      'bus seat',
      'overcrowded bus',
    ],
    keywords: ['route', 'pass', 'transport', 'seat', 'crowded', 'overcrowded', 'shuttle', 'van'],
  },

  // Hostel
  {
    module: 'Hostel',
    subModule: 'Poor Mess / Food Quality',
    phrases: [
      'mess food',
      'food quality',
      'poor mess',
      'bad food',
      'stale food',
      'hygiene issue',
      'unhygienic food',
    ],
    keywords: ['mess', 'food', 'meal', 'breakfast', 'lunch', 'dinner', 'hygiene', 'unhygienic', 'stale'],
  },
  {
    module: 'Hostel',
    subModule: 'Room Maintenance / Water / Electricity',
    phrases: [
      'room maintenance',
      'water supply',
      'no water',
      'power cut',
      'electricity issue',
      'fan not working',
      'light not working',
      'broken bed',
      'bathroom dirty',
    ],
    keywords: ['hostel', 'room', 'water', 'electricity', 'power', 'fan', 'light', 'leak', 'bathroom', 'warden', 'plumber'],
  },
  {
    module: 'Hostel',
    subModule: 'Hostel Wi-Fi & Security',
    phrases: [
      'hostel wifi',
      'hostel security',
      'gate timing',
      'cctv not working',
      'hostel internet',
    ],
    keywords: ['security', 'guard', 'cctv', 'gate', 'curfew', 'theft', 'lock'],
  },

  // Academic
  {
    module: 'Academic',
    subModule: 'Faculty / Class Schedule Issue',
    phrases: [
      'class schedule',
      'timetable clash',
      'faculty absent',
      'class cancelled',
      'extra class',
      'lecture timing',
    ],
    keywords: ['class', 'lecture', 'faculty', 'teacher', 'professor', 'schedule', 'timetable', 'cancelled'],
  },
  {
    module: 'Academic',
    subModule: 'Course Material / Syllabus Query',
    phrases: [
      'course material',
      'study material',
      'syllabus incomplete',
      'notes not uploaded',
      'assignment submission',
    ],
    keywords: ['syllabus', 'notes', 'material', 'assignment', 'subject', 'course', 'pdf', 'slides'],
  },
  {
    module: 'Academic',
    subModule: 'Attendance Discrepancy',
    phrases: [
      'attendance issue',
      'attendance missing',
      'wrong attendance',
      'short attendance',
      'attendance not updated',
    ],
    keywords: ['attendance', 'absent', 'present', 'percentage', 'shortage'],
  },

  // Examination
  {
    module: 'Examination',
    subModule: 'Exam Timetable / Admit Card',
    phrases: [
      'admit card',
      'hall ticket',
      'exam timetable',
      'exam schedule',
      'exam date',
      'seat allotment',
    ],
    keywords: ['exam', 'examination', 'admit', 'hall', 'ticket', 'seating', 'center'],
  },
  {
    module: 'Examination',
    subModule: 'Marks / Result Correction',
    phrases: [
      'result correction',
      'wrong marks',
      'marks missing',
      'internal marks',
      'grade card',
      'marksheet error',
    ],
    keywords: ['marks', 'result', 'grade', 'cgpa', 'sgpa', 'marksheet', 'score', 'fail'],
  },
  {
    module: 'Examination',
    subModule: 'Re-evaluation Request',
    phrases: [
      're evaluation',
      'reevaluation',
      'rechecking paper',
      'answer sheet',
      'paper review',
    ],
    keywords: ['reevaluation', 'recheck', 'rechecking', 'scrutiny', 'backlog', 'supplementary'],
  },

  // Fees and Scholarship
  {
    module: 'Fees and Scholarship',
    subModule: 'Fee Payment Receipt / Refund',
    phrases: [
      'fee payment',
      'payment receipt',
      'fee refund',
      'double payment',
      'transaction failed',
      'tuition fee',
    ],
    keywords: ['fee', 'fees', 'payment', 'receipt', 'refund', 'paid', 'transaction', 'upi', 'challan'],
  },
  {
    module: 'Fees and Scholarship',
    subModule: 'Scholarship Approval Delay',
    phrases: [
      'scholarship approval',
      'scholarship delay',
      'scholarship status',
      'scholarship form',
      'financial aid',
    ],
    keywords: ['scholarship', 'stipend', 'grant', 'concession', 'waiver', 'approval'],
  },
  {
    module: 'Fees and Scholarship',
    subModule: 'Fine / Late Fee Dispute',
    phrases: [
      'late fee',
      'fine dispute',
      'penalty charge',
      'extra fine',
      'wrong fine',
    ],
    keywords: ['fine', 'penalty', 'dues', 'overdue', 'charge'],
  },

  // Library
  {
    module: 'Library',
    subModule: 'Book Availability / Issue Limit',
    phrases: [
      'book not available',
      'issue book',
      'book limit',
      'return book',
      'library book',
    ],
    keywords: ['library', 'book', 'books', 'borrow', 'issue', 'return', 'stock', 'librarian'],
  },
  {
    module: 'Library',
    subModule: 'Digital Library / E-Journal Access',
    phrases: [
      'digital library',
      'e journal',
      'ebook access',
      'online journal',
      'ieee access',
    ],
    keywords: ['ebook', 'journal', 'digital', 'database', 'research', 'ieee'],
  },
  {
    module: 'Library',
    subModule: 'Library Card / Fine Issue',
    phrases: [
      'library card',
      'library fine',
      'lost book',
      'card renewal',
    ],
    keywords: ['renewal', 'renew', 'barcode', 'overtime'],
  },

  // Technical and IT
  {
    module: 'Technical and IT',
    subModule: 'Campus Wi-Fi / Internet Down',
    phrases: [
      'wifi not working',
      'campus wifi',
      'internet down',
      'no internet',
      'slow network',
      'network error',
    ],
    keywords: ['wifi', 'internet', 'network', 'lan', 'ethernet', 'connection', 'router', 'slow'],
  },
  {
    module: 'Technical and IT',
    subModule: 'Student Portal / ERP Login Error',
    phrases: [
      'erp login',
      'student portal',
      'cannot login',
      'password reset',
      'portal error',
      'website down',
      'otp not received',
    ],
    keywords: ['erp', 'portal', 'login', 'password', 'account', 'website', 'server', 'bug', 'crash', 'otp'],
  },
  {
    module: 'Technical and IT',
    subModule: 'Computer Lab Hardware / Software',
    phrases: [
      'computer lab',
      'lab pc',
      'pc not working',
      'software install',
      'projector not working',
      'mouse broken',
    ],
    keywords: ['lab', 'computer', 'pc', 'system', 'keyboard', 'mouse', 'monitor', 'projector', 'software', 'hardware'],
  },

  // Student Welfare and Personal Issues
  {
    module: 'Student Welfare and Personal Issues',
    subModule: 'Medical / Health Center Support',
    phrases: [
      'health center',
      'medical help',
      'first aid',
      'doctor unavailable',
      'medical emergency',
    ],
    keywords: ['medical', 'doctor', 'health', 'hospital', 'ambulance', 'medicine', 'sick', 'injury'],
  },
  {
    module: 'Student Welfare and Personal Issues',
    subModule: 'Counseling & Anti-Ragging',
    phrases: [
      'anti ragging',
      'ragging complaint',
      'mental health',
      'stress counseling',
      'harassment issue',
    ],
    keywords: ['ragging', 'bully', 'bullying', 'harassment', 'counseling', 'counsellor', 'stress', 'mental'],
  },
  {
    module: 'Student Welfare and Personal Issues',
    subModule: 'ID Card / Bonafide Certificate',
    phrases: [
      'id card',
      'bonafide certificate',
      'character certificate',
      'transfer certificate',
      'lost id',
    ],
    keywords: ['id', 'identity', 'bonafide', 'certificate', 'document', 'noc', 'tc'],
  },
];

export function classifyComplaint(text) {
  const clean = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return null;

  const words = clean.split(/\s+/);
  let bestRule = null;
  let highestScore = 0;

  for (const rule of RULES) {
    let score = 0;

    for (const phrase of rule.phrases || []) {
      if (clean.includes(phrase)) score += 5;
    }

    for (const kw of rule.keywords || []) {
      if (words.includes(kw)) score += 2;
    }

    if (score > highestScore) {
      highestScore = score;
      bestRule = rule;
    }
  }

  if (!bestRule || highestScore === 0) return null;

  return {
    module: bestRule.module,
    subModule: bestRule.subModule,
    confidence: Math.min(99, 65 + highestScore * 5),
  };
}

// src/aiClassifier.js
// Rule-Based NLP & Weighted Scoring Expert System for Student Help Desk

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

// Domain Knowledge Rules:
// Multi-word phrase match = +5 points | Single-word keyword match = +2 points
const RULES = [
  // 1. Transportation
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

  // 2. Hostel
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

  // 3. Academic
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

  // 4. Examination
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

  // 5. Fees and Scholarship
  {
    module: 'Fees and Scholarship

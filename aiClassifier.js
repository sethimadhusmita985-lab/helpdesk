// Rule-based + weighted scoring AI classifier for Student Help Desk complaints
const CATEGORY_PROFILES = [
  {
    category: "Academic Issues",
    keywords: [
      { term: "syllabus", weight: 4 },
      { term: "teacher", weight: 3 },
      { term: "faculty", weight: 3 },
      { term: "class", weight: 2 },
      { term: "classes", weight: 2 },
      { term: "lecture", weight: 3 },
      { term: "attendance", weight: 3 },
      { term: "internal marks", weight: 4 },
      { term: "marks", weight: 2 },
      { term: "assignment", weight: 3 },
      { term: "timetable", weight: 3 },
      { term: "lab class", weight: 4 },
      { term: "academics", weight: 3 },
      { term: "subject", weight: 2 },
    ],
    subIssueRules: [
      {
        subIssue: "Teachers not completing the syllabus",
        terms: ["syllabus", "not completing", "incomplete syllabus", "course not finished"],
      },
      {
        subIssue: "Classes not conducted regularly",
        terms: ["classes not conducted", "irregular classes", "class cancelled", "no class"],
      },
      {
        subIssue: "Faculty not available during scheduled classes",
        terms: ["faculty not available", "teacher absent", "professor not present", "scheduled class"],
      },
      {
        subIssue: "Problems understanding course subjects",
        terms: ["understanding", "difficult to understand", "course subject", "concept unclear"],
      },
      {
        subIssue: "Incorrect attendance records",
        terms: ["incorrect attendance", "wrong attendance", "attendance missing", "attendance record"],
      },
      {
        subIssue: "Internal marks not updated",
        terms: ["internal marks", "sessional marks", "marks not updated", "internal score"],
      },
      {
        subIssue: "Assignment submission problems",
        terms: ["assignment submission", "submit assignment", "assignment problem"],
      },
      {
        subIssue: "Timetable-related issues",
        terms: ["timetable", "class schedule", "schedule clash"],
      },
      {
        subIssue: "Lab classes not conducted",
        terms: ["lab class", "practical class not conducted", "lab not held"],
      },
      {
        subIssue: "Discrimination or unfair treatment in academics",
        terms: ["discrimination", "unfair treatment", "partiality", "bias"],
      },
      {
        subIssue: "Problems related to teaching and academics",
        terms: ["teaching", "academics", "academic issue"],
      },
    ],
  },
  {
    category: "Examination Issues",
    keywords: [
      { term: "exam", weight: 3 },
      { term: "examination", weight: 3 },
      { term: "admit card", weight: 5 },
      { term: "hall ticket", weight: 4 },
      { term: "result", weight: 4 },
      { term: "revaluation", weight: 5 },
      { term: "recheck", weight: 4 },
      { term: "practical exam", weight: 4 },
      { term: "back paper", weight: 5 },
      { term: "backlog", weight: 4 },
      { term: "exam fee", weight: 4 },
      { term: "exam form", weight: 4 },
    ],
    subIssueRules: [
      {
        subIssue: "Admit card not generated",
        terms: ["admit card", "hall ticket", "not generated"],
      },
      {
        subIssue: "Examination form submission problems",
        terms: ["exam form", "examination form", "form submission"],
      },
      {
        subIssue: "Incorrect marks in results",
        terms: ["incorrect marks", "wrong marks", "result error", "marks wrong"],
      },
      {
        subIssue: "Revaluation application problems",
        terms: ["revaluation", "re-evaluation", "recheck"],
      },
      {
        subIssue: "Practical examination issues",
        terms: ["practical exam", "practical examination", "viva", "lab exam"],
      },
      {
        subIssue: "Examination timetable conflicts",
        terms: ["exam timetable", "exam clash", "date sheet", "exam schedule"],
      },
      {
        subIssue: "Back paper registration problems",
        terms: ["back paper", "backlog", "supplementary"],
      },
      {
        subIssue: "Result not published",
        terms: ["result not published", "result pending", "result awaited", "result"],
      },
      {
        subIssue: "Mistakes in student examination details",
        terms: ["spelling", "examination details", "wrong name on admit", "details mistake"],
      },
      {
        subIssue: "Examination fee payment problems",
        terms: ["exam fee", "examination fee", "exam payment"],
      },
    ],
  },
  {
    category: "Fees and Scholarship Issues",
    keywords: [
      { term: "fee", weight: 3 },
      { term: "fees", weight: 3 },
      { term: "tuition", weight: 4 },
      { term: "scholarship", weight: 5 },
      { term: "receipt", weight: 4 },
      { term: "excess fee", weight: 5 },
      { term: "overcharge", weight: 4 },
      { term: "refund", weight: 3 },
      { term: "education loan", weight: 5 },
      { term: "loan", weight: 3 },
    ],
    subIssueRules: [
      {
        subIssue: "Tuition fee payment failure",
        terms: ["tuition fee", "payment failed", "payment failure", "fee payment"],
      },
      {
        subIssue: "Scholarship not received",
        terms: ["scholarship not received", "scholarship pending", "scholarship money"],
      },
      {
        subIssue: "Excess fee charged",
        terms: ["excess fee", "extra fee", "overcharged", "charged more"],
      },
      {
        subIssue: "Fee receipt not generated",
        terms: ["receipt", "fee receipt", "invoice not generated"],
      },
      {
        subIssue: "Scholarship application problems",
        terms: ["scholarship application", "scholarship form", "apply scholarship"],
      },
      {
        subIssue: "Education loan documentation issues",
        terms: ["education loan", "loan document", "bonafide for loan", "bank loan"],
      },
    ],
  },
  {
    category: "Hostel Issues",
    keywords: [
      { term: "hostel", weight: 4 },
      { term: "mess", weight: 4 },
      { term: "food", weight: 4 },
      { term: "warden", weight: 4 },
      { term: "roommate", weight: 3 },
      { term: "room", weight: 2 },
      { term: "water", weight: 3 },
      { term: "electricity", weight: 3 },
      { term: "power cut", weight: 3 },
      { term: "washroom", weight: 4 },
      { term: "bathroom", weight: 4 },
      { term: "toilet", weight: 4 },
      { term: "hostel wifi", weight: 5 },
    ],
    subIssueRules: [
      {
        subIssue: "Water supply problems",
        terms: ["water supply", "no water", "drinking water", "water problem", "tap water"],
      },
      {
        subIssue: "Electricity problems",
        terms: ["electricity", "power cut", "no current", "light not working", "fan not working"],
      },
      {
        subIssue: "Poor food quality",
        terms: ["food", "mess food", "meal", "lunch", "dinner", "breakfast", "tasteless", "spoiled food", "hygiene in food"],
      },
      {
        subIssue: "Unclean rooms",
        terms: ["unclean room", "dirty room", "room cleaning", "sweeping", "dusty room"],
      },
      {
        subIssue: "Wi-Fi not working",
        terms: ["hostel wifi", "wifi in hostel", "internet in room", "hostel internet"],
      },
      {
        subIssue: "Washroom maintenance problems",
        terms: ["washroom", "bathroom", "toilet", "flush", "drainage", "sink"],
      },
      {
        subIssue: "Hostel security issues",
        terms: ["security", "warden", "gate", "stranger", "hostel safety"],
      },
      {
        subIssue: "Room allocation problems",
        terms: ["room allocation", "allotment", "change room", "room shift"],
      },
      {
        subIssue: "Harassment or inappropriate behaviour",
        terms: ["inappropriate", "harassment", "misbehaviour in hostel"],
      },
      {
        subIssue: "Maintenance complaints",
        terms: ["maintenance", "repair", "broken bed", "cupboard", "furniture"],
      },
    ],
  },
  {
    category: "Library Issues",
    keywords: [
      { term: "library", weight: 4 },
      { term: "book", weight: 3 },
      { term: "books", weight: 3 },
      { term: "librarian", weight: 4 },
      { term: "fine", weight: 3 },
      { term: "reading room", weight: 5 },
      { term: "library card", weight: 5 },
      { term: "e-library", weight: 4 },
    ],
    subIssueRules: [
      {
        subIssue: "Library card not generated",
        terms: ["library card", "id card for library", "card not issued"],
      },
      {
        subIssue: "Books unavailable",
        terms: ["books unavailable", "book not available", "out of stock", "reference book"],
      },
      {
        subIssue: "Incorrect fine charged",
        terms: ["fine", "overdue fine", "wrong fine", "late fee in library"],
      },
      {
        subIssue: "Library opening hours problems",
        terms: ["opening hours", "timing", "library closed", "closes early"],
      },
      {
        subIssue: "Online library access issues",
        terms: ["online library", "digital library", "e-book", "journal access"],
      },
      {
        subIssue: "Damaged books",
        terms: ["damaged book", "torn pages", "spoiled book"],
      },
      {
        subIssue: "Reading room facilities problems",
        terms: ["reading room", "seating", "ac in library", "study table"],
      },
    ],
  },
  {
    category: "Technical and IT Issues",
    keywords: [
      { term: "wi-fi", weight: 4 },
      { term: "wifi", weight: 4 },
      { term: "internet", weight: 3 },
      { term: "login", weight: 4 },
      { term: "password", weight: 4 },
      { term: "portal", weight: 4 },
      { term: "computer lab", weight: 5 },
      { term: "system", weight: 2 },
      { term: "software", weight: 4 },
      { term: "website", weight: 3 },
      { term: "payment gateway", weight: 4 },
      { term: "email", weight: 3 },
      { term: "server", weight: 4 },
      { term: "bug", weight: 3 },
    ],
    subIssueRules: [
      {
        subIssue: "College Wi-Fi not working",
        terms: ["wi-fi", "wifi", "internet not working", "campus wifi"],
      },
      {
        subIssue: "Student portal login problems",
        terms: ["login", "cannot log in", "sign in", "portal login", "erp login"],
      },
      {
        subIssue: "Password reset problems",
        terms: ["password", "reset password", "forgot password", "otp not received"],
      },
      {
        subIssue: "Online assignment submission errors",
        terms: ["upload error", "submission error", "assignment portal", "file not uploading"],
      },
      {
        subIssue: "Computer laboratory systems not working",
        terms: ["computer lab", "lab pc", "desktop not working", "lab system", "monitor"],
      },
      {
        subIssue: "Software installation problems",
        terms: ["software", "install", "compiler", "ide", "license"],
      },
      {
        subIssue: "College website not opening",
        terms: ["website not opening", "site down", "404", "college website", "webpage"],
      },
      {
        subIssue: "Online fee payment gateway errors",
        terms: ["payment gateway", "transaction failed", "gateway error", "fee portal error"],
      },
      {
        subIssue: "Student email account problems",
        terms: ["email", "mail id", "college mail", "inbox", "email account"],
      },
      {
        subIssue: "Attendance portal errors",
        terms: ["attendance portal", "attendance system", "attendance site"],
      },
    ],
  },
  {
    category: "Transportation Issues",
    keywords: [
      { term: "bus", weight: 4 },
      { term: "route", weight: 4 },
      { term: "bus pass", weight: 5 },
      { term: "driver", weight: 4 },
      { term: "transport", weight: 4 },
      { term: "transportation", weight: 4 },
      { term: "shuttle", weight: 3 },
    ],
    subIssueRules: [
      {
        subIssue: "Bus arriving late",
        terms: ["bus late", "arriving late", "late bus", "delayed bus", "bus delay"],
      },
      {
        subIssue: "Bus route problems",
        terms: ["route", "stop", "bus stop", "changed route", "long route"],
      },
      {
        subIssue: "Bus pass not generated",
        terms: ["bus pass", "pass not generated", "transport pass", "travel pass"],
      },
      {
        subIssue: "Transportation fee issues",
        terms: ["transportation fee", "transport fee", "bus fee"],
      },
      {
        subIssue: "Driver behaviour complaints",
        terms: ["driver", "rash driving", "driver behaviour", "conductor"],
      },
      {
        subIssue: "Bus maintenance problems",
        terms: ["bus breakdown", "ac not working in bus", "bus maintenance", "window broken in bus"],
      },
    ],
  },
  {
    category: "Student Welfare and Personal Issues",
    keywords: [
      { term: "ragging", weight: 6 },
      { term: "bullying", weight: 6 },
      { term: "harassment", weight: 5 },
      { term: "stress", weight: 4 },
      { term: "anxiety", weight: 4 },
      { term: "depression", weight: 4 },
      { term: "mental", weight: 4 },
      { term: "counselling", weight: 5 },
      { term: "counseling", weight: 5 },
      { term: "safety", weight: 4 },
      { term: "disability", weight: 5 },
      { term: "accessibility", weight: 5 },
      { term: "discrimination", weight: 4 },
    ],
    subIssueRules: [
      {
        subIssue: "Ragging complaints",
        terms: ["ragging", "senior ragging"],
      },
      {
        subIssue: "Bullying complaints",
        terms: ["bullying", "bully", "teasing"],
      },
      {
        subIssue: "Harassment complaints",
        terms: ["harassment", "harass", "stalking"],
      },
      {
        subIssue: "Mental stress and academic pressure",
        terms: ["stress", "pressure", "anxiety", "overwhelmed", "mental health", "burnout"],
      },
      {
        subIssue: "Discrimination complaints",
        terms: ["discrimination", "caste", "gender bias", "unfair discrimination"],
      },
      {
        subIssue: "Safety concerns",
        terms: ["safety", "unsafe", "security concern", "emergency"],
      },
      {
        subIssue: "Counselling assistance requests",
        terms: ["counselling", "counseling", "counsellor", "counselor", "therapy"],
      },
      {
        subIssue: "Accessibility and disability support",
        terms: ["disability", "wheelchair", "ramp", "accessibility", "differently abled"],
      },
    ],
  },
];

function normalizeText(text = "") {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Predicts the best complaint category and sub-issue (complaint box)
 * from the student's subject and description text.
 */
export function predictComplaintRoute(subject = "", description = "") {
  const combined = normalizeText(`${subject} ${subject} ${description}`);

  if (!combined) {
    return null;
  }

  let bestCategory = null;
  let highestScore = 0;
  let matchedTerms = [];

  for (const profile of CATEGORY_PROFILES) {
    let score = 0;
    const hits = [];

    for (const kw of profile.keywords) {
      if (combined.includes(kw.term)) {
        score += kw.weight;
        hits.push(kw.term);
      }
    }

    for (const rule of profile.subIssueRules) {
      for (const phrase of rule.terms) {
        if (combined.includes(phrase)) {
          score += 3;
          hits.push(phrase);
        }
      }
    }

    if (score > highestScore) {
      highestScore = score;
      bestCategory = profile;
      matchedTerms = [...new Set(hits)];
    }
  }

  if (!bestCategory || highestScore === 0) {
    return null;
  }

  // Pick the most specific sub-issue within the winning category
  let bestSubIssue = bestCategory.subIssueRules[0]?.subIssue || "";
  let bestSubScore = -1;

  for (const rule of bestCategory.subIssueRules) {
    let subScore = 0;
    for (const phrase of rule.terms) {
      if (combined.includes(phrase)) {
        subScore += phrase.split(" ").length * 2;
      }
    }
    if (subScore > bestSubScore) {
      bestSubScore = subScore;
      bestSubIssue = rule.subIssue;
    }
  }

  const confidence = Math.min(98, Math.max(55, 50 + highestScore * 7));

  return {
    category: bestCategory.category,
    subIssue: bestSubIssue,
    confidence,
    matchedTerms: matchedTerms.slice(0, 4),
  };
}
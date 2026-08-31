/* ── EduLanka ICT · seed database (G.C.E. A/L & O/L ICT, English medium) ── */

export type Level = "A/L" | "O/L";
export type ResKind = "notes" | "tute" | "practical" | "model" | "past";
export type LessonKind = "theory" | "practical" | "papers";
export type FeeStatus = "paid" | "partial" | "outstanding";

export interface Venue {
  id: string;
  name: string;
  type: "institute" | "home" | "online";
  area: string;
  platform?: "Zoom" | "MS Teams";
  link?: string;
}

export interface Batch {
  id: string;
  name: string;
  tag: string;
  level: Level;
  grades: string;
  feeLKR: number;
  venueIds: string[];
}

export interface Lesson {
  id: string;
  batchId: string;
  module: string;
  title: string;
  kind: LessonKind;
  status: "done" | "active" | "next";
  weeks: string;
  points: string[];
  homework?: string;
}

export interface Resource {
  id: string;
  lessonId: string;
  name: string;
  kind: ResKind;
  file: string;
  size: string;
  updated: string;
  source?: string;
  isPublic: boolean;
  thumb?: string; // dataURL for whiteboard snapshots
}

export interface Student {
  id: string;
  name: string;
  school: string;
  grade: number;
  medium: "English";
  batchIds: string[];
  parentName: string;
  parentPhone: string;
  joined: string;
  hue: number;
}

export interface LedgerEntry {
  status: FeeStatus;
  paid: number;
  method?: "Cash" | "Bank transfer" | "Online pay";
  date?: string;
  slip?: boolean;
}

export interface ScheduleSlot {
  id: string;
  day: number; // Mon=0 … Sun=6
  start: string;
  end: string;
  batchId: string;
  venueId: string;
}

export interface Coworker {
  id: string;
  name: string;
  role: string;
  scope: string;
  hue: number;
  lastActive: string;
  perms: { attendance: boolean; slips: boolean; uploads: boolean; fees: boolean };
}

export interface ActivityItem {
  id: string;
  icon: "upload" | "fee" | "board" | "share" | "student" | "sync";
  text: string;
  at: string;
}

/* ── Venues ─────────────────────────────────────────────── */
export const VENUES: Venue[] = [
  { id: "rotary", name: "Rotary ICT Campus", type: "institute", area: "Colombo 07" },
  { id: "syzygy", name: "Syzygy Academy", type: "institute", area: "Nugegoda" },
  { id: "sakya", name: "Sakya Institute", type: "institute", area: "Kandy" },
  { id: "home", name: "Private Home Class", type: "home", area: "Rajagiriya" },
  { id: "zoom", name: "Zoom Live Class", type: "online", area: "Online · LK", platform: "Zoom", link: "https://zoom.us/j/82619457730?pwd=edulanka2026" },
  { id: "teams", name: "Teams Live Class", type: "online", area: "Online · LK", platform: "MS Teams", link: "https://teams.microsoft.com/l/meetup-join/edulanka-ict" },
];

/* ── Batches ────────────────────────────────────────────── */
export const BATCHES: Batch[] = [
  { id: "al26", name: "2026 A/L Theory · Batch Alpha", tag: "AL26", level: "A/L", grades: "Grade 13", feeLKR: 3500, venueIds: ["rotary", "zoom"] },
  { id: "al26sr", name: "2026 A/L Speed Revision", tag: "SR26", level: "A/L", grades: "Grades 12–13", feeLKR: 3000, venueIds: ["syzygy", "teams"] },
  { id: "al27", name: "2027 A/L Foundation", tag: "AL27", level: "A/L", grades: "Grade 12", feeLKR: 3000, venueIds: ["sakya", "zoom"] },
  { id: "ol26", name: "2026 O/L Theory", tag: "OL26", level: "O/L", grades: "Grade 11", feeLKR: 2500, venueIds: ["rotary", "zoom"] },
  { id: "ol27", name: "2027 O/L Foundation", tag: "OL27", level: "O/L", grades: "Grades 9–10", feeLKR: 2200, venueIds: ["home", "teams"] },
];

/* ── Lesson matrix ──────────────────────────────────────── */
export const LESSONS: Lesson[] = [
  // 2026 A/L Theory
  { id: "l-lg", batchId: "al26", module: "Unit 3 · Digital Logic", title: "Logic Gates & Boolean Algebra", kind: "theory", status: "active", weeks: "Weeks 5–6", points: ["Truth tables for AND, OR, NOT, NAND, NOR, XOR", "Boolean algebra laws & simplification", "De Morgan's theorems with gate-level proofs", "Karnaugh maps (2, 3 and 4 variable)", "Combinational circuits — half adder / full adder"], homework: "Tute 07 · Q5–Q12 — submit via shared space before Thursday 9 p.m." },
  { id: "l-ns", batchId: "al26", module: "Unit 2 · Data Representation", title: "Number Systems & Codes", kind: "theory", status: "done", weeks: "Weeks 3–4", points: ["Binary, octal, hexadecimal conversions", "Two's complement arithmetic", "BCD, ASCII and Unicode", "Parity & error detection"] },
  { id: "l-py", batchId: "al26", module: "Unit 9 · Programming", title: "Python — Iteration & Data Structures", kind: "practical", status: "active", weeks: "Weeks 5–7", points: ["for / while patterns & nested loops", "Lists, tuples and string slicing", "Trace tables for past-paper output questions", "IDLE workflow & submission format"], homework: "Practical Sheet 03 — commit outputs as PDF to the shared space." },
  { id: "l-db", batchId: "al26", module: "Unit 7 · Databases", title: "DBMS & SQL Fundamentals", kind: "theory", status: "next", weeks: "Weeks 8–10", points: ["Entity-relationship modelling", "Normalisation to 3NF", "SELECT … WHERE / JOIN / GROUP BY", "Integrity constraints & primary keys"] },
  { id: "l-nw", batchId: "al26", module: "Unit 5 · Networking", title: "Computer Networks & Data Communication", kind: "theory", status: "next", weeks: "Weeks 11–12", points: ["OSI vs TCP/IP layering", "Topologies, MAC vs IP addressing", "Switching, routing & protocols", "Network security fundamentals"] },
  { id: "l-pp", batchId: "al26", module: "Exam Bank", title: "A/L Past Paper Analysis 2019–2024", kind: "papers", status: "active", weeks: "Ongoing", points: ["MCQ timing strategy — 50 questions in 60 minutes", "Structured essay marking-scheme dissection", "Repeated concept heat-map 2015–2024"] },

  // Speed Revision
  { id: "sr-mcq", batchId: "al26sr", module: "Rapid Clinics", title: "MCQ Clinic — Logic Gates & Number Systems", kind: "papers", status: "active", weeks: "Sundays", points: ["100-question timed sprint", "Elimination techniques for distractor options", "Common examiner traps 2018–2024"] },
  { id: "sr-ess", batchId: "al26sr", module: "Rapid Clinics", title: "Structured Essay Drills — DBMS & SQL", kind: "papers", status: "active", weeks: "Sundays", points: ["Marking-scheme keyword mapping", "ER diagram speed-drawing", "SQL output tracing under time pressure"] },
  { id: "sr-tr", batchId: "al26sr", module: "Rapid Clinics", title: "Python Output-Tracing Marathon", kind: "practical", status: "next", weeks: "Sundays", points: ["Nested-loop trace tables", "String method chains", "List mutation pitfalls"] },

  // 2027 A/L Foundation
  { id: "f-fund", batchId: "al27", module: "Unit 1 · Fundamentals", title: "ICT Fundamentals & Hardware", kind: "theory", status: "active", weeks: "Weeks 1–3", points: ["Data vs information, ICT in society", "Von Neumann architecture", "Input / output / storage devices", "Units of data & capacity calculations"] },
  { id: "f-py", batchId: "al27", module: "Unit 9 · Programming", title: "Introduction to Python", kind: "practical", status: "active", weeks: "Weeks 2–4", points: ["Variables, types and operators", "Conditional branching", "First programs in IDLE"] },
  { id: "f-web", batchId: "al27", module: "Unit 8 · Web Development", title: "HTML & CSS Basics", kind: "practical", status: "next", weeks: "Weeks 5–6", points: ["Document structure & semantic tags", "Selectors, box model, colour", "Building a first personal page"] },

  // 2026 O/L Theory
  { id: "o-os", batchId: "ol26", module: "Unit 4 · System Software", title: "Operating Systems", kind: "theory", status: "active", weeks: "Weeks 4–5", points: ["Functions of an OS — UI, memory, file, process", "CLI vs GUI with examples", "Utility software & device drivers", "Mobile OS overview"] },
  { id: "o-ss", batchId: "ol26", module: "Unit 7 · Productivity", title: "Spreadsheets — Formulas & Functions", kind: "practical", status: "active", weeks: "Weeks 5–6", points: ["Cell referencing — relative vs absolute", "SUM, AVERAGE, IF, COUNTIF", "Charting a class mark sheet"] },
  { id: "o-net", batchId: "ol26", module: "Unit 9 · Internet", title: "Internet, Email & Cyber Safety", kind: "theory", status: "next", weeks: "Weeks 7–8", points: ["WWW, browsers, search techniques", "Email etiquette & attachments", "Password hygiene & phishing awareness"] },
  { id: "o-pp", batchId: "ol26", module: "Exam Bank", title: "O/L Past Papers 2015–2024", kind: "papers", status: "active", weeks: "Ongoing", points: ["Paper structure & mark allocation", "MCQ practice sets by unit", "Structured question walkthroughs"] },

  // 2027 O/L Foundation
  { id: "b-hw", batchId: "ol27", module: "Unit 2 · Hardware", title: "Hardware & Software Basics", kind: "theory", status: "active", weeks: "Weeks 1–2", points: ["Computer system block diagram", "Common devices at home & school", "System vs application software"] },
  { id: "b-py", batchId: "ol27", module: "Unit 11 · Programming", title: "Scratch → Python Bridge", kind: "practical", status: "next", weeks: "Weeks 3–4", points: ["Blocks to code — the same ideas", "Sequencing & events", "Your first Python turtle drawing"] },
];

/* ── Resource builder ───────────────────────────────────── */
let rid = 0;
function R(lessonId: string, kind: ResKind, name: string, file: string, size: string, updated: string, source?: string): Resource {
  rid += 1;
  return { id: `r${rid}`, lessonId, kind, name, file, size, updated, source, isPublic: kind !== "model" };
}

export const RESOURCES: Resource[] = [
  // Logic Gates
  R("l-lg", "notes", "Logic Gates — Master Notes (EN)", "PDF", "2.4 MB", "2026-01-18"),
  R("l-lg", "tute", "Tute 07 · K-Maps & Simplification", "PDF", "860 KB", "2026-01-21"),
  R("l-lg", "practical", "Gate Simulation Lab — Logisim file", "ZIP", "1.1 MB", "2026-01-19"),
  R("l-lg", "model", "Western Province Model Paper 2026 — Unit 3", "PDF", "1.6 MB", "2026-01-22", "Provincial Paper"),
  R("l-lg", "past", "2023 G.C.E. A/L ICT — Paper I (MCQ)", "PDF", "3.2 MB", "2026-01-10", "G.C.E. A/L 2023"),
  R("l-lg", "past", "2022 G.C.E. A/L ICT — Paper II + Marking Scheme", "PDF", "5.8 MB", "2026-01-10", "G.C.E. A/L 2022"),
  // Number systems
  R("l-ns", "notes", "Number Systems — Conversion Worked Examples", "PDF", "1.9 MB", "2026-01-05"),
  R("l-ns", "tute", "Tute 03 · Two's Complement Drill", "PDF", "540 KB", "2026-01-06"),
  R("l-ns", "past", "2021 G.C.E. A/L ICT — Paper I", "PDF", "3.0 MB", "2025-12-18", "G.C.E. A/L 2021"),
  // Python A/L
  R("l-py", "notes", "Python Iteration — Annotated Slide Pack", "PDF", "4.1 MB", "2026-01-20"),
  R("l-py", "practical", "Practical Sheet 03 · Nested Loops (IDLE)", "PY", "12 KB", "2026-01-20"),
  R("l-py", "practical", "Starter Code Pack — Unit 9", "ZIP", "780 KB", "2026-01-15"),
  R("l-py", "tute", "Tute 09 · Output Tracing Set B", "PDF", "620 KB", "2026-01-23"),
  R("l-py", "past", "2024 G.C.E. A/L ICT — Paper II (Programming Qs)", "PDF", "2.7 MB", "2026-01-08", "G.C.E. A/L 2024"),
  // DBMS
  R("l-db", "notes", "DBMS Concepts — ER Modelling Notes", "PDF", "2.2 MB", "2026-01-12"),
  R("l-db", "practical", "SQL Lab Sheet 01 · SELECT Queries", "SQL", "9 KB", "2026-01-12"),
  R("l-db", "model", "NIE Model Paper 2025 — DBMS Section", "PDF", "1.4 MB", "2025-11-30", "NIE Model 2025"),
  // Networks
  R("l-nw", "notes", "Networking Fundamentals — Illustrated Notes", "PDF", "3.6 MB", "2026-01-02"),
  R("l-nw", "practical", "Packet Tracer Topology Pack", "ZIP", "2.9 MB", "2026-01-03"),
  R("l-nw", "past", "Edexcel IGCSE ICT 0417 · Oct/Nov 2023 · Paper 2", "PDF", "2.1 MB", "2025-12-05", "Edexcel 2023"),
  // A/L exam bank
  R("l-pp", "past", "2024 G.C.E. A/L ICT — Full Paper Set (I + II)", "PDF", "6.4 MB", "2026-01-09", "G.C.E. A/L 2024"),
  R("l-pp", "past", "2020 G.C.E. A/L ICT — Paper I + II", "PDF", "5.1 MB", "2025-12-20", "G.C.E. A/L 2020"),
  R("l-pp", "past", "Cambridge A Level ICT 9626 · M/J 2024 · Paper 2", "PDF", "2.8 MB", "2025-12-14", "Cambridge 2024"),
  R("l-pp", "model", "EduLanka Mock Exam 01 · 2026 Series", "PDF", "2.0 MB", "2026-01-24", "EduLanka Mock"),
  // Speed revision
  R("sr-mcq", "past", "100 MCQ Sprint — Set 4 (Logic + Number Systems)", "PDF", "1.2 MB", "2026-01-19"),
  R("sr-mcq", "model", "Timed Mock MCQ 2026 · Series B", "PDF", "980 KB", "2026-01-17", "EduLanka Mock"),
  R("sr-ess", "tute", "Essay Answer Templates — DBMS", "PDF", "760 KB", "2026-01-21"),
  R("sr-ess", "past", "2023 A/L Paper II — Marking Scheme Extracts", "PDF", "1.8 MB", "2026-01-11", "G.C.E. A/L 2023"),
  R("sr-tr", "practical", "Tracing Marathon · 40 Programs", "PDF", "1.3 MB", "2026-01-16"),
  // 2027 foundation
  R("f-fund", "notes", "ICT Fundamentals — Unit 1 Notes (EN)", "PDF", "2.6 MB", "2026-01-14"),
  R("f-fund", "tute", "Tute 01 · Units of Data Worksheet", "PDF", "420 KB", "2026-01-14"),
  R("f-py", "practical", "Python First Steps · Worksheet Pack", "ZIP", "640 KB", "2026-01-18"),
  R("f-web", "practical", "HTML/CSS Starter Kit · Personal Page", "ZIP", "1.5 MB", "2026-01-10"),
  R("f-web", "notes", "HTML Tag Reference Card", "PDF", "380 KB", "2026-01-10"),
  // O/L 2026
  R("o-os", "notes", "Operating Systems — Unit Notes (EN)", "PDF", "2.1 MB", "2026-01-17"),
  R("o-os", "tute", "Tute 05 · OS Functions Worksheet", "PDF", "510 KB", "2026-01-17"),
  R("o-os", "past", "2022 G.C.E. O/L ICT — Paper I (MCQ)", "PDF", "2.4 MB", "2025-12-22", "G.C.E. O/L 2022"),
  R("o-os", "past", "2023 G.C.E. O/L ICT — Full Paper", "PDF", "3.4 MB", "2025-12-22", "G.C.E. O/L 2023"),
  R("o-ss", "practical", "Mark Sheet Challenge · Excel/LibreOffice", "XLSX", "96 KB", "2026-01-15"),
  R("o-ss", "tute", "Tute 06 · IF & COUNTIF Practice", "PDF", "470 KB", "2026-01-15"),
  R("o-net", "notes", "Internet & Email — Safety First Notes", "PDF", "1.7 MB", "2026-01-04"),
  R("o-pp", "past", "2024 G.C.E. O/L ICT — Full Paper + Scheme", "PDF", "4.2 MB", "2026-01-07", "G.C.E. O/L 2024"),
  R("o-pp", "past", "2019 G.C.E. O/L ICT — Paper I", "PDF", "2.0 MB", "2025-12-28", "G.C.E. O/L 2019"),
  R("o-pp", "model", "O/L Model Paper 2026 · Southern Province", "PDF", "1.5 MB", "2026-01-20", "Provincial Paper"),
  // O/L 2027
  R("b-hw", "notes", "Hardware Basics — Picture Book (EN)", "PDF", "3.1 MB", "2026-01-13"),
  R("b-py", "practical", "Turtle Drawing Starter Scripts", "PY", "6 KB", "2026-01-13"),
];

/* ── Students (10 profiles) ─────────────────────────────── */
export const STUDENTS: Student[] = [
  { id: "s1", name: "Sahan Perera", school: "Royal College, Colombo", grade: 11, medium: "English", batchIds: ["ol26"], parentName: "Mr. Nihal Perera", parentPhone: "94771234567", joined: "2025-06-02", hue: 210 },
  { id: "s2", name: "Dilini Wickramasinghe", school: "Visakha Vidyalaya, Colombo", grade: 13, medium: "English", batchIds: ["al26"], parentName: "Mrs. Chamari Wickramasinghe", parentPhone: "94712345678", joined: "2025-05-18", hue: 340 },
  { id: "s3", name: "Kavindu Bandara", school: "Trinity College, Kandy", grade: 12, medium: "English", batchIds: ["al27"], parentName: "Mr. Sunil Bandara", parentPhone: "94763456789", joined: "2025-09-10", hue: 150 },
  { id: "s4", name: "Nethmi Fernando", school: "Methodist College, Colombo", grade: 10, medium: "English", batchIds: ["ol27"], parentName: "Mrs. Renuka Fernando", parentPhone: "94704567890", joined: "2025-08-22", hue: 25 },
  { id: "s5", name: "Ramesh Jayasinghe", school: "St. Joseph's College, Colombo", grade: 13, medium: "English", batchIds: ["al26", "al26sr"], parentName: "Mr. Anton Jayasinghe", parentPhone: "94775678901", joined: "2025-05-18", hue: 265 },
  { id: "s6", name: "Ishara Gunawardena", school: "Devi Balika Vidyalaya, Colombo", grade: 11, medium: "English", batchIds: ["ol26"], parentName: "Mrs. Sandya Gunawardena", parentPhone: "94716789012", joined: "2025-07-01", hue: 190 },
  { id: "s7", name: "Tharindu Silva", school: "Ananda College, Colombo", grade: 12, medium: "English", batchIds: ["al27"], parentName: "Mr. Lalith Silva", parentPhone: "94767890123", joined: "2025-09-12", hue: 95 },
  { id: "s8", name: "Sanduni Rathnayake", school: "Hillwood Girls' College, Kandy", grade: 13, medium: "English", batchIds: ["al26"], parentName: "Mrs. Deepika Rathnayake", parentPhone: "94708901234", joined: "2025-05-20", hue: 300 },
  { id: "s9", name: "Pasindu Alwis", school: "Mahanama College, Colombo", grade: 10, medium: "English", batchIds: ["ol27"], parentName: "Mr. Rohan Alwis", parentPhone: "94779012345", joined: "2025-08-25", hue: 45 },
  { id: "s10", name: "Chamodi Weerasinghe", school: "Musaeus College, Colombo", grade: 11, medium: "English", batchIds: ["ol26"], parentName: "Mrs. Anoma Weerasinghe", parentPhone: "94710123456", joined: "2025-07-05", hue: 175 },
];

/* ── Fee ledger (current month snapshot) ────────────────── */
export const LEDGER: Record<string, LedgerEntry> = {
  s1: { status: "paid", paid: 2500, method: "Bank transfer", date: "2026-01-04", slip: true },
  s2: { status: "partial", paid: 2000, method: "Cash", date: "2026-01-06" },
  s3: { status: "outstanding", paid: 0 },
  s4: { status: "paid", paid: 2200, method: "Online pay", date: "2026-01-03", slip: true },
  s5: { status: "outstanding", paid: 0 },
  s6: { status: "paid", paid: 2500, method: "Bank transfer", date: "2026-01-05", slip: true },
  s7: { status: "partial", paid: 1500, method: "Cash", date: "2026-01-09" },
  s8: { status: "paid", paid: 3500, method: "Bank transfer", date: "2026-01-02", slip: true },
  s9: { status: "outstanding", paid: 0 },
  s10: { status: "paid", paid: 2500, method: "Online pay", date: "2026-01-07", slip: true },
};

/* ── Weekly schedule matrix ─────────────────────────────── */
export const SCHEDULE: ScheduleSlot[] = [
  { id: "t1", day: 1, start: "19:30", end: "21:00", batchId: "ol26", venueId: "zoom" },
  { id: "t2", day: 2, start: "17:30", end: "19:00", batchId: "ol27", venueId: "home" },
  { id: "t3", day: 3, start: "19:00", end: "21:30", batchId: "al26", venueId: "zoom" },
  { id: "t4", day: 4, start: "19:00", end: "20:30", batchId: "al26sr", venueId: "teams" },
  { id: "t5", day: 5, start: "08:00", end: "10:30", batchId: "al26", venueId: "rotary" },
  { id: "t6", day: 5, start: "14:00", end: "16:30", batchId: "al27", venueId: "sakya" },
  { id: "t7", day: 6, start: "08:00", end: "11:00", batchId: "al26sr", venueId: "syzygy" },
  { id: "t8", day: 6, start: "14:00", end: "16:00", batchId: "ol26", venueId: "rotary" },
];

/* ── Co-workers ─────────────────────────────────────────── */
export const COWORKERS: Coworker[] = [
  { id: "c1", name: "Hiruni Perera", role: "Centre Assistant", scope: "Sakya Institute · Kandy", hue: 200, lastActive: "2026-01-24T16:42:00", perms: { attendance: true, slips: true, uploads: false, fees: false } },
  { id: "c2", name: "Dinesh Fernando", role: "Operations & Materials", scope: "All centres · Colombo", hue: 130, lastActive: "2026-01-24T18:05:00", perms: { attendance: true, slips: true, uploads: true, fees: true } },
  { id: "c3", name: "Nadeesha Silva", role: "Online Class Moderator", scope: "Zoom & Teams sessions", hue: 320, lastActive: "2026-01-23T21:10:00", perms: { attendance: true, slips: false, uploads: true, fees: false } },
];

/* ── Activity feed ──────────────────────────────────────── */
export const ACTIVITY: ActivityItem[] = [
  { id: "a1", icon: "upload", text: "Tute 07 · K-Maps & Simplification uploaded to Logic Gates", at: "2026-01-24T18:20:00" },
  { id: "a2", icon: "share", text: "2024 A/L Full Paper Set shared to AL26 WhatsApp group", at: "2026-01-24T15:02:00" },
  { id: "a3", icon: "fee", text: "Sanduni Rathnayake — Rs 3,500 verified (bank slip)", at: "2026-01-24T11:47:00" },
  { id: "a4", icon: "board", text: "Whiteboard snapshot saved to DBMS & SQL Fundamentals", at: "2026-01-23T20:31:00" },
  { id: "a5", icon: "student", text: "Attendance marked — 2026 O/L Theory (Zoom) · 9/9", at: "2026-01-22T21:05:00" },
  { id: "a6", icon: "sync", text: "Offline boards from Sakya centre synced (2 items)", at: "2026-01-22T08:15:00" },
];

/* ── Code playground samples ────────────────────────────── */
export const SAMPLE_PYTHON = `# AND gate truth table — Logic Gates unit
for a in [0, 1]:
    for b in [0, 1]:
        out = 1
        if a == 0 or b == 0:
            out = 0
        print("A =", a, " B =", b, " | AND =", out)

# Monthly collection estimate — Fee Ledger
fee = 3500
students = 42
discount = 500
total = students * (fee - discount)
print("Projected monthly collection: Rs", total)`;

export const SAMPLE_PYTHON_2 = `# Marks analysis — O/L batch
marks = [85, 92, 78, 64, 91, 73]
total = 0
for m in marks:
    total = total + m
avg = total / len(marks)
print("Average mark:", avg)
if avg >= 75:
    print("Batch is on track for A grades")
else:
    print("Extra tute session recommended")`;

export const SAMPLE_SQL = `-- Student registry (demo database)
SELECT name, school, grade FROM students WHERE grade = 13 ORDER BY name;

-- Fee check for the current month
SELECT student, amount_lkr, status FROM fees WHERE status = 'outstanding';

-- How many Grade 11 students?
SELECT COUNT(*) AS grade11_count FROM students WHERE grade = 11;`;

export const SAMPLE_HTML = {
  html: `<div class="card">
  <h1>ICT Practical · Login</h1>
  <p>Unit 8 — HTML &amp; CSS basics</p>
  <input placeholder="Student ID" />
  <input type="password" placeholder="Password" />
  <button>Sign in</button>
</div>`,
  css: `body { display: grid; place-items: center; height: 100vh;
  font-family: system-ui; background: #0a0f16; }
.card { background: #10161f; color: #e5eaf1; padding: 28px 32px;
  border-radius: 14px; border: 1px solid #2d3849; width: 260px; }
h1 { font-size: 18px; margin: 0 0 4px; }
p { color: #7d8ba1; font-size: 13px; margin: 0 0 18px; }
input { display: block; width: 100%; box-sizing: border-box;
  margin: 8px 0; padding: 9px 11px; border-radius: 8px;
  border: 1px solid #2d3849; background: #0a0f16; color: #e5eaf1; }
button { width: 100%; margin-top: 10px; padding: 10px; border: 0;
  border-radius: 8px; background: #b02a45; color: white;
  font-weight: 600; cursor: pointer; }`,
  js: `document.querySelector("button").onclick = () => {
  alert("Signed in — demo only!");
};`,
};

/* ── Demo SQL tables ────────────────────────────────────── */
export const SQL_TABLES: Record<string, { cols: string[]; rows: Array<Record<string, string | number>> }> = {
  students: {
    cols: ["name", "school", "grade", "batch", "fee_status"],
    rows: [
      { name: "Sahan Perera", school: "Royal College", grade: 11, batch: "OL26", fee_status: "paid" },
      { name: "Dilini Wickramasinghe", school: "Visakha Vidyalaya", grade: 13, batch: "AL26", fee_status: "partial" },
      { name: "Kavindu Bandara", school: "Trinity College", grade: 12, batch: "AL27", fee_status: "outstanding" },
      { name: "Ramesh Jayasinghe", school: "St. Joseph's College", grade: 13, batch: "AL26", fee_status: "outstanding" },
      { name: "Sanduni Rathnayake", school: "Hillwood Girls'", grade: 13, batch: "AL26", fee_status: "paid" },
      { name: "Tharindu Silva", school: "Ananda College", grade: 12, batch: "AL27", fee_status: "partial" },
      { name: "Chamodi Weerasinghe", school: "Musaeus College", grade: 11, batch: "OL26", fee_status: "paid" },
    ],
  },
  fees: {
    cols: ["student", "month", "amount_lkr", "status"],
    rows: [
      { student: "Sahan Perera", month: "2026-01", amount_lkr: 2500, status: "paid" },
      { student: "Dilini Wickramasinghe", month: "2026-01", amount_lkr: 3500, status: "partial" },
      { student: "Kavindu Bandara", month: "2026-01", amount_lkr: 3000, status: "outstanding" },
      { student: "Ramesh Jayasinghe", month: "2026-01", amount_lkr: 6500, status: "outstanding" },
      { student: "Sanduni Rathnayake", month: "2026-01", amount_lkr: 3500, status: "paid" },
      { student: "Pasindu Alwis", month: "2026-01", amount_lkr: 2200, status: "outstanding" },
    ],
  },
};

export const TUTOR = {
  name: "Mr. Ruwan Wickramarachchi",
  short: "RW",
  subject: "ICT · English Medium",
  tagline: "G.C.E. O/L & A/L · Edexcel · Cambridge",
};

export const KIND_META: Record<ResKind, { label: string; tone: "blue" | "emerald" | "purple" | "slate" }> = {
  notes: { label: "Notes", tone: "blue" },
  tute: { label: "Tute", tone: "blue" },
  practical: { label: "Practical", tone: "emerald" },
  model: { label: "Model Paper", tone: "purple" },
  past: { label: "Past Paper", tone: "purple" },
};

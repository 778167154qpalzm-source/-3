import express from "express";
import path from "path";
import fs from "fs";

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Parse JSON and form payloads with generous limits for mock files
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Parse cookies helper
function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(";").forEach((cookie) => {
    const [key, ...value] = cookie.split("=");
    if (key) {
      cookies[key.trim()] = value.join("=").trim();
    }
  });
  return cookies;
}

// Initial Database Seeding
const DEFAULT_DATABASE = {
  students: [
    {
      id: "STU001",
      fullName: "Amara Okoye",
      countryCode: "NG",
      countryName: "Nigeria",
      phoneNumber: "+2348012345678",
      department: "Information Technology",
      academicYear: "Year 3",
      loginCode: "STU123",
      status: "Active",
      isRepresentative: false,
      photo: "",
      createdDate: "2026-01-10T08:30:00Z"
    },
    {
      id: "STU002",
      fullName: "Marcus Vance",
      countryCode: "GB",
      countryName: "United Kingdom",
      phoneNumber: "+44123456789",
      department: "Information Technology",
      academicYear: "Year 3",
      loginCode: "REP123",
      status: "Active",
      isRepresentative: true,
      photo: "",
      createdDate: "2026-01-12T09:15:00Z"
    },
    {
      id: "STU003",
      fullName: "Elena Rostova",
      countryCode: "CA",
      countryName: "Canada",
      phoneNumber: "+1987654321",
      department: "Medical Assistant",
      academicYear: "Year 2",
      loginCode: "STU456",
      status: "Active",
      isRepresentative: false,
      photo: "",
      createdDate: "2026-01-15T10:00:00Z"
    },
    {
      id: "STU004",
      fullName: "Ahmed Al-Mansoor",
      countryCode: "AE",
      countryName: "United Arab Emirates",
      phoneNumber: "+971501234567",
      department: "Pharmacy",
      academicYear: "Year 4",
      loginCode: "STU789",
      status: "Active",
      isRepresentative: false,
      photo: "",
      createdDate: "2026-01-18T14:20:00Z"
    },
    {
      id: "STU005",
      fullName: "Yuki Tanaka",
      countryCode: "JP",
      countryName: "Japan",
      phoneNumber: "+819012345678",
      department: "Accounting",
      academicYear: "Year 1",
      loginCode: "STU111",
      status: "Inactive",
      isRepresentative: false,
      photo: "",
      createdDate: "2026-01-20T11:45:00Z"
    }
  ],
  administrators: [
    {
      id: "ADM001",
      fullName: "Dr. Sarah Jenkins",
      countryCode: "US",
      countryName: "United States",
      phoneNumber: "+1234567890",
      loginCode: "ADMIN123",
      role: "Administrator",
      createdDate: "2025-12-01T08:00:00Z"
    }
  ],
  materials: [
    {
      id: "MAT001",
      title: "Advanced Data Structures & Algorithms Syllabus",
      fileType: "PDF",
      fileName: "data_structures_syllabus.pdf",
      fileSize: "1.2 MB",
      department: "Information Technology",
      academicYear: "Year 3",
      uploadedBy: "Dr. Sarah Jenkins",
      uploadedDate: "2026-02-01T10:00:00Z"
    },
    {
      id: "MAT002",
      title: "Introduction to Clinical Anatomy",
      fileType: "PPTX",
      fileName: "clinical_anatomy_intro.pptx",
      fileSize: "4.5 MB",
      department: "Medical Assistant",
      academicYear: "Year 2",
      uploadedBy: "Dr. Sarah Jenkins",
      uploadedDate: "2026-02-05T11:30:00Z"
    },
    {
      id: "MAT003",
      title: "Principles of Financial Accounting",
      fileType: "DOCX",
      fileName: "financial_accounting_principles.docx",
      fileSize: "850 KB",
      department: "Accounting",
      academicYear: "Year 1",
      uploadedBy: "Dr. Sarah Jenkins",
      uploadedDate: "2026-02-10T09:00:00Z"
    }
  ],
  attendance: [
    {
      id: "ATT001",
      date: "2026-07-01",
      department: "Information Technology",
      academicYear: "Year 3",
      records: [
        { studentId: "STU001", status: "Present" },
        { studentId: "STU002", status: "Present" }
      ],
      submittedBy: "Marcus Vance",
      submittedDate: "2026-07-01T09:30:00Z"
    }
  ],
  notifications: [
    {
      id: "NOT001",
      title: "End of Semester Registration Deadline",
      content: "Please ensure all academic registrations for the upcoming semester are submitted before July 15th. Late registrations will incur a penalty fee.",
      createdBy: "Dr. Sarah Jenkins",
      createdDate: "2026-06-25T08:00:00Z",
      department: "All",
      academicYear: "All"
    },
    {
      id: "NOT002",
      title: "Special Workshop: AI in Healthcare",
      content: "An exclusive seminar on Artificial Intelligence applications in Pharmacology and Medical Assisting. Mandatory for Pharmacy and Medical Assistant students.",
      createdBy: "Dr. Sarah Jenkins",
      createdDate: "2026-06-28T10:00:00Z",
      department: "Medical Assistant",
      academicYear: "Year 2"
    }
  ],
  activities: [
    {
      id: "ACT001",
      user: "Dr. Sarah Jenkins",
      role: "Administrator",
      action: "Created student profile for Yuki Tanaka",
      timestamp: "2026-01-20T11:45:00Z"
    },
    {
      id: "ACT002",
      user: "Marcus Vance",
      role: "Class Representative",
      action: "Submitted today's attendance for Information Technology - Year 3",
      timestamp: "2026-07-01T09:30:00Z"
    }
  ],
  settings: {
    universityName: "National Institute",
    activeSemester: "Summer Semester 2026",
    allowSelfUpdate: true,
    systemStatus: "Online"
  }
};

// Database I/O Helpers
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATABASE, null, 2), "utf8");
      return DEFAULT_DATABASE;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database.json:", err);
    return DEFAULT_DATABASE;
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing database.json:", err);
  }
}

// Log generic user activity helper
function logActivity(user: string, role: string, action: string) {
  const db = readDb();
  const newActivity = {
    id: `ACT${String(db.activities.length + 1).padStart(3, "0")}`,
    user,
    role,
    action,
    timestamp: new Date().toISOString()
  };
  db.activities.unshift(newActivity);
  // Keep last 100 activities
  if (db.activities.length > 100) {
    db.activities = db.activities.slice(0, 100);
  }
  writeDb(db);
}

// Authentication Middleware (Session checks)
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies.auth_token || req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({ error: "Unauthorized. Please login." });
  }

  const db = readDb();
  // Find in administrators
  const admin = db.administrators.find((a: any) => a.loginCode === token);
  if (admin) {
    (req as any).user = {
      id: admin.id,
      fullName: admin.fullName,
      role: "Administrator",
      countryCode: admin.countryCode,
      phoneNumber: admin.phoneNumber
    };
    return next();
  }

  // Find in students
  const student = db.students.find((s: any) => s.loginCode === token);
  if (student) {
    if (student.status !== "Active") {
      return res.status(403).json({ error: "Your account is deactivated. Please contact administration." });
    }
    (req as any).user = {
      id: student.id,
      fullName: student.fullName,
      role: student.isRepresentative ? "Class Representative" : "Student",
      countryCode: student.countryCode,
      phoneNumber: student.phoneNumber,
      department: student.department,
      academicYear: student.academicYear,
      isRepresentative: student.isRepresentative
    };
    return next();
  }

  return res.status(401).json({ error: "Session expired or invalid login code." });
}

// Admin only restriction middleware
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as any).user;
  if (!user || user.role !== "Administrator") {
    return res.status(403).json({ error: "Access denied. Administrator privileges required." });
  }
  next();
}

// Rep or Admin restricted middleware
function requireRepOrAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = (req as any).user;
  if (!user || (user.role !== "Class Representative" && user.role !== "Administrator")) {
    return res.status(403).json({ error: "Access denied. Class Representative or Admin privileges required." });
  }
  next();
}

// ==========================================
// API ENDPOINTS
// ==========================================

// Authenticate user
app.post("/api/auth/login", (req, res) => {
  const { loginCode, accountType } = req.body;
  if (!loginCode) {
    return res.status(400).json({ error: "Login code is required." });
  }

  const db = readDb();

  if (accountType === "Administrator") {
    const admin = db.administrators.find((a: any) => a.loginCode === loginCode);
    if (!admin) {
      return res.status(401).json({ error: "Invalid login code for Administrator." });
    }
    res.cookie("auth_token", admin.loginCode, { httpOnly: false, path: "/" });
    logActivity(admin.fullName, "Administrator", "Logged into system");
    return res.json({
      success: true,
      user: {
        id: admin.id,
        fullName: admin.fullName,
        role: "Administrator",
        countryCode: admin.countryCode,
        phoneNumber: admin.phoneNumber
      }
    });
  } else {
    // Student or Rep
    const student = db.students.find((s: any) => s.loginCode === loginCode);
    if (!student) {
      return res.status(401).json({ error: "Invalid student login code." });
    }
    if (student.status !== "Active") {
      return res.status(403).json({ error: "Your account is currently inactive." });
    }

    const role = student.isRepresentative ? "Class Representative" : "Student";
    res.cookie("auth_token", student.loginCode, { httpOnly: false, path: "/" });
    logActivity(student.fullName, role, "Logged into system");
    return res.json({
      success: true,
      user: {
        id: student.id,
        fullName: student.fullName,
        role,
        countryCode: student.countryCode,
        phoneNumber: student.phoneNumber,
        department: student.department,
        academicYear: student.academicYear,
        isRepresentative: student.isRepresentative
      }
    });
  }
});

// Fetch current user session
app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: (req as any).user });
});

// Logout
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("auth_token");
  res.json({ success: true });
});

// STUDENTS ENDPOINTS (CRUD)
app.get("/api/students", requireAuth, (req, res) => {
  const db = readDb();
  const user = (req as any).user;
  if (user.role === "Administrator") {
    res.json({ students: db.students });
  } else {
    // Students only see themselves
    const myself = db.students.find((s: any) => s.id === user.id);
    res.json({ students: myself ? [myself] : [] });
  }
});

app.post("/api/students", requireAuth, requireAdmin, (req, res) => {
  const { fullName, countryCode, countryName, phoneNumber, department, academicYear, status, isRepresentative } = req.body;
  
  if (!fullName || !countryCode || !phoneNumber || !department || !academicYear) {
    return res.status(400).json({ error: "Please fill in all required fields." });
  }

  const db = readDb();
  const codeLength = 6;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomCode = "";
  for (let i = 0; i < codeLength; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const loginCode = `STU-${randomCode}`;

  const newId = `STU${String(db.students.length + 1).padStart(3, "0")}`;

  const newStudent = {
    id: newId,
    fullName,
    countryCode,
    countryName: countryName || "Unknown",
    phoneNumber,
    department,
    academicYear,
    loginCode,
    status: status || "Active",
    isRepresentative: !!isRepresentative,
    photo: "",
    createdDate: new Date().toISOString()
  };

  db.students.push(newStudent);
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Created student: ${fullName} (${newId})`);

  res.status(201).json({ success: true, student: newStudent });
});

app.put("/api/students/:id", requireAuth, (req, res) => {
  const studentId = req.params.id;
  const user = (req as any).user;
  const db = readDb();

  const studentIndex = db.students.findIndex((s: any) => s.id === studentId);
  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const targetStudent = db.students[studentIndex];

  // If student is trying to edit, restrict to limited field updates
  if (user.role !== "Administrator") {
    if (user.id !== studentId) {
      return res.status(403).json({ error: "Permission denied. You can only update your own profile." });
    }
    // Student can only update their phone, photo and maybe country code if allowed
    const dbSettings = db.settings;
    if (!dbSettings.allowSelfUpdate) {
      return res.status(403).json({ error: "Self-updates are currently disabled by Administrator." });
    }
    targetStudent.phoneNumber = req.body.phoneNumber || targetStudent.phoneNumber;
    if (req.body.photo !== undefined) targetStudent.photo = req.body.photo;
    logActivity(user.fullName, user.role, "Updated their own profile information");
  } else {
    // Administrator can edit everything
    targetStudent.fullName = req.body.fullName || targetStudent.fullName;
    targetStudent.countryCode = req.body.countryCode || targetStudent.countryCode;
    targetStudent.countryName = req.body.countryName || targetStudent.countryName;
    targetStudent.phoneNumber = req.body.phoneNumber || targetStudent.phoneNumber;
    targetStudent.department = req.body.department || targetStudent.department;
    targetStudent.academicYear = req.body.academicYear || targetStudent.academicYear;
    targetStudent.status = req.body.status || targetStudent.status;
    
    const wasRep = targetStudent.isRepresentative;
    targetStudent.isRepresentative = req.body.isRepresentative !== undefined ? !!req.body.isRepresentative : targetStudent.isRepresentative;
    
    if (req.body.photo !== undefined) targetStudent.photo = req.body.photo;

    if (wasRep !== targetStudent.isRepresentative) {
      logActivity(user.fullName, "Administrator", `${targetStudent.isRepresentative ? "Assigned" : "Revoked"} Class Representative status for ${targetStudent.fullName}`);
    } else {
      logActivity(user.fullName, "Administrator", `Updated student record for ${targetStudent.fullName}`);
    }
  }

  db.students[studentIndex] = targetStudent;
  writeDb(db);

  res.json({ success: true, student: targetStudent });
});

app.delete("/api/students/:id", requireAuth, requireAdmin, (req, res) => {
  const studentId = req.params.id;
  const db = readDb();

  const studentIndex = db.students.findIndex((s: any) => s.id === studentId);
  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const name = db.students[studentIndex].fullName;
  db.students.splice(studentIndex, 1);
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Deleted student record: ${name} (${studentId})`);

  res.json({ success: true });
});

// Generate / reset login code
app.post("/api/students/:id/reset-code", requireAuth, requireAdmin, (req, res) => {
  const studentId = req.params.id;
  const db = readDb();

  const studentIndex = db.students.findIndex((s: any) => s.id === studentId);
  if (studentIndex === -1) {
    return res.status(404).json({ error: "Student not found." });
  }

  const codeLength = 6;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomCode = "";
  for (let i = 0; i < codeLength; i++) {
    randomCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const newLoginCode = `STU-${randomCode}`;

  db.students[studentIndex].loginCode = newLoginCode;
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Reset login code for student ${db.students[studentIndex].fullName}`);

  res.json({ success: true, loginCode: newLoginCode });
});

// ACADEMIC MATERIALS ENDPOINTS
app.get("/api/materials", requireAuth, (req, res) => {
  const db = readDb();
  const user = (req as any).user;

  if (user.role === "Administrator") {
    res.json({ materials: db.materials });
  } else {
    // Filter materials matched to Student's Department AND Academic Year
    const filtered = db.materials.filter(
      (m: any) => m.department === user.department && m.academicYear === user.academicYear
    );
    res.json({ materials: filtered });
  }
});

app.post("/api/materials", requireAuth, requireAdmin, (req, res) => {
  const { title, fileType, fileName, fileSize, department, academicYear } = req.body;

  if (!title || !fileType || !fileName || !department || !academicYear) {
    return res.status(400).json({ error: "Required fields missing for material upload." });
  }

  const db = readDb();
  const newId = `MAT${String(db.materials.length + 1).padStart(3, "0")}`;

  const newMaterial = {
    id: newId,
    title,
    fileType,
    fileName,
    fileSize: fileSize || "Unknown size",
    department,
    academicYear,
    uploadedBy: (req as any).user.fullName,
    uploadedDate: new Date().toISOString()
  };

  db.materials.push(newMaterial);
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Uploaded material: "${title}" to ${department} - ${academicYear}`);

  res.status(201).json({ success: true, material: newMaterial });
});

app.delete("/api/materials/:id", requireAuth, requireAdmin, (req, res) => {
  const materialId = req.params.id;
  const db = readDb();

  const index = db.materials.findIndex((m: any) => m.id === materialId);
  if (index === -1) {
    return res.status(404).json({ error: "Material not found." });
  }

  const title = db.materials[index].title;
  db.materials.splice(index, 1);
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Deleted material: "${title}"`);

  res.json({ success: true });
});

// ATTENDANCE SYSTEM ENDPOINTS
app.get("/api/attendance", requireAuth, (req, res) => {
  const db = readDb();
  const user = (req as any).user;

  if (user.role === "Administrator") {
    // Admin sees all sheets
    res.json({ attendance: db.attendance });
  } else if (user.role === "Class Representative") {
    // Class Representative sees sheets for their department
    const filtered = db.attendance.filter((att: any) => att.department === user.department && att.academicYear === user.academicYear);
    res.json({ attendance: filtered });
  } else {
    // Students see only their personal attendance logs
    // Build simulated summary for the student: total present, absent, late, and list of daily status
    const studentId = user.id;
    const personalLogs = db.attendance.map((att: any) => {
      const record = att.records.find((r: any) => r.studentId === studentId);
      return record ? { date: att.date, status: record.status } : null;
    }).filter(Boolean);

    res.json({ personalAttendance: personalLogs });
  }
});

// Submit / Edit Today's Attendance Sheet
app.post("/api/attendance", requireAuth, requireRepOrAdmin, (req, res) => {
  const { date, department, academicYear, records } = req.body;

  if (!date || !department || !academicYear || !records || !Array.isArray(records)) {
    return res.status(400).json({ error: "Invalid attendance dataset submitted." });
  }

  const db = readDb();

  // Overwrite if entry exists for this department/year/date
  const existingIndex = db.attendance.findIndex(
    (att: any) => att.date === date && att.department === department && att.academicYear === academicYear
  );

  const updatedEntry = {
    id: existingIndex !== -1 ? db.attendance[existingIndex].id : `ATT${String(db.attendance.length + 1).padStart(3, "0")}`,
    date,
    department,
    academicYear,
    records,
    submittedBy: (req as any).user.fullName,
    submittedDate: new Date().toISOString()
  };

  if (existingIndex !== -1) {
    db.attendance[existingIndex] = updatedEntry;
  } else {
    db.attendance.push(updatedEntry);
  }

  writeDb(db);

  logActivity((req as any).user.fullName, (req as any).user.role, `Submitted attendance sheet for ${department} (${academicYear}) - ${date}`);

  res.json({ success: true, attendance: updatedEntry });
});

// NOTIFICATIONS ENDPOINTS
app.get("/api/notifications", requireAuth, (req, res) => {
  const db = readDb();
  const user = (req as any).user;

  if (user.role === "Administrator") {
    res.json({ notifications: db.notifications });
  } else {
    // Students and Class Representatives see matching or 'All' notifications
    const filtered = db.notifications.filter(
      (n: any) => (n.department === "All" || n.department === user.department) &&
                  (n.academicYear === "All" || n.academicYear === user.academicYear)
    );
    res.json({ notifications: filtered });
  }
});

app.post("/api/notifications", requireAuth, requireAdmin, (req, res) => {
  const { title, content, department, academicYear } = req.body;

  if (!title || !content) {
    return res.status(400).json({ error: "Notification title and content are required." });
  }

  const db = readDb();
  const newId = `NOT${String(db.notifications.length + 1).padStart(3, "0")}`;

  const newNotification = {
    id: newId,
    title,
    content,
    createdBy: (req as any).user.fullName,
    createdDate: new Date().toISOString(),
    department: department || "All",
    academicYear: academicYear || "All"
  };

  db.notifications.unshift(newNotification);
  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", `Created new announcement: "${title}"`);

  res.status(201).json({ success: true, notification: newNotification });
});

// SYSTEM SETTINGS
app.get("/api/settings", requireAuth, (req, res) => {
  const db = readDb();
  res.json({ settings: db.settings });
});

app.post("/api/settings", requireAuth, requireAdmin, (req, res) => {
  const { universityName, activeSemester, allowSelfUpdate, systemStatus } = req.body;

  const db = readDb();
  db.settings = {
    universityName: universityName || db.settings.universityName,
    activeSemester: activeSemester || db.settings.activeSemester,
    allowSelfUpdate: allowSelfUpdate !== undefined ? !!allowSelfUpdate : db.settings.allowSelfUpdate,
    systemStatus: systemStatus || db.settings.systemStatus
  };

  writeDb(db);

  logActivity((req as any).user.fullName, "Administrator", "Updated core system settings");

  res.json({ success: true, settings: db.settings });
});

// SYSTEM ACTIVITIES (Admin Only)
app.get("/api/activities", requireAuth, requireAdmin, (req, res) => {
  const db = readDb();
  res.json({ activities: db.activities });
});

// ==========================================
// STATIC PORTAL SERVING
// ==========================================

// Serve compiled build assets if available or the raw project files
const webPath = path.join(process.cwd(), "UniversitySystemWeb");
app.use(express.static(webPath));

// Redirect root to pages/login.html
app.get("/", (req, res) => {
  res.redirect("/pages/login.html");
});

// Fallback HTML router (serve pages)
app.get("/pages/:page.html", (req, res) => {
  const pageFile = path.join(webPath, "pages", `${req.params.page}.html`);
  if (fs.existsSync(pageFile)) {
    return res.sendFile(pageFile);
  }
  res.status(404).send("Page not found");
});

// Wildcard routing to login.html
app.get("*", (req, res) => {
  res.sendFile(path.join(webPath, "pages", "login.html"));
});

// Launch server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`University System running on port ${PORT}`);
});

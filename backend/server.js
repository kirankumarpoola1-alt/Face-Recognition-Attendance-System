// ─────────────────── IMPORTS ───────────────────
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

// ─────────────────── APP INIT ───────────────────
const app = express();
app.use(express.json());
app.use(cors());

// ─────────────────── MONGODB CONNECTION ───────────────────
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://kirankumarpoola1_db_user:kiran55@cluster0.o5ltzwd.mongodb.net/face_attendance?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch(err => console.error("❌ MongoDB Connection Error:", err));

// ─────────────────── JWT SECRET ───────────────────
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// ═══════════════════════════════════════════════
//  SCHEMAS & MODELS
// ═══════════════════════════════════════════════

// ── Admin ──
const adminSchema = new mongoose.Schema({
  name:     String,
  email:    { type: String, unique: true },
  password: String,
  college:  String
}, { timestamps: true });
const Admin = mongoose.model("Admin", adminSchema);

// ── Student ──  ✅ added
const studentSchema = new mongoose.Schema({
  adminId:       { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
  name:          { type: String, required: true },
  rollNumber:    { type: String, required: true },
  department:    { type: String, default: "" },
  email:         { type: String, default: "" },
  phone:         { type: String, default: "" },
  faceData:      { type: String, default: null },   // base64 or file path
  faceRegistered:{ type: Boolean, default: false },
}, { timestamps: true });
const Student = mongoose.model("Student", studentSchema);

// ── Attendance ──  ✅ added
const attendanceSchema = new mongoose.Schema({
  adminId:     { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  studentName: { type: String, default: "" },
  subject:     { type: String, default: "" },
  department:  { type: String, default: "" },
  rollNumber:  { type: String, default: "" },
  timestamp:   { type: Date, default: Date.now },
  status:      { type: String, default: "present" },
}, { timestamps: true });
const Attendance = mongoose.model("Attendance", attendanceSchema);

// ═══════════════════════════════════════════════
//  AUTH MIDDLEWARE
// ═══════════════════════════════════════════════
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.adminId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// ═══════════════════════════════════════════════
//  AUTH ROUTES
// ═══════════════════════════════════════════════

// ── Signup ──
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password, college } = req.body;
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) return res.status(400).json({ error: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await Admin.create({ name, email, password: hashedPassword, college });
    const token = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email, college: admin.college } });
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── Login ──
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: admin._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, admin: { id: admin._id, name: admin.name, email: admin.email, college: admin.college } });
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── Me ──
app.get("/api/me", authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findById(req.adminId).select("-password");
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json(admin);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ═══════════════════════════════════════════════
//  STUDENT ROUTES
// ═══════════════════════════════════════════════

// ── GET all students ──
app.get("/api/students", authMiddleware, async (req, res) => {
  try {
    const students = await Student.find({ adminId: req.adminId }).sort({ createdAt: -1 });
    res.json(students);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── POST create student ──
app.post("/api/students", authMiddleware, async (req, res) => {
  try {
    const { name, rollNumber, department, email, phone } = req.body;
    const student = await Student.create({ adminId: req.adminId, name, rollNumber, department, email, phone });
    res.json(student);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── PUT update student ──
app.put("/api/students/:id", authMiddleware, async (req, res) => {
  try {
    const student = await Student.findOneAndUpdate(
      { _id: req.params.id, adminId: req.adminId },
      req.body,
      { new: true }
    );
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(student);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── DELETE student ──
app.delete("/api/students/:id", authMiddleware, async (req, res) => {
  try {
    await Student.findOneAndDelete({ _id: req.params.id, adminId: req.adminId });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ═══════════════════════════════════════════════
//  ATTENDANCE ROUTES  ✅ added
// ═══════════════════════════════════════════════

// ── GET /api/attendance/stats  (Dashboard stat cards) ──
app.get("/api/attendance/stats", authMiddleware, async (req, res) => {
  try {
    const [students, allAttendance] = await Promise.all([
      Student.find({ adminId: req.adminId }),
      Attendance.find({ adminId: req.adminId }),
    ]);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayCount = allAttendance.filter(a => new Date(a.timestamp) >= todayStart).length;

    res.json({
      total_students:    students.length,
      registered_faces:  students.filter(s => s.faceRegistered).length,
      today_attendance:  todayCount,
      total_records:     allAttendance.length,
    });
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── GET /api/attendance  (Dashboard recent attendance) ──
app.get("/api/attendance", authMiddleware, async (req, res) => {
  try {
    const records = await Attendance.find({ adminId: req.adminId })
      .sort({ timestamp: -1 })
      .limit(50);

    const formatted = records.map(r => ({
      id:           r._id,
      student_name: r.studentName || "Unknown",
      subject:      r.subject || "—",
      student_id:   r.rollNumber || "",
      time_in:      new Date(r.timestamp).toLocaleTimeString("en-US", { hour12: false }),
      date:         new Date(r.timestamp).toLocaleDateString(),
    }));

    res.json(formatted);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── POST /api/attendance  (log a new record) ──
app.post("/api/attendance", authMiddleware, async (req, res) => {
  try {
    const { studentId, subject } = req.body;
    const student = await Student.findOne({ _id: studentId, adminId: req.adminId });
    if (!student) return res.status(404).json({ error: "Student not found" });

    const record = await Attendance.create({
      adminId:     req.adminId,
      studentId:   student._id,
      studentName: student.name,
      subject:     subject || "",
      department:  student.department || "",
      rollNumber:  student.rollNumber || "",
      timestamp:   new Date(),
    });

    res.json(record);
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ── DELETE attendance record ──
app.delete("/api/attendance/:id", authMiddleware, async (req, res) => {
  try {
    await Attendance.findOneAndDelete({ _id: req.params.id, adminId: req.adminId });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Server Error" });
  }
});

// ═══════════════════════════════════════════════
//  SERVER START
// ═══════════════════════════════════════════════
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
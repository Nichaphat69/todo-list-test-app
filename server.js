// ============================================================
//  TODO LIST - HARDCORE EXPRESS SERVER
//  server.js
//  Run: node server.js  |  Deploy: any Node.js host
// ============================================================

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 3000;

// ──────────────────────────────────────────────
//  MIDDLEWARE
// ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ──────────────────────────────────────────────
//  IN-MEMORY DATABASE (replace with real DB for production)
//  Structure:
//    todos[]      – task records
//    categories[] – user-defined categories with colors
//    settings{}   – app-wide settings (language, theme)
// ──────────────────────────────────────────────
let db = {
  todos: [
    {
      id: uuidv4(),
      title: "เตรียมสไลด์ Presentation Q2",
      description: "สรุปผลประกอบการไตรมาส 2 พร้อมกราฟ",
      categoryId: "work",
      priority: "high",
      status: "in-progress",
      tags: ["ด่วน", "งานสำคัญ"],
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    },
    {
      id: uuidv4(),
      title: "ออกกำลังกาย 30 นาที",
      description: "วิ่งหรือปั่นจักรยานทุกวัน",
      categoryId: "health",
      priority: "medium",
      status: "pending",
      tags: ["สุขภาพ", "ประจำวัน"],
      deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    },
    {
      id: uuidv4(),
      title: "ชำระค่าไฟฟ้าเดือนนี้",
      description: "ครบกำหนดวันที่ 15 ของเดือน",
      categoryId: "finance",
      priority: "high",
      status: "pending",
      tags: ["จ่ายเงิน"],
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    },
    {
      id: uuidv4(),
      title: "อ่านหนังสือ Atomic Habits",
      description: "อ่านอย่างน้อย 20 หน้าต่อวัน",
      categoryId: "study",
      priority: "low",
      status: "completed",
      tags: ["พัฒนาตัวเอง"],
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    },
    {
      id: uuidv4(),
      title: "จองโรงแรมเชียงใหม่",
      description: "ทริปสงกรานต์ 3 คืน",
      categoryId: "travel",
      priority: "medium",
      status: "pending",
      tags: ["ท่องเที่ยว", "ครอบครัว"],
      deadline: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // overdue
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: null,
    },
  ],

  categories: [
    { id: "personal",  name: "งานส่วนตัว",   nameEn: "Personal",   color: "#8B5CF6", icon: "👤" },
    { id: "work",      name: "งาน/อาชีพ",    nameEn: "Work",       color: "#3B82F6", icon: "💼" },
    { id: "health",    name: "สุขภาพ",        nameEn: "Health",     color: "#10B981", icon: "🏃" },
    { id: "finance",   name: "การเงิน",       nameEn: "Finance",    color: "#F59E0B", icon: "💰" },
    { id: "study",     name: "การเรียน",      nameEn: "Study",      color: "#6366F1", icon: "📚" },
    { id: "family",    name: "ครอบครัว",      nameEn: "Family",     color: "#EC4899", icon: "🏠" },
    { id: "travel",    name: "ท่องเที่ยว",    nameEn: "Travel",     color: "#14B8A6", icon: "✈️" },
    { id: "project",   name: "โปรเจกต์",      nameEn: "Project",    color: "#F97316", icon: "🚀" },
    { id: "shopping",  name: "ช้อปปิ้ง",      nameEn: "Shopping",   color: "#EF4444", icon: "🛒" },
    { id: "other",     name: "อื่นๆ",         nameEn: "Other",      color: "#6B7280", icon: "📌" },
  ],

  settings: {
    language: "th",
    theme: "dark",
    notificationDays: 3,
  },
};

// ──────────────────────────────────────────────
//  HELPER FUNCTIONS
// ──────────────────────────────────────────────
const now = () => new Date().toISOString();

function getDeadlineStatus(deadline) {
  if (!deadline) return null;
  const diff = (new Date(deadline) - Date.now()) / (1000 * 60 * 60 * 24);
  if (diff < 0)  return "overdue";
  if (diff < 1)  return "today";
  if (diff <= 3) return "soon";
  if (diff <= 7) return "upcoming";
  return "ok";
}

// ──────────────────────────────────────────────
//  API: TODOS (CRUD)
// ──────────────────────────────────────────────

// GET /api/todos  — list with optional filter/search
app.get("/api/todos", (req, res) => {
  const { status, categoryId, priority, tag, search, sort } = req.query;
  let list = [...db.todos];

  if (status)     list = list.filter(t => t.status === status);
  if (categoryId) list = list.filter(t => t.categoryId === categoryId);
  if (priority)   list = list.filter(t => t.priority === priority);
  if (tag)        list = list.filter(t => t.tags.includes(tag));
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      t => t.title.toLowerCase().includes(q) ||
           (t.description || "").toLowerCase().includes(q) ||
           t.tags.some(tag => tag.toLowerCase().includes(q))
    );
  }

  // Sort
  const sortMap = {
    deadline: (a, b) => new Date(a.deadline || 0) - new Date(b.deadline || 0),
    priority: (a, b) => ["high","medium","low"].indexOf(a.priority) - ["high","medium","low"].indexOf(b.priority),
    created:  (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    alpha:    (a, b) => a.title.localeCompare(b.title),
  };
  if (sort && sortMap[sort]) list.sort(sortMap[sort]);

  // Attach deadline status
  list = list.map(t => ({ ...t, deadlineStatus: getDeadlineStatus(t.deadline) }));

  res.json({ success: true, data: list, total: list.length });
});

// GET /api/todos/:id
app.get("/api/todos/:id", (req, res) => {
  const todo = db.todos.find(t => t.id === req.params.id);
  if (!todo) return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, data: { ...todo, deadlineStatus: getDeadlineStatus(todo.deadline) } });
});

// POST /api/todos
app.post("/api/todos", (req, res) => {
  const { title, description, categoryId, priority, deadline, tags } = req.body;
  if (!title || !title.trim())
    return res.status(400).json({ success: false, message: "Title is required" });

  const todo = {
    id: uuidv4(),
    title: title.trim(),
    description: (description || "").trim(),
    categoryId: categoryId || "other",
    priority: ["high","medium","low"].includes(priority) ? priority : "medium",
    status: "pending",
    tags: Array.isArray(tags) ? tags : [],
    deadline: deadline || null,
    createdAt: now(),
    updatedAt: now(),
    completedAt: null,
  };
  db.todos.unshift(todo);
  res.status(201).json({ success: true, data: { ...todo, deadlineStatus: getDeadlineStatus(todo.deadline) } });
});

// PUT /api/todos/:id
app.put("/api/todos/:id", (req, res) => {
  const idx = db.todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Not found" });

  const allowed = ["title","description","categoryId","priority","status","tags","deadline"];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

  if (updates.status === "completed" && db.todos[idx].status !== "completed")
    updates.completedAt = now();
  if (updates.status && updates.status !== "completed")
    updates.completedAt = null;

  db.todos[idx] = { ...db.todos[idx], ...updates, updatedAt: now() };
  res.json({ success: true, data: { ...db.todos[idx], deadlineStatus: getDeadlineStatus(db.todos[idx].deadline) } });
});

// DELETE /api/todos/:id
app.delete("/api/todos/:id", (req, res) => {
  const idx = db.todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Not found" });
  db.todos.splice(idx, 1);
  res.json({ success: true, message: "Deleted" });
});

// PATCH /api/todos/:id/status  — quick status toggle
app.patch("/api/todos/:id/status", (req, res) => {
  const todo = db.todos.find(t => t.id === req.params.id);
  if (!todo) return res.status(404).json({ success: false, message: "Not found" });
  const cycle = { pending: "in-progress", "in-progress": "completed", completed: "pending" };
  todo.status = cycle[todo.status] || "pending";
  todo.completedAt = todo.status === "completed" ? now() : null;
  todo.updatedAt = now();
  res.json({ success: true, data: { ...todo, deadlineStatus: getDeadlineStatus(todo.deadline) } });
});

// ──────────────────────────────────────────────
//  API: DASHBOARD STATS
// ──────────────────────────────────────────────
app.get("/api/dashboard", (req, res) => {
  const total     = db.todos.length;
  const completed = db.todos.filter(t => t.status === "completed").length;
  const pending   = db.todos.filter(t => t.status === "pending").length;
  const inProgress = db.todos.filter(t => t.status === "in-progress").length;
  const overdue   = db.todos.filter(t => getDeadlineStatus(t.deadline) === "overdue" && t.status !== "completed").length;
  const dueToday  = db.todos.filter(t => getDeadlineStatus(t.deadline) === "today"   && t.status !== "completed").length;
  const dueSoon   = db.todos.filter(t => ["today","soon"].includes(getDeadlineStatus(t.deadline)) && t.status !== "completed").length;

  // By category
  const byCategory = db.categories.map(cat => ({
    ...cat,
    count: db.todos.filter(t => t.categoryId === cat.id).length,
    completed: db.todos.filter(t => t.categoryId === cat.id && t.status === "completed").length,
  })).filter(c => c.count > 0);

  // By priority
  const byPriority = ["high","medium","low"].map(p => ({
    priority: p,
    count: db.todos.filter(t => t.priority === p).length,
    completed: db.todos.filter(t => t.priority === p && t.status === "completed").length,
  }));

  // Recent activity (last 5 completed)
  const recentCompleted = db.todos
    .filter(t => t.completedAt)
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
    .slice(0, 5);

  // Upcoming deadlines
  const upcoming = db.todos
    .filter(t => t.deadline && t.status !== "completed")
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
    .slice(0, 5)
    .map(t => ({ ...t, deadlineStatus: getDeadlineStatus(t.deadline) }));

  res.json({
    success: true,
    data: {
      summary: { total, completed, pending, inProgress, overdue, dueToday, dueSoon,
                 completionRate: total ? Math.round((completed / total) * 100) : 0 },
      byCategory,
      byPriority,
      recentCompleted,
      upcoming,
    },
  });
});

// ──────────────────────────────────────────────
//  API: CATEGORIES (CRUD)
// ──────────────────────────────────────────────
app.get("/api/categories", (req, res) => {
  res.json({ success: true, data: db.categories });
});

app.post("/api/categories", (req, res) => {
  const { name, nameEn, color, icon } = req.body;
  if (!name) return res.status(400).json({ success: false, message: "Name required" });
  const cat = { id: uuidv4(), name, nameEn: nameEn || name, color: color || "#6B7280", icon: icon || "📌" };
  db.categories.push(cat);
  res.status(201).json({ success: true, data: cat });
});

app.put("/api/categories/:id", (req, res) => {
  const cat = db.categories.find(c => c.id === req.params.id);
  if (!cat) return res.status(404).json({ success: false, message: "Not found" });
  const { name, nameEn, color, icon } = req.body;
  if (name)   cat.name   = name;
  if (nameEn) cat.nameEn = nameEn;
  if (color)  cat.color  = color;
  if (icon)   cat.icon   = icon;
  res.json({ success: true, data: cat });
});

app.delete("/api/categories/:id", (req, res) => {
  const defaultIds = ["personal","work","health","finance","study","family","travel","project","shopping","other"];
  if (defaultIds.includes(req.params.id))
    return res.status(400).json({ success: false, message: "Cannot delete default category" });
  const idx = db.categories.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: "Not found" });
  db.categories.splice(idx, 1);
  // Move orphaned todos to "other"
  db.todos.forEach(t => { if (t.categoryId === req.params.id) t.categoryId = "other"; });
  res.json({ success: true, message: "Deleted" });
});

// ──────────────────────────────────────────────
//  API: SETTINGS
// ──────────────────────────────────────────────
app.get("/api/settings", (req, res) => {
  res.json({ success: true, data: db.settings });
});

app.put("/api/settings", (req, res) => {
  const { language, theme, notificationDays } = req.body;
  if (language && ["th","en"].includes(language))  db.settings.language = language;
  if (theme && ["dark","light"].includes(theme))    db.settings.theme = theme;
  if (notificationDays !== undefined)               db.settings.notificationDays = Number(notificationDays);
  res.json({ success: true, data: db.settings });
});

// ──────────────────────────────────────────────
//  CATCH-ALL → SPA
// ──────────────────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ──────────────────────────────────────────────
//  START SERVER
// ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║        TODO LIST SERVER RUNNING           ║
║   http://localhost:${PORT}                   ║
║   ENV: ${process.env.NODE_ENV || "development"}                    ║
╚══════════════════════════════════════════╝
  `);
});

module.exports = app;

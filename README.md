# TODO LIST — Full-Stack To-Do App

## 📁 โครงสร้างไฟล์
```
todo-app/
├── server.js          ← Express Server (API + Static)
├── package.json
├── .env
└── public/
    └── index.html     ← Frontend SPA
```

---

## 🚀 วิธีรันบนเครื่อง (VS Code)

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. รันในโหมด Development (auto-reload)
npm run dev

# 3. หรือรันปกติ
npm start

# เปิดเบราว์เซอร์ที่ → http://localhost:3000
```

---

## ☁️ Deploy ขึ้น Cloud (ใช้งานได้ทันที)

### Option A: Railway (ง่ายที่สุด — ฟรี)
1. ไปที่ https://railway.app
2. กด "New Project" → "Deploy from GitHub"
3. Push code ขึ้น GitHub แล้ว connect repo
4. Railway ตรวจจับ `package.json` และ deploy อัตโนมัติ
5. ได้ URL เช่น `https://todo-pro.railway.app`

### Option B: Render (ฟรี)
1. ไปที่ https://render.com
2. "New Web Service" → connect GitHub repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Deploy → ได้ URL ทันที

### Option C: Vercel (ฟรี — ต้องเพิ่ม vercel.json)
```json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

### Option D: รันบน VPS / DigitalOcean
```bash
git clone <your-repo>
cd todo-app
npm install
npm install -g pm2
pm2 start server.js --name todo-pro
pm2 startup && pm2 save
```

---

## ✨ ฟีเจอร์ทั้งหมด

| ฟีเจอร์ | รายละเอียด |
|--------|-----------|
| 📊 Dashboard | Stats cards, Donut chart, progress bars |
| ✅ Task CRUD | เพิ่ม/แก้ไข/ลบ/เปลี่ยนสถานะงาน |
| 🏷️ หมวดหมู่ | 10 หมวดหมู่ default + เพิ่มเองได้ ตั้งสีได้ |
| 🔴 Priority | High / Medium / Low พร้อมสีชัดเจน |
| ⏰ Deadline | แจ้งเตือนเมื่อใกล้ครบกำหนด |
| 🔍 ค้นหา | ค้นหา title, description, tags |
| 🔽 กรอง | กรองตาม status, category, priority |
| 🔤 Sort | เรียงตาม deadline, priority, created, A-Z |
| 🌐 2 ภาษา | สลับ TH/EN ใน Settings |
| 🌙 Dark/Light | เปลี่ยนธีมได้ |
| #แท็ก | ใส่แท็กแบบ custom ได้ |
| 📱 Responsive | รองรับมือถือ |

---

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/todos | ดึงรายการงาน (filter/search/sort) |
| POST | /api/todos | เพิ่มงานใหม่ |
| PUT | /api/todos/:id | แก้ไขงาน |
| DELETE | /api/todos/:id | ลบงาน |
| PATCH | /api/todos/:id/status | สลับสถานะ |
| GET | /api/dashboard | ข้อมูล dashboard |
| GET | /api/categories | ดึงหมวดหมู่ |
| POST | /api/categories | เพิ่มหมวดหมู่ |
| PUT | /api/categories/:id | แก้ไขหมวดหมู่ |
| DELETE | /api/categories/:id | ลบหมวดหมู่ |
| GET | /api/settings | ดึง settings |
| PUT | /api/settings | บันทึก settings |

---

## 💾 ต่อ Database จริง (Production)

เปลี่ยน `db` object ใน server.js ให้ใช้:
- **MongoDB** → ใช้ `mongoose`
- **PostgreSQL** → ใช้ `pg` หรือ `prisma`
- **SQLite** → ใช้ `better-sqlite3` (ง่ายสุด)

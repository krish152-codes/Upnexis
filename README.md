# 🚀 Upnexis v2.0 — AI-Powered Career Platform

Upnexis is a full-stack AI-powered career platform for IT students.

## Tech Stack
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS
- **Backend**: FastAPI + Python 3.11+
- **Database**: MongoDB (Motor async driver)
- **AI**: OpenAI GPT-3.5-turbo

## Features
✅ AI Task Generation | ✅ AI Test System | ✅ AI Mentor Chat
✅ Career Roadmap | ✅ ATS Resume Scoring | ✅ Job Matching
✅ Certificate Validation | ✅ Analytics Dashboard | ✅ Dark Mode
✅ Project Portfolio | ✅ Skills Tracker | ✅ Domain Alignment

---

## 🚀 Local Setup

### 1. Backend Setup

```bash
cd backend
```

Edit `.env`:
```env
MONGO_URI=mongodb://localhost:27017/upnexis
JWT_SECRET=your-secret-key-change-in-production
OPENAI_API_KEY=sk-your-openai-api-key
ACCESS_TOKEN_EXPIRE_MINUTES=10080
```

Install and run:
```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

✅ API: http://localhost:8000  
✅ Docs: http://localhost:8000/docs

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

✅ App: http://localhost:5173

### 3. MongoDB

**Local**: Install MongoDB Community → start service  
**Cloud**: Create free cluster at https://cloud.mongodb.com  
Update `MONGO_URI` in `backend/.env`

---

## 🌐 Deployment

### Frontend → Vercel
1. Push to GitHub, import on vercel.com
2. Root directory: `frontend`
3. Add `VITE_API_URL=https://your-backend.render.com`

### Backend → Render / Railway
1. Connect repo, set root: `backend`
2. Build: `pip install -r requirements.txt`
3. Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add env vars: `MONGO_URI`, `JWT_SECRET`, `OPENAI_API_KEY`

### Database → MongoDB Atlas
1. Create free cluster at cloud.mongodb.com
2. Whitelist all IPs: `0.0.0.0/0`
3. Copy connection string to `MONGO_URI`

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login |
| POST | `/ai/generate-tasks` | AI task generation |
| POST | `/ai/generate-test` | AI test questions |
| POST | `/ai/mentor` | AI mentor chat |
| POST | `/ai/career-roadmap` | Career roadmap |
| POST | `/ai/ats-score` | ATS resume scoring |
| GET/POST | `/tasks` | Tasks CRUD |
| GET/POST | `/projects` | Projects CRUD |
| GET/POST | `/skills` | Skills CRUD |
| GET/PUT | `/resume` | Resume builder |
| GET | `/analytics` | Analytics data |

---

## 🗄️ MongoDB Collections
users, domains, skills, tasks, projects, certificates, achievements, resumes, social_links, notifications

---

## 🎨 Dark Mode
Toggle via the moon/sun icon in the sidebar. Persists in localStorage.

---

## 🔧 Troubleshooting

**npm install fails**: `npm install --legacy-peer-deps`  
**CORS error**: Check CORS origins in `backend/app/main.py`  
**OpenAI error**: Verify `OPENAI_API_KEY` in `.env`, ensure account has credits  
**MongoDB error**: Ensure MongoDB service is running or Atlas URI is correct

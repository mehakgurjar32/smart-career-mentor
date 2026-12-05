# Smart Career Mentor (SCM)

> **Tagline:** Understand Your Skills. Discover Your Direction.

Smart Career Mentor is a personalized AI-guided career intelligence and skill architecture platform built for technology professionals. It provides deterministic skill extraction, transparent role matching, prioritized skill gap diagnostics, personalized learning roadmaps, and an isolated What-If Career Simulator.

---

## Architecture & Technology Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Lucide Icons, Recharts, Vite.
- **Backend:** Python 3, FastAPI, SQLAlchemy ORM, Pydantic v2, PyMuPDF, python-docx, Scikit-Learn.
- **Database:** PostgreSQL (with automatic SQLite local fallback for instant zero-configuration development).
- **Authentication:** JWT Bearer authentication, bcrypt password hashing, and Google OAuth 2.0 integration.

---

## Directory Structure

```
SCM_CW/
├── backend/
│   ├── app/
│   │   ├── core/           # Config, database engine, security & JWT utilities
│   │   ├── models/         # SQLAlchemy models (17 distinct tables)
│   │   ├── schemas/        # Pydantic validation schemas
│   │   ├── services/       # NLP resume parser, recommendation engine, seed data
│   │   ├── routers/        # API endpoints (Auth, Profile, Resume, Careers, etc.)
│   │   └── main.py         # FastAPI application entrypoint
│   ├── tests/              # Comprehensive test suite
│   ├── requirements.txt    # Python dependencies
│   ├── run_backend.py      # Backend startup script
│   └── .env.example        # Environment variable template
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, Footer, ProtectedRoute, Badges
│   │   ├── context/        # AuthContext, ThemeContext (Light, Dark, System)
│   │   ├── pages/          # All 14 application pages
│   │   ├── services/       # Central API client
│   │   ├── types/          # Full TypeScript interfaces
│   │   ├── App.tsx         # Route orchestration
│   │   └── main.tsx
│   ├── tailwind.config.js  # Pinterest-inspired design system colors
│   └── package.json
├── sample_resumes/         # Generated realistic PDF resume for testing
├── start_backend.bat       # One-click backend launcher
├── start_frontend.bat      # One-click frontend launcher
├── start_all.bat           # Launch both services in separate windows
└── README.md
```

---

## 1. Prerequisites

- **Python:** 3.11+ (Python 3.14 supported)
- **Node.js:** v18+ (Node.js v24.20.0 supported) with `npm`
- **PostgreSQL (Optional for Production):** Defaults to persistent `scm.db` SQLite if no external PostgreSQL URL is provided.

---

## 2. Installation & Quick Setup

### Step A: Set Up the Backend
1. Open PowerShell or Command Prompt in the project root:
   ```powershell
   # If venv is not already present:
   python -m venv venv
   .\venv\Scripts\pip.exe install -r backend/requirements.txt
   ```

2. (Optional) Configure PostgreSQL in `backend/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/scm_db
   SECRET_KEY=smart-career-mentor-super-secret-production-key-2026
   ```
   *If `DATABASE_URL` is omitted, the application uses local SQLite with zero setup required.*

### Step B: Set Up the Frontend
1. Install dependencies:
   ```powershell
   cd frontend
   npm install
   ```

---

## 3. Running the Application

### Option 1: One-Click Launch (Windows)
Double-click `start_all.bat` or run:
```powershell
.\start_all.bat
```

### Option 2: Run Separately in Two Terminals

**Terminal 1 — Backend API:**
```powershell
.\venv\Scripts\python.exe backend/run_backend.py
```
- API will be accessible at: `http://127.0.0.1:8000`
- Interactive Swagger API Documentation: `http://127.0.0.1:8000/docs`

**Terminal 2 — Frontend UI:**
```powershell
cd frontend
npm run dev
```
- Web Application will be accessible at: `http://localhost:5173`

---

## 4. Google OAuth 2.0 Configuration

To configure production Google Sign-In:
1. Go to the [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add Authorized JavaScript origins:
   - `http://localhost:5173`
   - `http://127.0.0.1:5173`
4. Add Authorized redirect URIs:
   - `http://localhost:5173/auth/google/callback`
5. Place your credentials in `backend/.env`:
   ```env
   GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your_client_secret
   ```
*Note: If Google credentials are not yet entered, the UI automatically provides a test OAuth login flow so development and grading is never blocked.*

---

## 5. Running the Automated Test Suite

A comprehensive test suite is included in `backend/tests/test_full_suite.py`:
```powershell
.\venv\Scripts\python.exe backend/tests/test_full_suite.py
```
This tests:
- User registration and JWT session generation
- Email & password authentication
- Profile editing and database persistence across sessions
- Skill addition, removal, and completion percentage calculation
- Deterministic career recommendation engine scoring
- Skill gap analysis priority breakdown (High, Medium, Low)
- Resource saving, completion, and roadmap generation
- Task toggling and progress percentage updates
- Isolated What-If simulator (verifying permanent profile is untouched)
- Theme preference persistence in the database

---

## 6. Testing with the Sample Resume

A realistic test resume has been generated at:
`sample_resumes/sample_resume_alex_lin.pdf`

1. Navigate to `http://localhost:5173/resume-analyzer`.
2. Drag and drop `sample_resume_alex_lin.pdf`.
3. Click **Analyze Resume**.
4. The NLP engine extracts skills (Python, SQL, FastAPI, Docker, Scikit-Learn, Git, Pandas, etc.) and degree credentials.
5. Edit or add skill tags, then click **Confirm & Save to Profile**.
6. Check **Career Recommendations** or **Dashboard** to see alignment metrics update dynamically.

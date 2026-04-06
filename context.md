# SMA Project — Context & Run Commands

## What Is This Project?

**TrialMatch** is a Social Media Analysis (SMA) platform for clinical trial patient recruitment.

It mines social media posts (Twitter, Reddit, health forums) for health-related signals, uses NLP to extract structured patient profiles (condition, medications, age, location, sentiment), and then scores & ranks patients against available clinical trials using a rule-based matching engine.

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Backend   | Python, FastAPI, uvicorn, spaCy, TextBlob, Pandas |
| Frontend  | React 18, Vite, Tailwind CSS v3, Recharts, Axios |
| Routing   | React Router v6                                  |
| Data      | CSV (mock_posts.csv, mock_trials.csv)            |

---

## Project Structure

```
SMA_project/
├── context.md                  ← You are here
├── README.md
│
├── backend/
│   ├── main.py                 # FastAPI app — all REST endpoints
│   ├── nlp_pipeline.py         # Text cleaning, entity extraction, sentiment
│   ├── matching_engine.py      # Scoring & ranking patients against trials
│   ├── generate_mock_data.py   # Generates mock_posts.csv & mock_trials.csv
│   ├── requirements.txt        # Python dependencies
│   ├── mock_posts.csv          # 200 synthetic social media posts
│   ├── mock_trials.csv         # 15 synthetic clinical trials
│   └── venv/                   # Python virtual environment
│
└── frontend/
    ├── src/
    │   ├── App.jsx             # Router + sidebar layout shell
    │   ├── main.jsx            # React entry point
    │   ├── index.css           # Global styles + Tailwind directives
    │   ├── api/
    │   │   └── client.js       # Axios API client (maps all backend endpoints)
    │   └── pages/
    │       ├── Dashboard.jsx   # Funnel metrics + top conditions chart
    │       ├── Posts.jsx       # Browse & filter all social media posts
    │       ├── Trials.jsx      # Browse all clinical trials
    │       └── Matcher.jsx     # Paste post → extract profile → match trials
    ├── index.html
    ├── vite.config.js          # Vite config + /api proxy → localhost:8000
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## API Endpoints (Backend)

| Method | Endpoint             | Description                              |
|--------|----------------------|------------------------------------------|
| GET    | `/posts`             | Return all 200 mock social media posts   |
| GET    | `/trials`            | List all 15 clinical trials              |
| GET    | `/dashboard/stats`   | Recruitment funnel metrics + top conditions |
| POST   | `/process`           | NLP-process a post → return patient profile |
| GET    | `/match/{user_id}`   | Match a patient profile to ranked trials |

Swagger UI (interactive docs): **http://localhost:8000/docs**

---

## Frontend Pages

| Page      | URL              | Description                                      |
|-----------|------------------|--------------------------------------------------|
| Dashboard | `/`              | Stat cards, funnel bars, conditions bar chart    |
| Posts     | `/posts`         | Filterable grid of all 200 mock posts            |
| Trials    | `/trials`        | All 15 trials with status, age range, exclusions |
| Matcher   | `/matcher`       | Analyze a post → extract profile → match trials  |

---

## ▶ Commands to Run the Project

### STEP 1 — Backend Setup (first time only)

```powershell
cd C:\Users\balam\Desktop\SMA_project\backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Download spaCy English model
python -m spacy download en_core_web_sm

# Generate mock CSV data (creates mock_posts.csv + mock_trials.csv)
python generate_mock_data.py
```

---

### STEP 2 — Start Backend Server

```powershell
cd C:\Users\balam\Desktop\SMA_project\backend

# Activate venv (if not already active)
.\venv\Scripts\Activate.ps1

# Start FastAPI with hot-reload
.\venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

✅ Backend live at: **http://localhost:8000**  
✅ Swagger docs at: **http://localhost:8000/docs**

---

### STEP 3 — Frontend Setup (first time only)

```powershell
cd C:\Users\balam\Desktop\SMA_project\frontend

# Install Node dependencies
npm install
```

---

### STEP 4 — Start Frontend Dev Server

```powershell
cd C:\Users\balam\Desktop\SMA_project\frontend

npm run dev
```

✅ Frontend live at: **http://localhost:5173**

---

### STEP 5 — Regenerate Mock Data (optional)

If you want fresh randomized data:

```powershell
cd C:\Users\balam\Desktop\SMA_project\backend
.\venv\Scripts\python.exe generate_mock_data.py
```

This regenerates `mock_posts.csv` (200 posts) and `mock_trials.csv` (15 trials).  
Restart the backend server after regenerating.

---

## ⚡ Quick Restart (after initial setup)

Open **two separate PowerShell terminals**:

**Terminal 1 — Backend:**
```powershell
cd C:\Users\balam\Desktop\SMA_project\backend
.\venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```powershell
cd C:\Users\balam\Desktop\SMA_project\frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

---

## Notes

- The vite dev server proxies all `/api/*` requests to `http://localhost:8000` — so the backend **must** be running for any data to load.
- The backend pre-processes the first 50 posts on startup to populate the in-memory profiles store, which powers the dashboard stats immediately.
- `mock_posts.csv` and `mock_trials.csv` must exist in the `backend/` folder before starting the server. Run `generate_mock_data.py` if they are missing.
- spaCy model (`en_core_web_sm`) must be downloaded once before starting the backend.

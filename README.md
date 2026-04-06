# TrialMatch — Clinical Trial Recruitment via Social Media Analysis

An AI-powered platform that mines social media posts for patient signals, extracts structured health profiles using NLP, and matches patients to relevant clinical trials.

---

## Project Structure

```
SMA_project/
├── backend/
│   ├── main.py                # FastAPI app — all REST endpoints
│   ├── nlp_pipeline.py        # Text cleaning, entity extraction, sentiment
│   ├── matching_engine.py     # Scoring & ranking patients against trials
│   ├── generate_mock_data.py  # Generates mock_posts.csv & mock_trials.csv
│   ├── requirements.txt
│   ├── mock_posts.csv         # ← generated, 200 rows
│   └── mock_trials.csv        # ← generated, 15 rows
│
└── frontend/
    ├── src/
    │   ├── App.jsx            # Router + sidebar shell
    │   ├── main.jsx           # React entry point
    │   ├── index.css          # Global styles + Tailwind
    │   ├── api/client.js      # Axios API client
    │   └── pages/
    │       ├── Dashboard.jsx  # Funnel stats + conditions chart
    │       ├── Posts.jsx      # Browse & filter mock posts
    │       ├── Trials.jsx     # Browse clinical trials
    │       └── Matcher.jsx    # Analyze a post & match to trials
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

---

## Quick Start

### 1. Backend Setup

```powershell
cd backend

# Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Generate mock data (creates mock_posts.csv & mock_trials.csv)
python generate_mock_data.py

# Start the API server
uvicorn main:app --reload --port 8000
```

Backend will be live at: **http://localhost:8000**  
Swagger docs: **http://localhost:8000/docs**

### 2. Frontend Setup

```powershell
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend will be live at: **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint              | Description                         |
|--------|-----------------------|-------------------------------------|
| GET    | `/posts`              | Return all mock social media posts  |
| GET    | `/trials`             | List all available clinical trials  |
| GET    | `/dashboard/stats`    | Recruitment funnel metrics          |
| POST   | `/process`            | NLP-process a post → patient profile|
| GET    | `/match/{user_id}`    | Match a patient to trials           |

---

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Backend  | FastAPI, spaCy, TextBlob, Pandas  |
| Frontend | React 18, Vite, Tailwind CSS v3   |
| Charts   | Recharts                          |
| Routing  | React Router v6                   |
| HTTP     | Axios                             |

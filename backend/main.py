import csv
import json
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

# Import our custom modules
from nlp_pipeline import process_post
from matching_engine import match_patient_to_trials

app = FastAPI(title="Clinical Trial Optimization API")

# Allows CORS for React frontend (on localhost)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global data stores
MOCK_POSTS = []
MOCK_TRIALS_DF = pd.DataFrame()
EXTRACTED_PROFILES = {}  # In-memory store for mapped user profiles

def load_data():
    global MOCK_POSTS, MOCK_TRIALS_DF
    try:
        with open("mock_posts.csv", "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            MOCK_POSTS = list(reader)
    except FileNotFoundError:
        print("Warning: mock_posts.csv not found. Run generate_mock_data.py")
        
    try:
        MOCK_TRIALS_DF = pd.read_csv("mock_trials.csv")
    except FileNotFoundError:
        print("Warning: mock_trials.csv not found. Run generate_mock_data.py")

@app.on_event("startup")
def startup_event():
    load_data()
    # Process some initial posts to populate the profiles DB and avoid empty matches on load
    if MOCK_POSTS and not MOCK_TRIALS_DF.empty:
        for post in MOCK_POSTS[:50]:  # pre-process first 50
            profile = process_post(post)
            EXTRACTED_PROFILES[profile["user_id"]] = profile

class PostRequest(BaseModel):
    user_id: str
    platform: str
    text: str
    location: Optional[str] = ""

@app.get("/posts")
def get_posts():
    """Return all mock social media posts"""
    return {"posts": MOCK_POSTS}

@app.post("/process")
def process_text_post(post_req: PostRequest):
    """Run NLP on a post, return patient profile"""
    post_dict = {
        "text": post_req.text,
        "user_id": post_req.user_id,
        "platform": post_req.platform,
        "location": post_req.location
    }
    profile = process_post(post_dict)
    # Save to "DB"
    EXTRACTED_PROFILES[profile["user_id"]] = profile
    return profile

@app.get("/match/{user_id}")
def match_patient(user_id: str):
    """Return matched trials for a patient"""
    if user_id not in EXTRACTED_PROFILES:
        raise HTTPException(status_code=404, detail="User profile not found")
    
    profile = EXTRACTED_PROFILES[user_id]
    matches = match_patient_to_trials(profile, MOCK_TRIALS_DF)
    return {"user_id": user_id, "matches": matches}

@app.get("/trials")
def get_trials():
    """List all available trials"""
    if MOCK_TRIALS_DF.empty:
        return {"trials": []}
    return {"trials": MOCK_TRIALS_DF.to_dict(orient="records")}

@app.get("/dashboard/stats")
def get_dashboard_stats():
    """Return recruitment funnel metrics"""
    total_posts = len(MOCK_POSTS)
    profiles_extracted = len(EXTRACTED_PROFILES)
    
    # Calculate matches found
    matches_found = 0
    enrolled_mock = 0
    contacted_mock = 0
    
    for uid, profile in EXTRACTED_PROFILES.items():
        if not MOCK_TRIALS_DF.empty:
            matches = match_patient_to_trials(profile, MOCK_TRIALS_DF)
            if len(matches) > 0:
                matches_found += 1
                
    contacted_mock = int(matches_found * 0.4)
    enrolled_mock = int(contacted_mock * 0.25)
    
    # Top conditions
    conditions_count = {}
    for p in EXTRACTED_PROFILES.values():
        c = p.get("condition")
        if c and c != "Unknown":
            conditions_count[c] = conditions_count.get(c, 0) + 1
            
    top_conditions = sorted(conditions_count.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "funnel": {
            "posts_scanned": total_posts,
            "profiles_extracted": profiles_extracted,
            "matches_found": matches_found,
            "contacted": contacted_mock,
            "enrolled": enrolled_mock
        },
        "top_conditions": top_conditions
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

import csv
import json
import random
from faker import Faker
from datetime import datetime, timedelta

fake = Faker()

# Mock data configuration
NUM_POSTS = 200
NUM_TRIALS = 15

CONDITIONS = [
    "Type 2 Diabetes", "Crohn's Disease", "Hypertension", "Rheumatoid Arthritis", 
    "Asthma", "Psoriasis", "Multiple Sclerosis"
]

SYMPTOMS_MAP = {
    "Type 2 Diabetes": ["fatigue", "frequent urination", "blur vision", "thirsty", "weight loss"],
    "Crohn's Disease": ["abdominal pain", "severe diarrhea", "fatigue", "weight loss", "malnutrition"],
    "Hypertension": ["headaches", "shortness of breath", "nosebleeds", "dizziness"],
    "Rheumatoid Arthritis": ["joint pain", "stiffness", "swelling", "fatigue"],
    "Asthma": ["shortness of breath", "chest tightness", "wheezing", "coughing"],
    "Psoriasis": ["red patches", "dry skin", "itching", "soreness"],
    "Multiple Sclerosis": ["numbness", "tingling", "fatigue", "walking difficulties", "vision problems"]
}

MEDICATIONS_MAP = {
    "Type 2 Diabetes": ["metformin", "insulin", "glipizide", "ozempic"],
    "Crohn's Disease": ["humira", "remicade", "prednisone", "mesalamine"],
    "Hypertension": ["lisinopril", "amlodipine", "losartan", "metoprolol"],
    "Rheumatoid Arthritis": ["methotrexate", "humira", "enbrel", "plaquenil"],
    "Asthma": ["albuterol", "symbicort", "advair", "prednisone"],
    "Psoriasis": ["humira", "cosentyx", "stelara", "methotrexate"],
    "Multiple Sclerosis": ["ocrevus", "copaxone", "tecfidera", "tysabri"]
}

LOCATIONS = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", "San Antonio", "San Diego", "Dallas", "San Jose", "Chennai", "London", "Toronto"]
PLATFORMS = ["Twitter", "Reddit", "Forum"]

def generate_post_text(condition, symptoms, medications, age, location):
    templates = [
        f"I'm a {age}yo dealing with {condition}. The {random.choice(symptoms)} and {random.choice(symptoms)} are getting unbearable.",
        f"Anyone else taking {random.choice(medications)} for {condition}? I feel terrible today, dealing with {random.choice(symptoms)}.",
        f"Just got diagnosed with {condition}. I'm from {location}. Feeling overwhelmed by the {random.choice(symptoms)}. Started {random.choice(medications)} today.",
        f"Being treated for {condition}. Does {random.choice(medications)} really help with {random.choice(symptoms)}? I can't take this anymore.",
        f"Hello from {location}! I've been managing my {condition} for years, mostly struggling with {random.choice(symptoms)}. Considering switching to {random.choice(medications)}.",
    ]
    return random.choice(templates)

def generate_mock_posts():
    posts = []
    for i in range(NUM_POSTS):
        condition = random.choice(CONDITIONS)
        symptoms = SYMPTOMS_MAP[condition]
        medications = MEDICATIONS_MAP[condition]
        age = random.randint(18, 80)
        location = random.choice(LOCATIONS)
        
        post_text = generate_post_text(condition, symptoms, medications, age, location)
        
        post = {
            "post_id": f"P_{i:04d}",
            "user_id": f"anon_{fake.uuid4()[:8]}",
            "platform": random.choice(PLATFORMS),
            "text": post_text,
            "timestamp": (datetime.now() - timedelta(days=random.randint(0, 365), hours=random.randint(0, 24))).isoformat(),
            "location": location if random.random() > 0.3 else ""  # 70% chance of location
        }
        posts.append(post)
        
    with open("mock_posts.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["post_id", "user_id", "platform", "text", "timestamp", "location"])
        writer.writeheader()
        writer.writerows(posts)
    print(f"Generated {NUM_POSTS} mock posts in mock_posts.csv")

def generate_mock_trials():
    trials = []
    for i in range(NUM_TRIALS):
        condition = random.choice(CONDITIONS)
        
        min_age = random.choice([18, 25, 30, 40])
        max_age = min_age + random.randint(20, 40)
        
        # Pick 1-2 random medications to exclude
        exclude_meds = random.sample(MEDICATIONS_MAP[condition], k=random.randint(0, 2))
        
        trial = {
            "trial_id": f"NCT-{random.randint(1000, 9999)}-{i:02d}",
            "title": f"Phase {random.choice(['I', 'II', 'III'])} Study for {condition}",
            "condition": condition,
            "inclusion_criteria": json.dumps({"min_age": min_age, "max_age": max_age, "condition": condition}),
            "exclusion_criteria": json.dumps({"medications": exclude_meds}),
            "location": random.choice(LOCATIONS),
            "status": random.choice(["Recruiting", "Not yet recruiting", "Active, not recruiting"])
        }
        trials.append(trial)
        
    with open("mock_trials.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=trial.keys())
        writer.writeheader()
        writer.writerows(trials)
    print(f"Generated {NUM_TRIALS} mock trials in mock_trials.csv")

if __name__ == "__main__":
    generate_mock_posts()
    generate_mock_trials()

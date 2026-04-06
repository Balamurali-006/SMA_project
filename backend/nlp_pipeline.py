import re
import spacy
from textblob import TextBlob
import logging

try:
    # Attempt to load a basic model, or fallback
    nlp = spacy.load("en_core_web_sm")
except OSError:
    logging.warning("Downloading en_core_web_sm. Please run `python -m spacy download en_core_web_sm`.")
    nlp = None

# In a real-world scenario with BioBERT/scispaCy, we would use entity linkers here.
# For our demo, we approximate with extensive heuristics matching our mock domain.
CONDITIONS = ["Type 2 Diabetes", "Crohn's Disease", "Hypertension", "Rheumatoid Arthritis", "Asthma", "Psoriasis", "Multiple Sclerosis"]
MEDICATIONS = ["metformin", "insulin", "glipizide", "ozempic", "humira", "remicade", "prednisone", "mesalamine", "lisinopril", "amlodipine", "losartan", "metoprolol", "methotrexate", "enbrel", "plaquenil", "albuterol", "symbicort", "advair", "cosentyx", "stelara", "ocrevus", "copaxone", "tecfidera", "tysabri"]
SYMPTOMS = ["fatigue", "frequent urination", "blur vision", "thirsty", "weight loss", "abdominal pain", "severe diarrhea", "malnutrition", "headaches", "shortness of breath", "nosebleeds", "dizziness", "joint pain", "stiffness", "swelling", "chest tightness", "wheezing", "coughing", "red patches", "dry skin", "itching", "soreness", "numbness", "tingling", "walking difficulties", "vision problems"]

def clean_text(text):
    # Remove URLs
    text = re.sub(r'http\S+', '', text)
    # Remove emojis (basic approximation)
    text = text.encode('ascii', 'ignore').decode('ascii')
    # Strip whitespace
    return text.strip()

def extract_entities(text, entity_list):
    found = []
    text_lower = text.lower()
    for entity in entity_list:
        if entity.lower() in text_lower:
            found.append(entity)
    return found

def extract_demographics(text):
    # Quick regex for age (e.g. "30yo", "45 year old")
    age_match = re.search(r'(\d{2})\s*(yo|year[s]?\s*old)', text.lower())
    age_range = None
    if age_match:
        age_val = int(age_match.group(1))
        # bucket age into a range
        if age_val < 30: age_range = "18-29"
        elif age_val < 46: age_range = "30-45"
        elif age_val < 61: age_range = "46-60"
        else: age_range = "60+"
    
    # Simple gender inference
    gender = None
    if re.search(r'\b(female|woman|girl)\b', text.lower()):
        gender = "Female"
    elif re.search(r'\b(male|man|boy)\b', text.lower()):
        gender = "Male"
    
    return age_range, gender

def get_sentiment(text):
    # Fallback to textblob for simple demo, in prod we might use HuggingFace pipeline("sentiment-analysis")
    score = TextBlob(text).sentiment.polarity
    if score > 0.1:
        return "Positive"
    elif score < -0.1:
        return "Negative"
    else:
        return "Neutral"

def process_post(post_dict):
    """
    Takes a mock post dictionary and processes it via the NLP routine.
    Outputs a structured JSON profile.
    """
    raw_text = post_dict.get("text", "")
    cleaned_text = clean_text(raw_text)
    
    conditions_found = extract_entities(cleaned_text, CONDITIONS)
    symptoms_found = extract_entities(cleaned_text, SYMPTOMS)
    medications_found = extract_entities(cleaned_text, MEDICATIONS)
    age_range, gender = extract_demographics(cleaned_text)
    sentiment = get_sentiment(cleaned_text)
    
    # For demo purposes, we just take the first condition found
    main_condition = conditions_found[0] if conditions_found else "Unknown"
    
    profile = {
        "user_id": post_dict.get("user_id"),
        "platform": post_dict.get("platform"),
        "condition": main_condition,
        "symptoms": list(set(symptoms_found)),
        "medications": list(set(medications_found)),
        "age_range": age_range,
        "sentiment": sentiment,
        "location": post_dict.get("location", "")
    }
    
    return profile

if __name__ == "__main__":
    sample_post = {
        "user_id": "anon_042",
        "platform": "Reddit",
        "text": "I'm a 35yo woman dealing with Type 2 Diabetes. The fatigue and frequent urination are getting unbearable. Taking metformin.",
        "location": "Chennai"
    }
    print(process_post(sample_post))

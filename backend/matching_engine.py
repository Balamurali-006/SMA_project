import pandas as pd
import json

def calculate_age_score(patient_age_range, trial_inc_criteria):
    if not patient_age_range:
        return 0
    try:
        min_age, max_age = trial_inc_criteria.get("min_age", 0), trial_inc_criteria.get("max_age", 120)
        # Parse patient range, e.g., "30-45" or "18-29" or "60+"
        p_min, p_max = 0, 0
        if patient_age_range == "60+":
            p_min, p_max = 60, 120
        else:
            parts = patient_age_range.split("-")
            p_min, p_max = int(parts[0]), int(parts[1])
        
        # Overlap check
        if max(min_age, p_min) <= min(max_age, p_max):
            return 20 # Full points for age match
    except Exception:
        pass
    
    return 0

def calculate_exclusion_score(patient_meds, trial_exc_criteria):
    trial_meds = trial_exc_criteria.get("medications", [])
    if not trial_meds:
        return 30 # No exclusions, automatic full points
    
    conflict = any(med in trial_meds for med in patient_meds)
    if conflict:
        return 0 # Exclusion conflict
    return 30

def match_patient_to_trials(patient_profile, trials_df):
    matches = []
    
    for _, trial in trials_df.iterrows():
        score = 0
        reasons = []
        
        # 1. Condition Match (40%)
        if str(trial['condition']).lower() == str(patient_profile.get('condition')).lower():
            score += 40
            reasons.append("Condition matched")
            
        # 2. No exclusion conflict (30%)
        try:
            exc_criteria = json.loads(trial['exclusion_criteria'])
            exc_score = calculate_exclusion_score(patient_profile.get('medications', []), exc_criteria)
            score += exc_score
            if exc_score > 0:
                reasons.append("No medication conflicts")
        except:
            score += 30
            reasons.append("No medication conflicts")
            
        # 3. Age within range (20%)
        try:
            inc_criteria = json.loads(trial['inclusion_criteria'])
            age_score = calculate_age_score(patient_profile.get('age_range'), inc_criteria)
            score += age_score
            if age_score > 0:
                reasons.append("Age eligible")
        except:
            pass
            
        # 4. Location proximity (10%)
        # Dummy comparison: exact string match = 10%
        if patient_profile.get('location') and str(trial['location']).lower() == str(patient_profile.get('location')).lower():
            score += 10
            reasons.append("Location matched")
            
        # We only consider somewhat viable matches (e.g. > 40)
        if score >= 40:
            matches.append({
                "matched_trial": trial['trial_id'],
                "trial_name": trial['title'],
                "fit_score": score,
                "match_reasons": reasons
            })
            
    # Sort by fit_score descending
    matches = sorted(matches, key=lambda x: x["fit_score"], reverse=True)
    return matches

if __name__ == "__main__":
    # Test block
    sample_profile = {
        "user_id": "anon_042",
        "condition": "Type 2 Diabetes",
        "medications": ["metformin"],
        "age_range": "30-45",
        "location": "Chennai"
    }
    # Create dummy Df for testing
    import pandas as pd
    test_trials = pd.DataFrame([{
        "trial_id": "NCT-2024-DM-07",
        "title": "GlucoBalance Phase III",
        "condition": "Type 2 Diabetes",
        "inclusion_criteria": '{"min_age": 18, "max_age": 60}',
        "exclusion_criteria": '{"medications": ["insulin"]}',
        "location": "Chennai"
    }])
    print(match_patient_to_trials(sample_profile, test_trials))

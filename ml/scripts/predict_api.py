"""
predict_api.py
Lightweight CLI inference script for the ScholarNest scholarship recommendation model.
"""

import sys
import json
import warnings
import joblib
import numpy as np

warnings.filterwarnings('ignore')

recommender = joblib.load('ml/models/scheme_recommender.joblib')
encoders = joblib.load('ml/models/scholarship_encoders.joblib')


def safe_enc(name, val):
    enc = encoders[name]
    classes = list(enc.classes_)
    if val in classes:
        return int(enc.transform([val])[0])
    lower = {str(c).lower(): c for c in classes}
    if str(val).lower() in lower:
        return int(enc.transform([lower[str(val).lower()]])[0])
    return 0


def recommend(data):
    vec = np.array([[
        int(data.get('age', 20)),
        safe_enc('category', data.get('category', 'General')),
        safe_enc('gender', str(data.get('gender', 'female')).lower()),
        safe_enc('state', data.get('state', 'Karnataka')),
        safe_enc('education_level', str(data.get('education_level', 'bachelors')).lower()),
        safe_enc('stream', data.get('stream', 'STEM')),
        float(data.get('marks_percent', 75)),
        float(data.get('family_income', 300000)),
        1 if data.get('is_pwd', False) else 0,
        int(data.get('pwd_percent', 0))
    ]])
    probs = recommender.predict_proba(vec)[0]
    classes = encoders['scheme_code'].classes_
    ranked = sorted(
        [{'code': str(c), 'probability': round(float(p), 3)} for c, p in zip(classes, probs)],
        key=lambda x: x['probability'],
        reverse=True
    )
    return {
        'source': 'sklearn_recommender',
        'recommended_code': ranked[0]['code'],
        'top_recommendations': ranked[:3]
    }


if __name__ == '__main__':
    raw = sys.argv[1] if len(sys.argv) > 1 else '{}'
    try:
        payload = json.loads(raw)
    except Exception:
        payload = {}
    print(json.dumps(recommend(payload)))

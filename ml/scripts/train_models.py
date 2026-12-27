"""
train_models.py
Trains ONLY the ScholarNest Scholarship Recommendation model (RandomForestClassifier)
on SYNTHETIC rule-generated profile data (ml/data/scholarnest_schemes_dataset.csv).
Eligibility checks and merit ranking use plain deterministic rules, not ML.
"""

import os
import json
from datetime import datetime, timezone
import joblib
import pandas as pd
import sklearn
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score


def train_recommender():
    df = pd.read_csv('ml/data/scholarnest_schemes_dataset.csv')
    # Train on eligible applicant profiles only so the model learns best-fit scheme profiles
    df_elig = df[df['decision'] == 'Eligible'].copy()
    print(f'Loaded {len(df_elig)} eligible synthetic rows from {len(df)} total rows.')

    cat_cols = ['scheme_code', 'category', 'gender', 'state', 'education_level', 'stream']
    encoders = {}
    for col in cat_cols:
        le = LabelEncoder()
        df_elig[col] = le.fit_transform(df_elig[col])
        encoders[col] = le

    features = [
        'age', 'category', 'gender', 'state', 'education_level',
        'stream', 'marks_percent', 'family_income', 'is_pwd', 'pwd_percent'
    ]
    X = df_elig[features]
    y = df_elig['scheme_code']

    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    clf = RandomForestClassifier(n_estimators=120, max_depth=10, random_state=42, n_jobs=-1)
    clf.fit(X_tr, y_tr)

    preds = clf.predict(X_te)
    acc = accuracy_score(y_te, preds)
    f1 = f1_score(y_te, preds, average='weighted')
    cv = cross_val_score(clf, X, y, cv=5, scoring='accuracy', n_jobs=-1).mean()

    print(f'Scholarship Recommender Test Accuracy: {acc*100:.2f}% | Weighted F1: {f1:.4f} | 5-Fold CV: {cv*100:.2f}%')

    os.makedirs('ml/models', exist_ok=True)
    joblib.dump(clf, 'ml/models/scheme_recommender.joblib')
    joblib.dump(encoders, 'ml/models/scholarship_encoders.joblib')

    metrics = {
        'model': 'Multi-Class RandomForestClassifier (120 trees, max_depth=10)',
        'framework': f'scikit-learn {sklearn.__version__} (Python 3.12)',
        'trained_at': datetime.now(timezone.utc).isoformat(),
        'eligible_rows_used': int(len(df_elig)),
        'test_accuracy': f'{acc*100:.2f}%',
        'weighted_f1': f'{f1:.4f}',
        'cv_5fold_accuracy': f'{cv*100:.2f}%',
        'features': features,
        'synthetic_disclosure': 'Trained on synthetic rule-generated student profiles for academic demonstration only.'
    }
    with open('ml/models/recommender_metrics.json', 'w') as f:
        json.dump(metrics, f, indent=2)
    print('Saved scheme_recommender.joblib, scholarship_encoders.joblib, and recommender_metrics.json')


if __name__ == '__main__':
    train_recommender()

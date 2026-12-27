"""
generate_datasets.py
Generates SYNTHETIC, rule-based training datasets for ScholarNest (demo only, NOT real student data).

Schemes covered (6 fictional schemes):
  - MERIT01  : Merit Excellence Scholarship (marks >= 80, UG/PG)
  - NEED01   : Need-Based Support Grant (income <= 300000, marks >= 55)
  - WSTEM01  : Women in STEM Scholarship (female, stream == STEM, marks >= 65)
  - AFFIRM01 : SC/ST/OBC Support Scholarship (category in SC/ST/OBC, income <= 500000, marks >= 50)
  - PWD01    : Disability Support Scholarship (disability == 1, pwd_percent >= 40, marks >= 50)
  - RSCH01   : Research Fellowship (masters/phd/postdoc, marks >= 60)

Categories: General, OBC, SC, ST, EWS, Minority
Streams   : STEM, Medical, Commerce, Arts, Law, Management, Other
"""

import os
import random
import numpy as np
import pandas as pd

SEED = 2026
random.seed(SEED)
np.random.seed(SEED)

SCHEMES = ['MERIT01', 'NEED01', 'WSTEM01', 'AFFIRM01', 'PWD01', 'RSCH01']
CATEGORIES = ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority']
CAT_WEIGHTS = [0.28, 0.24, 0.14, 0.10, 0.12, 0.12]
STREAMS = ['STEM', 'Medical', 'Commerce', 'Arts', 'Law', 'Management', 'Other']
STATES = [
    'Karnataka', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Kerala',
    'Andhra Pradesh', 'Delhi', 'Uttar Pradesh', 'Madhya Pradesh', 'Rajasthan',
    'Gujarat', 'West Bengal', 'Odisha', 'Bihar', 'Assam', 'Punjab'
]


def evaluate_scheme_rule(scheme_code, row):
    """Pure eligibility rule evaluation for a scheme."""
    marks = row['marks_percent']
    income = row['family_income']
    gender = row['gender']
    category = row['category']
    edu = row['education_level']
    stream = row['stream']
    is_pwd = row['is_pwd']
    pwd_pct = row['pwd_percent']

    if scheme_code == 'MERIT01':
        return marks >= 80.0 and edu in ('12th', 'bachelors', 'masters')
    if scheme_code == 'NEED01':
        return income <= 300000 and marks >= 55.0
    if scheme_code == 'WSTEM01':
        return gender == 'female' and stream == 'STEM' and marks >= 65.0
    if scheme_code == 'AFFIRM01':
        return category in ('SC', 'ST', 'OBC') and income <= 500000 and marks >= 50.0
    if scheme_code == 'PWD01':
        return is_pwd == 1 and pwd_pct >= 40 and marks >= 50.0
    if scheme_code == 'RSCH01':
        return edu in ('masters', 'phd', 'postdoc') and marks >= 60.0
    return False


def generate_scholarship_dataset(num_samples=15000):
    rows = []

    for _ in range(num_samples):
        scheme_code = random.choice(SCHEMES)
        category = random.choices(CATEGORIES, weights=CAT_WEIGHTS)[0]
        state = random.choice(STATES)

        # Generate profile distributions that include BOTH eligible and ineligible examples per scheme
        if scheme_code == 'WSTEM01':
            gender = random.choices(['female', 'male', 'other'], weights=[0.72, 0.25, 0.03])[0]
            stream = random.choices(STREAMS, weights=[0.55, 0.12, 0.10, 0.10, 0.04, 0.05, 0.04])[0]
            edu_level = random.choices(['12th', 'bachelors', 'masters', 'phd'], weights=[0.12, 0.58, 0.24, 0.06])[0]
            age = random.randint(17, 27)
            marks = round(float(np.clip(np.random.normal(73, 12), 40, 99)), 1)
            income = int(round(np.clip(np.random.lognormal(12.7, 0.65), 60000, 1400000), -3))
            is_pwd = 1 if random.random() < 0.06 else 0
        elif scheme_code == 'PWD01':
            gender = random.choices(['female', 'male', 'other'], weights=[0.46, 0.51, 0.03])[0]
            stream = random.choice(STREAMS)
            edu_level = random.choices(['10th', '12th', 'bachelors', 'masters', 'phd'], weights=[0.08, 0.18, 0.48, 0.20, 0.06])[0]
            age = random.randint(16, 30)
            marks = round(float(np.clip(np.random.normal(66, 13), 38, 98)), 1)
            income = int(round(np.clip(np.random.lognormal(12.5, 0.65), 50000, 1100000), -3))
            is_pwd = 1 if random.random() < 0.72 else 0
        elif scheme_code == 'RSCH01':
            gender = random.choices(['female', 'male', 'other'], weights=[0.48, 0.50, 0.02])[0]
            stream = random.choices(STREAMS, weights=[0.38, 0.16, 0.10, 0.16, 0.06, 0.08, 0.06])[0]
            edu_level = random.choices(['bachelors', 'masters', 'phd', 'postdoc'], weights=[0.18, 0.30, 0.40, 0.12])[0]
            age = random.randint(21, 38)
            marks = round(float(np.clip(np.random.normal(72, 12), 45, 98)), 1)
            income = int(round(np.clip(np.random.lognormal(12.8, 0.65), 70000, 1500000), -3))
            is_pwd = 1 if random.random() < 0.06 else 0
        elif scheme_code == 'MERIT01':
            gender = random.choices(['female', 'male', 'other'], weights=[0.48, 0.50, 0.02])[0]
            stream = random.choice(STREAMS)
            edu_level = random.choices(['12th', 'bachelors', 'masters', 'phd'], weights=[0.16, 0.52, 0.24, 0.08])[0]
            age = random.randint(17, 27)
            marks = round(float(np.clip(np.random.normal(81, 10), 48, 99)), 1)
            income = int(round(np.clip(np.random.lognormal(12.9, 0.7), 60000, 1600000), -3))
            is_pwd = 1 if random.random() < 0.05 else 0
        elif scheme_code == 'NEED01':
            gender = random.choices(['female', 'male', 'other'], weights=[0.48, 0.50, 0.02])[0]
            stream = random.choice(STREAMS)
            edu_level = random.choices(['10th', '12th', 'bachelors', 'masters'], weights=[0.12, 0.20, 0.50, 0.18])[0]
            age = random.randint(15, 26)
            marks = round(float(np.clip(np.random.normal(67, 13), 40, 97)), 1)
            income = int(round(np.clip(np.random.lognormal(12.35, 0.60), 40000, 900000), -3))
            is_pwd = 1 if random.random() < 0.06 else 0
        else:  # AFFIRM01
            gender = random.choices(['female', 'male', 'other'], weights=[0.47, 0.51, 0.02])[0]
            stream = random.choice(STREAMS)
            edu_level = random.choices(['10th', '12th', 'bachelors', 'masters', 'phd'], weights=[0.08, 0.20, 0.48, 0.18, 0.06])[0]
            age = random.randint(15, 29)
            marks = round(float(np.clip(np.random.normal(65, 13), 38, 97)), 1)
            income = int(round(np.clip(np.random.lognormal(12.6, 0.65), 40000, 1100000), -3))
            category = random.choices(CATEGORIES, weights=[0.16, 0.30, 0.24, 0.18, 0.06, 0.06])[0]
            is_pwd = 1 if random.random() < 0.06 else 0

        pwd_percent = random.randint(25, 90) if is_pwd else 0
        has_admission_offer = 1 if random.random() < 0.90 else 0

        # OCR signals (category cert only applies to AFFIRM01)
        ocr_category_ok = (1 if random.random() < 0.90 else 0) if scheme_code == 'AFFIRM01' else 1
        ocr_income_ok = (1 if random.random() < 0.89 else 0) if scheme_code in ('NEED01', 'AFFIRM01') else 1
        ocr_academic_ok = 1 if random.random() < 0.93 else 0

        base_row = {
            'scheme_code': scheme_code,
            'category': category,
            'age': age,
            'gender': gender,
            'state': state,
            'education_level': edu_level,
            'stream': stream,
            'marks_percent': marks,
            'family_income': income,
            'has_admission_offer': has_admission_offer,
            'is_pwd': is_pwd,
            'pwd_percent': pwd_percent,
            'ocr_category_ok': ocr_category_ok,
            'ocr_income_ok': ocr_income_ok,
            'ocr_academic_ok': ocr_academic_ok,
        }

        rule_ok = evaluate_scheme_rule(scheme_code, base_row)
        ocr_all_ok = ocr_category_ok and ocr_income_ok and ocr_academic_ok

        # Add slight borderline ambiguity near cutoffs (no exact hard giveaway for real-world feel)
        if rule_ok and ocr_all_ok:
            if not has_admission_offer and scheme_code == 'RSCH01':
                decision = 'Borderline'
            else:
                decision = 'Eligible'
        elif rule_ok and not ocr_all_ok:
            decision = 'Borderline'
        else:
            decision = 'Ineligible'

        # Composite merit score (0-100) + realistic unobserved panel/essay noise (sigma=4.5)
        acad_pts = (marks / 100.0) * 48.0
        need_pts = 20.0 if income <= 200000 else (15.0 if income <= 400000 else (10.0 if income <= 600000 else 5.0))
        diversity_pts = 8.0 if gender == 'female' else 4.0
        pwd_pts = 6.0 if (is_pwd and pwd_percent >= 40) else 0.0
        edu_bonus = 6.0 if edu_level in ('phd', 'postdoc') else (4.0 if edu_level == 'masters' else 2.0)
        panel_noise = np.random.normal(0.0, 4.5)  # unobserved interview/SOP quality
        merit_score = round(float(np.clip(acad_pts + need_pts + diversity_pts + pwd_pts + edu_bonus + panel_noise, 10.0, 99.5)), 2)

        base_row['merit_score'] = merit_score
        base_row['decision'] = decision
        rows.append(base_row)

    df = pd.DataFrame(rows)
    out_path = 'ml/data/scholarnest_schemes_dataset.csv'
    df.to_csv(out_path, index=False)
    print(f'Generated {len(df)} rows -> {out_path}')
    print('Decision distribution:\n', df['decision'].value_counts().to_string())
    return df


def generate_fraud_dataset(num_samples=10000):
    """
    Generates a REALISTIC, OVERLAPPING synthetic fraud dataset.
    Deliberately avoids trivial separability / single-feature leakage:
    - Normal applications occasionally have blurry scans, slight name typos, or minor OCR variance.
    - Fraudulent applications include subtle cases (no explicit tamper flag, moderate ratios).
    """
    rows = []

    for _ in range(num_samples):
        is_fraud = 1 if random.random() < 0.22 else 0

        if not is_fraud:
            # Benign applications (mostly clean, ~15% noisy scans/typos/shared household bank)
            noisy = random.random() < 0.16
            ocr_sim = round(float(np.clip(np.random.normal(0.90 if not noisy else 0.74, 0.08), 0.45, 1.0)), 3)
            inc_ratio = round(float(np.clip(np.random.normal(1.02 if not noisy else 1.28, 0.18), 0.65, 2.2)), 2)
            marks_disc = round(float(np.clip(abs(np.random.normal(0.6 if not noisy else 3.2, 1.8)), 0.0, 12.0)), 2)
            dup_cert = 1 if random.random() < 0.94 else 2  # occasional re-upload mistake
            dup_bank = 1 if random.random() < 0.88 else 2  # siblings sharing household bank account
            name_score = round(float(np.clip(np.random.normal(0.93 if not noisy else 0.78, 0.09), 0.50, 1.0)), 3)
            tamper_flag = 1 if random.random() < 0.04 else 0  # occasional false positive from scanner artifacts
        else:
            # Fraudulent applications (mix of blatant & subtle fraud)
            subtle = random.random() < 0.42
            ocr_sim = round(float(np.clip(np.random.normal(0.76 if subtle else 0.56, 0.12), 0.25, 0.98)), 3)
            inc_ratio = round(float(np.clip(np.random.normal(1.45 if subtle else 2.25, 0.45), 0.90, 4.5)), 2)
            marks_disc = round(float(np.clip(abs(np.random.normal(4.8 if subtle else 11.5, 4.0)), 0.0, 28.0)), 2)
            dup_cert = random.choices([1, 2, 3, 4], weights=[0.42, 0.34, 0.16, 0.08])[0]
            dup_bank = random.choices([1, 2, 3, 4], weights=[0.38, 0.35, 0.18, 0.09])[0]
            name_score = round(float(np.clip(np.random.normal(0.77 if subtle else 0.58, 0.13), 0.30, 0.99)), 3)
            tamper_flag = 1 if random.random() < (0.18 if subtle else 0.52) else 0

        rows.append({
            'ocr_text_similarity': ocr_sim,
            'income_discrepancy_ratio': inc_ratio,
            'marks_discrepancy': marks_disc,
            'duplicate_cert_count': dup_cert,
            'duplicate_bank_count': dup_bank,
            'fuzzy_name_match_score': name_score,
            'certificate_tamper_flag': tamper_flag,
            'is_fraud': is_fraud
        })

    df = pd.DataFrame(rows)
    out_path = 'ml/data/scholarnest_fraud_detection_dataset.csv'
    df.to_csv(out_path, index=False)
    print(f'Generated {len(df)} fraud rows -> {out_path} (fraud rate: {df["is_fraud"].mean()*100:.1f}%)')
    return df


if __name__ == '__main__':
    os.makedirs('ml/data', exist_ok=True)
    generate_scholarship_dataset(15000)
    generate_fraud_dataset(10000)

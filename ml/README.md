# ScholarNest ML — Scholarship Recommender Only

To keep the portal focused and explainable for a college Web Technology Lab, **only one ML model** is kept: the **Scholarship Recommender** (`RandomForestClassifier`). Eligibility checking and merit list ranking use **plain deterministic rules**.

> **Synthetic Data Disclosure:** Training data (`ml/data/scholarnest_schemes_dataset.csv`) is **synthetically generated** from ScholarNest's fictional rules — not real student data.

## Retrain
```bash
python ml/scripts/generate_datasets.py
python ml/scripts/train_models.py
```

## Run Inference
```bash
python ml/scripts/predict_api.py '{"category":"General","gender":"female","stream":"STEM","education_level":"bachelors","marks_percent":84,"family_income":350000}'
```

Latest real metrics are saved in `ml/models/recommender_metrics.json`.

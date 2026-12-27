# ScholarNest ML — Scholarship Recommender Only

To keep the portal focused and explainable, **only one ML model** is kept: the **Scholarship Recommender** (`RandomForestClassifier`). Eligibility checking and merit list ranking use **plain deterministic rules**.

> **Synthetic Data Disclosure:** Training data (`ml/data/scholarnest_schemes_dataset.csv`) is **synthetically generated** from ScholarNest's fictional rules — not real student data.

## Latest Metrics (`ml/models/recommender_metrics.json`)
- **Test Accuracy:** `80.76%`
- **Weighted F1:** `0.8002`
- **5-Fold CV Accuracy:** `82.93%`

*(On cloud environments without Python/`scikit-learn`, such as Render's free Node tier, the backend automatically uses its built-in rule fallback.)*

## Retrain
```bash
python ml/scripts/generate_datasets.py
python ml/scripts/train_models.py
```

## Run Inference
```bash
python ml/scripts/predict_api.py '{"category":"General","gender":"female","stream":"STEM","education_level":"bachelors","marks_percent":84,"family_income":350000}'
```

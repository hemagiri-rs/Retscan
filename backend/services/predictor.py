"""
services/predictor.py
─────────────────────
Fake ML prediction service that simulates a trained DR
classification model.  Replace the body of `predict()` with
real model inference when your model is ready.
"""
import random
import json
from dataclasses import dataclass, field
from typing import Dict, Any


# ──────────────────────────────────────────────────────────────
# Stage → Risk mapping
# ──────────────────────────────────────────────────────────────
STAGE_RISK_MAP: Dict[str, str] = {
    "No DR":            "Low",
    "Mild DR":          "Moderate",
    "Moderate DR":      "Moderate",
    "Severe DR":        "High",
    "Proliferative DR": "Very High",
}

# Weighted probabilities (simulate realistic DR distribution)
STAGE_WEIGHTS = {
    "No DR":            40,
    "Mild DR":          25,
    "Moderate DR":      20,
    "Severe DR":        10,
    "Proliferative DR":  5,
}

# ──────────────────────────────────────────────────────────────
# Clinical content per stage
# ──────────────────────────────────────────────────────────────
CLINICAL_CONTENT: Dict[str, Dict[str, Any]] = {
    "No DR": {
        "frequency": "Annual eye examination",
        "dos": [
            "Maintain blood glucose within your target range (HbA1c < 7%)",
            "Attend annual dilated eye exams",
            "Exercise at least 30 minutes daily",
            "Follow a low-glycaemic diet rich in vegetables and fruit",
            "Monitor blood pressure (target < 130/80 mmHg)",
        ],
        "donts": [
            "Don't skip your diabetes medication",
            "Don't ignore any sudden changes in vision",
            "Don't smoke — it accelerates diabetic complications",
            "Don't miss your annual eye screening appointment",
        ],
        "sugar": (
            "Target HbA1c: < 7.0%.  Check fasting blood glucose daily "
            "(target 80–130 mg/dL).  Post-meal target: < 180 mg/dL."
        ),
    },
    "Mild DR": {
        "frequency": "Eye examination every 6 months",
        "dos": [
            "Schedule a follow-up eye exam within 6 months",
            "Intensify blood glucose management (HbA1c < 7%)",
            "Monitor blood pressure daily",
            "Report any new visual symptoms immediately",
            "Take all prescribed medications regularly",
        ],
        "donts": [
            "Don't delay follow-up appointments — early action matters",
            "Don't engage in high-impact exercise without medical clearance",
            "Don't smoke — it dramatically accelerates retinopathy",
            "Don't skip blood glucose monitoring",
        ],
        "sugar": (
            "Target HbA1c: < 7.0%.  Monitor blood glucose 3–4 times daily. "
            "Report readings above 200 mg/dL to your doctor promptly."
        ),
    },
    "Moderate DR": {
        "frequency": "Eye examination every 3–4 months",
        "dos": [
            "Consult an ophthalmologist urgently for detailed assessment",
            "Follow the full ophthalmologist treatment plan",
            "Strictly control blood glucose — consider an endocrinologist review",
            "Keep a daily log of blood glucose readings",
            "Attend all scheduled follow-up appointments without fail",
        ],
        "donts": [
            "Don't engage in strenuous physical activity without medical clearance",
            "Don't ignore sudden changes in vision or floaters",
            "Don't consume high-glycaemic foods",
            "Don't miss medication doses under any circumstances",
        ],
        "sugar": (
            "Urgent — HbA1c target: < 6.5%.  Monitor glucose 4–6 times daily. "
            "Consult your endocrinologist for an intensive management plan."
        ),
    },
    "Severe DR": {
        "frequency": "URGENT — Immediate specialist consultation required",
        "dos": [
            "URGENT: Contact a retinal specialist immediately",
            "Hospitalisation may be required for laser or injection treatment",
            "Maintain strict blood pressure control (< 120/80 mmHg)",
            "Complete bed rest if advised by your doctor",
            "Follow every instruction from your retinal specialist",
        ],
        "donts": [
            "Don't delay or postpone specialist consultation",
            "Don't exert yourself physically — avoid Valsalva manoeuvres",
            "Don't ignore even minor changes in vision — act immediately",
            "Don't consume any high-sugar foods",
        ],
        "sugar": (
            "CRITICAL — Maintain fasting blood glucose strictly at 80–130 mg/dL. "
            "Intensive insulin therapy is likely required.  Hospitalise if uncontrolled."
        ),
    },
    "Proliferative DR": {
        "frequency": "URGENT — Immediate hospital-based retinal care needed",
        "dos": [
            "EMERGENCY: Go to a retinal specialist or hospital today",
            "Pan-retinal photocoagulation (PRP) laser may be needed immediately",
            "Complete activity restriction — avoid bending or heavy lifting",
            "Monitor for vitreous haemorrhage symptoms (sudden dark curtain in vision)",
            "Take all eye drops and medications as prescribed — no gaps",
        ],
        "donts": [
            "Don't delay emergency treatment — every hour matters",
            "Don't perform any strenuous activity whatsoever",
            "Don't lie flat — sleep with head elevated 30–45°",
            "Don't consume any sugar or high-carbohydrate foods",
        ],
        "sugar": (
            "EMERGENCY — Blood glucose must be < 120 mg/dL at all times. "
            "Continuous glucose monitoring (CGM) strongly recommended.  "
            "ICU-level glycaemic management may be necessary."
        ),
    },
}


# ──────────────────────────────────────────────────────────────
# Result dataclass
# ──────────────────────────────────────────────────────────────
@dataclass
class PredictionResult:
    stage_name:             str
    risk_desc:              str
    confidence_score:       float
    eye_checkup_frequency:  str
    dos_and_donts:          str           # JSON-serialised list
    sugar_control_reminder: str


# ──────────────────────────────────────────────────────────────
# Public API
# ──────────────────────────────────────────────────────────────
def predict(image_path: str, eye_side: str) -> PredictionResult:
    """
    Simulate ML inference on a retinal fundus image.

    Parameters
    ----------
    image_path : str
        Path to the saved image (currently unused – swap with real
        model loading when available).
    eye_side : str
        "Left" or "Right".

    Returns
    -------
    PredictionResult
        All fields needed to create a Prediction + Report row.
    """
    stages   = list(STAGE_WEIGHTS.keys())
    weights  = list(STAGE_WEIGHTS.values())

    # Weighted random stage selection
    stage_name = random.choices(stages, weights=weights, k=1)[0]

    # Confidence between 78.0 and 97.5 (two decimal places)
    confidence = round(random.uniform(78.0, 97.5), 2)

    # Derive risk level
    risk_desc = STAGE_RISK_MAP[stage_name]

    # Clinical content
    content = CLINICAL_CONTENT[stage_name]
    all_items = [f"✓ {d}" for d in content["dos"]] + [f"✗ {d}" for d in content["donts"]]
    dos_and_donts_json = json.dumps(all_items, ensure_ascii=False)

    return PredictionResult(
        stage_name             = stage_name,
        risk_desc              = risk_desc,
        confidence_score       = confidence,
        eye_checkup_frequency  = content["frequency"],
        dos_and_donts          = dos_and_donts_json,
        sugar_control_reminder = content["sugar"],
    )

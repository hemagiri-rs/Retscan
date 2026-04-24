"""
routes/scan.py – Image upload + ML prediction + Report creation.

All three DB writes (RetinalImage, Prediction, Report) happen inside
a single transaction so the database stays consistent on failure.
"""
import os
import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session

from database import get_db
from models import Patient, RetinalImage, Prediction, Report, DRStage, RiskLevel
from schemas import ScanUploadResponse
from services.predictor import predict
from config import settings

router = APIRouter(prefix="/scan", tags=["Scan & Prediction"])

# Ensure upload dir exists at import time
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/tiff", "image/bmp", "image/webp"}
MAX_SIZE_MB   = 10


# ── POST /scan/upload ─────────────────────────────────────────
@router.post("/upload", response_model=ScanUploadResponse, status_code=201)
async def upload_scan(
    patient_id: int      = Form(..., description="Patient P_ID"),
    eye_side:   str      = Form(..., description="'Left' or 'Right'"),
    file:       UploadFile = File(..., description="Retinal fundus image"),
    db:         Session  = Depends(get_db),
):
    # ── Validate patient exists ──────────────────────────────
    patient = db.query(Patient).filter(Patient.P_ID == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found.")

    # ── Validate eye_side ────────────────────────────────────
    eye_side = eye_side.strip().title()  # normalise → "Left" | "Right"
    if eye_side not in ("Left", "Right"):
        raise HTTPException(status_code=422, detail="eye_side must be 'Left' or 'Right'.")

    # ── Validate file type & size ────────────────────────────
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{file.content_type}'. Use JPEG/PNG/TIFF.",
        )

    contents = await file.read()
    if len(contents) > MAX_SIZE_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {MAX_SIZE_MB} MB limit.")

    # ── Save image to disk ───────────────────────────────────
    ext       = os.path.splitext(file.filename or "image.jpg")[1] or ".jpg"
    filename  = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(settings.UPLOAD_DIR, filename)

    with open(save_path, "wb") as f_out:
        f_out.write(contents)

    # ── Run ML prediction ────────────────────────────────────
    pred_result = predict(save_path, eye_side)

    # ── Resolve stage & risk from DB ─────────────────────────
    stage = db.query(DRStage).filter(DRStage.stage_name == pred_result.stage_name).first()
    risk  = db.query(RiskLevel).filter(RiskLevel.risk_desc == pred_result.risk_desc).first()

    if not stage:
        raise HTTPException(status_code=500, detail=f"DR stage '{pred_result.stage_name}' not seeded in DB.")
    if not risk:
        raise HTTPException(status_code=500, detail=f"Risk level '{pred_result.risk_desc}' not seeded in DB.")

    # ── Persist in one transaction ───────────────────────────
    now = datetime.utcnow()
    try:
        img_record = RetinalImage(
            P_ID        = patient_id,
            image_path  = save_path,
            eye_side    = eye_side,
            uploaded_at = now,
        )
        db.add(img_record)
        db.flush()  # get img_id without committing

        pred_record = Prediction(
            img_id           = img_record.img_id,
            stage_id         = stage.stage_id,
            risk_id          = risk.risk_id,
            confidence_score = pred_result.confidence_score,
            predicted_at     = now,
        )
        db.add(pred_record)
        db.flush()  # get prediction_id

        report_record = Report(
            patient_id             = patient_id,
            prediction_id          = pred_record.prediction_id,
            generated_date         = now,
            eye_checkup_frequency  = pred_result.eye_checkup_frequency,
            dos_and_donts          = pred_result.dos_and_donts,
            sugar_control_reminder = pred_result.sugar_control_reminder,
        )
        db.add(report_record)
        db.commit()
        db.refresh(report_record)

    except Exception as exc:
        db.rollback()
        # Clean up saved file on transaction failure
        if os.path.exists(save_path):
            os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"Database error: {exc}")

    return ScanUploadResponse(
        message                = "Retinal scan analysed successfully.",
        report_id              = report_record.report_id,
        prediction_id          = pred_record.prediction_id,
        img_id                 = img_record.img_id,
        patient_id             = patient_id,
        eye_side               = eye_side,
        stage_name             = stage.stage_name,
        stage_description      = stage.stage_description or "",
        risk_desc              = risk.risk_desc,
        color_code             = risk.color_code or "blue",
        confidence_score       = pred_result.confidence_score,
        predicted_at           = now,
        eye_checkup_frequency  = pred_result.eye_checkup_frequency,
        dos_and_donts          = pred_result.dos_and_donts,
        sugar_control_reminder = pred_result.sugar_control_reminder,
    )

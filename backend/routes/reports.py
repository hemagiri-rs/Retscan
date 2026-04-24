"""
routes/reports.py – List all reports for a patient, get single report,
                    and the aggregated dashboard endpoint.
"""
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models import Patient, Report, Prediction, RetinalImage, DRStage, RiskLevel
from schemas import ReportSummary, ReportDetail, DashboardResponse

router = APIRouter(tags=["Reports & Dashboard"])


# ── helpers ───────────────────────────────────────────────────

def _build_summary(report: Report) -> dict:
    pred  = report.prediction
    stage = pred.stage
    risk  = pred.risk
    img   = pred.image
    return {
        "report_id":             report.report_id,
        "patient_id":            report.patient_id,
        "prediction_id":         report.prediction_id,
        "generated_date":        report.generated_date,
        "eye_checkup_frequency": report.eye_checkup_frequency,
        "eye_side":              img.eye_side,
        "stage_name":            stage.stage_name,
        "risk_desc":             risk.risk_desc,
        "color_code":            risk.color_code or "blue",
        "confidence_score":      pred.confidence_score,
    }


def _load_reports(patient_id: int, db: Session, limit: int | None = None):
    q = (
        db.query(Report)
        .filter(Report.patient_id == patient_id)
        .options(
            joinedload(Report.prediction)
            .joinedload(Prediction.stage),
            joinedload(Report.prediction)
            .joinedload(Prediction.risk),
            joinedload(Report.prediction)
            .joinedload(Prediction.image),
        )
        .order_by(Report.generated_date.desc())
    )
    if limit:
        q = q.limit(limit)
    return q.all()


# ── GET /reports/{patient_id} ─────────────────────────────────
@router.get("/reports/{patient_id}", response_model=List[ReportSummary])
def get_patient_reports(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.P_ID == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found.")

    reports = _load_reports(patient_id, db)
    return [ReportSummary(**_build_summary(r)) for r in reports]


# ── GET /report/{report_id} ───────────────────────────────────
@router.get("/report/{report_id}", response_model=ReportDetail)
def get_report_detail(report_id: int, db: Session = Depends(get_db)):
    report = (
        db.query(Report)
        .filter(Report.report_id == report_id)
        .options(
            joinedload(Report.patient),
            joinedload(Report.prediction).joinedload(Prediction.stage),
            joinedload(Report.prediction).joinedload(Prediction.risk),
            joinedload(Report.prediction).joinedload(Prediction.image),
        )
        .first()
    )
    if not report:
        raise HTTPException(status_code=404, detail=f"Report {report_id} not found.")

    pred    = report.prediction
    patient = report.patient

    return ReportDetail(
        **_build_summary(report),
        image_path              = pred.image.image_path,
        uploaded_at             = pred.image.uploaded_at,
        stage_description       = pred.stage.stage_description,
        progress_info           = pred.stage.progress_info,
        dos_and_donts           = report.dos_and_donts,
        sugar_control_reminder  = report.sugar_control_reminder,
        patient_first_name      = patient.First_Name,
        patient_last_name       = patient.Last_Name,
        patient_email           = patient.Email,
        patient_dob             = patient.DOB,
        patient_gender          = patient.Gender,
    )


# ── GET /dashboard/{patient_id} ───────────────────────────────
@router.get("/dashboard/{patient_id}", response_model=DashboardResponse)
def get_dashboard(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.P_ID == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found.")

    all_reports = _load_reports(patient_id, db)
    total_scans = len(all_reports)

    last_scan_date   = None
    current_stage    = None
    current_risk     = None
    risk_color       = None

    if all_reports:
        latest         = all_reports[0]
        last_scan_date = latest.generated_date
        current_stage  = latest.prediction.stage.stage_name
        current_risk   = latest.prediction.risk.risk_desc
        risk_color     = latest.prediction.risk.color_code

    recent = [ReportSummary(**_build_summary(r)) for r in all_reports[:3]]

    return DashboardResponse(
        patient_id    = patient_id,
        patient_name  = f"{patient.First_Name} {patient.Last_Name}",
        total_scans   = total_scans,
        last_scan_date= last_scan_date,
        current_stage = current_stage,
        current_risk  = current_risk,
        risk_color    = risk_color,
        recent_reports= recent,
    )

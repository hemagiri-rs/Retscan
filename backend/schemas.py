"""
schemas.py – Pydantic v2 schemas for request/response validation.
"""
from __future__ import annotations
from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, field_validator


# ══════════════════════════════════════════════════════════════
# ── AUTH ──────────────────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class RegisterRequest(BaseModel):
    First_Name:   str
    Last_Name:    str
    Email:        EmailStr
    Phone_Number: Optional[str] = None
    DOB:          Optional[date] = None
    Gender:       Optional[str] = None
    Password:     str


class LoginRequest(BaseModel):
    Email:    EmailStr
    Password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    patient_id:   int
    patient_name: str


# ══════════════════════════════════════════════════════════════
# ── PATIENT ───────────────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class PatientOut(BaseModel):
    P_ID:         int
    First_Name:   str
    Last_Name:    str
    Email:        str
    Phone_Number: Optional[str]
    DOB:          Optional[date]
    Gender:       Optional[str]

    model_config = {"from_attributes": True}


class PatientUpdate(BaseModel):
    First_Name:   Optional[str] = None
    Last_Name:    Optional[str] = None
    Phone_Number: Optional[str] = None
    DOB:          Optional[date] = None
    Gender:       Optional[str] = None


# ══════════════════════════════════════════════════════════════
# ── DR STAGE & RISK ───────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class DRStageOut(BaseModel):
    stage_id:          int
    stage_name:        str
    stage_description: Optional[str]
    progress_info:     Optional[str]

    model_config = {"from_attributes": True}


class RiskLevelOut(BaseModel):
    risk_id:    int
    risk_desc:  str
    color_code: Optional[str]

    model_config = {"from_attributes": True}


# ══════════════════════════════════════════════════════════════
# ── SCAN / PREDICTION ─────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class ScanUploadResponse(BaseModel):
    """Returned immediately after POST /scan/upload"""
    message:          str
    report_id:        int
    prediction_id:    int
    img_id:           int
    patient_id:       int
    eye_side:         str
    stage_name:       str
    stage_description:str
    risk_desc:        str
    color_code:       str
    confidence_score: float
    predicted_at:     datetime
    eye_checkup_frequency:  str
    dos_and_donts:          str
    sugar_control_reminder: str


# ══════════════════════════════════════════════════════════════
# ── REPORTS ───────────────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class ReportSummary(BaseModel):
    report_id:              int
    patient_id:             int
    prediction_id:          int
    generated_date:         datetime
    eye_checkup_frequency:  str
    eye_side:               str
    stage_name:             str
    risk_desc:              str
    color_code:             str
    confidence_score:       float

    model_config = {"from_attributes": True}


class ReportDetail(ReportSummary):
    """Full report – includes image path, descriptions, dos/don'ts"""
    image_path:             str
    uploaded_at:            datetime
    stage_description:      Optional[str]
    progress_info:          Optional[str]
    dos_and_donts:          str
    sugar_control_reminder: str
    # Patient info
    patient_first_name:     str
    patient_last_name:      str
    patient_email:          str
    patient_dob:            Optional[date]
    patient_gender:         Optional[str]


# ══════════════════════════════════════════════════════════════
# ── DASHBOARD ────────────────────────────────────────────────
# ══════════════════════════════════════════════════════════════

class DashboardResponse(BaseModel):
    patient_id:       int
    patient_name:     str
    total_scans:      int
    last_scan_date:   Optional[datetime]
    current_stage:    Optional[str]
    current_risk:     Optional[str]
    risk_color:       Optional[str]
    recent_reports:   List[ReportSummary]

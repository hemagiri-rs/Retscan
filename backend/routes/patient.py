"""
routes/patient.py – Get and update patient profile.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from models import Patient
from schemas import PatientOut, PatientUpdate

router = APIRouter(prefix="/patient", tags=["Patient"])


def _get_or_404(patient_id: int, db: Session) -> Patient:
    p = db.query(Patient).filter(Patient.P_ID == patient_id).first()
    if not p:
        raise HTTPException(status_code=404, detail=f"Patient {patient_id} not found.")
    return p


# ── GET /patient/{patient_id} ─────────────────────────────────
@router.get("/{patient_id}", response_model=PatientOut)
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    return _get_or_404(patient_id, db)


# ── PUT /patient/{patient_id} ─────────────────────────────────
@router.put("/{patient_id}", response_model=PatientOut)
def update_patient(patient_id: int, body: PatientUpdate, db: Session = Depends(get_db)):
    patient = _get_or_404(patient_id, db)

    update_data = body.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(patient, field, value)

    db.commit()
    db.refresh(patient)
    return patient

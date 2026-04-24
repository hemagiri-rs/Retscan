"""
routes/auth.py – Patient registration and login.
"""
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import jwt

from database import get_db
from models import Patient
from schemas import RegisterRequest, LoginRequest, TokenResponse, PatientOut
from config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")


def _hash(password: str) -> str:
    return pwd_ctx.hash(password)


def _verify(plain: str, hashed: str) -> bool:
    return pwd_ctx.verify(plain, hashed)


def _create_token(patient_id: int, name: str) -> str:
    expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {"sub": str(patient_id), "name": name, "exp": expire}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


# ── POST /auth/register ───────────────────────────────────────
@router.post("/register", response_model=TokenResponse, status_code=201)
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    # Check duplicate email
    existing = db.query(Patient).filter(Patient.Email == body.Email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A patient with this email already exists.",
        )

    patient = Patient(
        First_Name   = body.First_Name,
        Last_Name    = body.Last_Name,
        Email        = body.Email,
        Phone_Number = body.Phone_Number,
        DOB          = body.DOB,
        Gender       = body.Gender,
        Password     = _hash(body.Password),
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)

    token = _create_token(patient.P_ID, f"{patient.First_Name} {patient.Last_Name}")
    return TokenResponse(
        access_token = token,
        patient_id   = patient.P_ID,
        patient_name = f"{patient.First_Name} {patient.Last_Name}",
    )


# ── POST /auth/login ──────────────────────────────────────────
@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    patient = db.query(Patient).filter(Patient.Email == body.Email).first()
    if not patient or not _verify(body.Password, patient.Password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = _create_token(patient.P_ID, f"{patient.First_Name} {patient.Last_Name}")
    return TokenResponse(
        access_token = token,
        patient_id   = patient.P_ID,
        patient_name = f"{patient.First_Name} {patient.Last_Name}",
    )

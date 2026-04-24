"""
models.py – SQLAlchemy ORM models (exact schema from spec).
"""
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Text,
    Date, DateTime, ForeignKey, Boolean
)
from sqlalchemy.orm import relationship
from database import Base


# ──────────────────────────────────────────────────────────────
# 1. Patient
# ──────────────────────────────────────────────────────────────
class Patient(Base):
    __tablename__ = "Patient"

    P_ID         = Column(Integer, primary_key=True, autoincrement=True, index=True)
    First_Name   = Column(String(100), nullable=False)
    Last_Name    = Column(String(100), nullable=False)
    Email        = Column(String(255), unique=True, nullable=False, index=True)
    Phone_Number = Column(String(20))
    DOB          = Column(Date)
    Gender       = Column(String(20))
    Password     = Column(String(255), nullable=False)  # bcrypt hash

    # relationships
    images   = relationship("RetinalImage", back_populates="patient")
    reports  = relationship("Report",       back_populates="patient")


# ──────────────────────────────────────────────────────────────
# 2. Retinal_Image
# ──────────────────────────────────────────────────────────────
class RetinalImage(Base):
    __tablename__ = "Retinal_Image"

    img_id      = Column(Integer, primary_key=True, autoincrement=True, index=True)
    P_ID        = Column(Integer, ForeignKey("Patient.P_ID"), nullable=False)
    image_path  = Column(String(500), nullable=False)
    eye_side    = Column(String(10), nullable=False)          # "Left" | "Right"
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # relationships
    patient     = relationship("Patient",    back_populates="images")
    prediction  = relationship("Prediction", back_populates="image", uselist=False)


# ──────────────────────────────────────────────────────────────
# 3. DR_Stage
# ──────────────────────────────────────────────────────────────
class DRStage(Base):
    __tablename__ = "DR_Stage"

    stage_id          = Column(Integer, primary_key=True, index=True)
    stage_name        = Column(String(100), nullable=False, unique=True)
    stage_description = Column(Text)
    progress_info     = Column(Text)

    predictions = relationship("Prediction", back_populates="stage")


# ──────────────────────────────────────────────────────────────
# 4. Risk_Level
# ──────────────────────────────────────────────────────────────
class RiskLevel(Base):
    __tablename__ = "Risk_Level"

    risk_id    = Column(Integer, primary_key=True, index=True)
    risk_desc  = Column(String(100), nullable=False, unique=True)
    color_code = Column(String(30))                            # "green"|"yellow"|"orange"|"red"

    predictions = relationship("Prediction", back_populates="risk")


# ──────────────────────────────────────────────────────────────
# 5. Prediction
# ──────────────────────────────────────────────────────────────
class Prediction(Base):
    __tablename__ = "Prediction"

    prediction_id    = Column(Integer, primary_key=True, autoincrement=True, index=True)
    img_id           = Column(Integer, ForeignKey("Retinal_Image.img_id"), nullable=False, unique=True)
    stage_id         = Column(Integer, ForeignKey("DR_Stage.stage_id"),    nullable=False)
    risk_id          = Column(Integer, ForeignKey("Risk_Level.risk_id"),   nullable=False)
    confidence_score = Column(Float,   nullable=False)
    predicted_at     = Column(DateTime, default=datetime.utcnow)

    # relationships
    image   = relationship("RetinalImage", back_populates="prediction")
    stage   = relationship("DRStage",      back_populates="predictions")
    risk    = relationship("RiskLevel",    back_populates="predictions")
    report  = relationship("Report",       back_populates="prediction", uselist=False)


# ──────────────────────────────────────────────────────────────
# 6. Report
# ──────────────────────────────────────────────────────────────
class Report(Base):
    __tablename__ = "Report"

    report_id               = Column(Integer, primary_key=True, autoincrement=True, index=True)
    patient_id              = Column(Integer, ForeignKey("Patient.P_ID"),          nullable=False)
    prediction_id           = Column(Integer, ForeignKey("Prediction.prediction_id"), nullable=False, unique=True)
    generated_date          = Column(DateTime, default=datetime.utcnow)
    eye_checkup_frequency   = Column(String(200))
    dos_and_donts           = Column(Text)
    sugar_control_reminder  = Column(Text)

    # relationships
    patient    = relationship("Patient",    back_populates="reports")
    prediction = relationship("Prediction", back_populates="report")

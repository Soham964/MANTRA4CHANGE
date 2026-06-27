import uuid
from typing import Optional

from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, Numeric, JSON, Index, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.base import Base
from sqlalchemy.sql import func

class District(Base):
    __tablename__ = "districts"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, unique=True, nullable=False, index=True)
    region = Column(String, nullable=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), index=True)

    schools = relationship('School', back_populates='district', passive_deletes='all')

class School(Base):
    __tablename__ = "schools"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    synthetic_code = Column(String, unique=True, nullable=False, index=True)
    name = Column(String, nullable=False, index=True)
    district_id = Column(UUID(as_uuid=True), ForeignKey("districts.id", ondelete='SET NULL'), nullable=True, index=True)
    block_details = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), index=True)

    district = relationship('District', back_populates='schools')
    reports = relationship('MonthlyPBLReport', back_populates='school', cascade='all, delete-orphan')

class MonthlyPBLReport(Base):
    __tablename__ = "monthly_pbl_reports"
    __table_args__ = (
        UniqueConstraint('school_id', 'reporting_month', name='uq_monthly_reports_school_month'),
    )
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    school_id = Column(UUID(as_uuid=True), ForeignKey("schools.id", ondelete='CASCADE'), nullable=False, index=True)
    reporting_month = Column(String, nullable=False, index=True)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    pbl_conducted = Column(Boolean, default=False)
    evidence_submitted = Column(Boolean, default=False)
    classes = Column(String, nullable=True)
    subject = Column(String, nullable=True)
    enrollment_class_6 = Column(Integer)
    attendance_science_6 = Column(Integer)
    attendance_math_6 = Column(Integer)
    enrollment_class_7 = Column(Integer)
    attendance_science_7 = Column(Integer)
    attendance_math_7 = Column(Integer)
    enrollment_class_8 = Column(Integer)
    attendance_science_8 = Column(Integer)
    attendance_math_8 = Column(Integer)
    derived_total_enrollment = Column(Integer)
    derived_total_attendance = Column(Integer)
    derived_attendance_rate = Column(Numeric(5,4))
    risk_status = Column(String, nullable=True, index=True)
    source_file = Column(String, nullable=True)
    source_hash = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), index=True)

    school = relationship('School', back_populates='reports')


# additional indexes
Index('ix_monthly_reports_school_month', MonthlyPBLReport.school_id, MonthlyPBLReport.reporting_month)
Index('ix_monthly_reports_risk_status', MonthlyPBLReport.risk_status)

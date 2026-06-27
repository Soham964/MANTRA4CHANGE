import uuid
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, JSON, Numeric, Text, Index
from sqlalchemy.dialects.postgresql import UUID
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

class GrantProfile(Base):
    __tablename__ = 'grant_profiles'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    grant_code = Column(String, unique=True, nullable=False, index=True)
    grant_name = Column(String, nullable=False)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    budget = Column(Numeric(14,2), nullable=True)
    currency = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    performances = relationship('GrantPerformance', back_populates='grant', cascade='all, delete-orphan')
    materials = relationship('GrantReportMaterial', back_populates='grant', cascade='all, delete-orphan')

class GrantPerformance(Base):
    __tablename__ = 'grant_performances'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    grant_id = Column(UUID(as_uuid=True), ForeignKey('grant_profiles.id'), nullable=False, index=True)
    reporting_month = Column(String, nullable=False, index=True)
    indicator = Column(String, nullable=False)
    value = Column(Numeric(12,4), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    grant = relationship('GrantProfile', back_populates='performances')

class GrantReportMaterial(Base):
    __tablename__ = 'grant_report_materials'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    grant_id = Column(UUID(as_uuid=True), ForeignKey('grant_profiles.id'), nullable=False, index=True)
    material_type = Column(String, nullable=False)
    reference = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    grant = relationship('GrantProfile', back_populates='materials')


Index('ix_grant_profiles_code', GrantProfile.grant_code)
Index('ix_grant_performances_grant_month', GrantPerformance.grant_id, GrantPerformance.reporting_month)
Index('ix_grant_report_materials_grant', GrantReportMaterial.grant_id)

import uuid
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, JSON, Text, Index
from sqlalchemy.dialects.postgresql import UUID
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

class EvidenceAsset(Base):
    __tablename__ = 'evidence_assets'
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    school_id = Column(UUID(as_uuid=True), ForeignKey('schools.id'), nullable=True, index=True)
    grant_id = Column(UUID(as_uuid=True), ForeignKey('grant_profiles.id'), nullable=True, index=True)
    evidence_key = Column(String, nullable=False, index=True)
    media_path = Column(String, nullable=True)
    metadata_json = Column('metadata', JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)

    school = relationship('School')
    grant = relationship('GrantProfile')


Index('ix_evidence_assets_key', EvidenceAsset.evidence_key)
Index('ix_evidence_assets_school', EvidenceAsset.school_id)

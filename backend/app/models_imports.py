import uuid
from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, JSON, Text, Index
from sqlalchemy.dialects.postgresql import UUID
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Enum
import enum

class ImportStatus(enum.Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"

class ImportJob(Base):
    __tablename__ = "import_jobs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filename = Column(String, nullable=False)
    file_type = Column(String, nullable=False)
    content_type = Column(String, nullable=False)
    source_hash = Column(String, nullable=True)
    status = Column(Enum(ImportStatus), default=ImportStatus.PENDING, nullable=False, index=True)
    total_rows = Column(Integer, default=0)
    imported_rows = Column(Integer, default=0)
    rejected_rows = Column(Integer, default=0)
    meta = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    started_at = Column(DateTime(timezone=True), nullable=True)
    finished_at = Column(DateTime(timezone=True), nullable=True)

class ImportJobLog(Base):
    __tablename__ = "import_job_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    import_job_id = Column(UUID(as_uuid=True), ForeignKey("import_jobs.id"), nullable=False, index=True)
    level = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    row_number = Column(Integer, nullable=True)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

Index('ix_import_job_logs_job', ImportJobLog.import_job_id)

class ImportFailure(Base):
    __tablename__ = "import_failures"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    import_job_id = Column(UUID(as_uuid=True), ForeignKey("import_jobs.id"), nullable=False, index=True)
    row_number = Column(Integer, nullable=True)
    reason = Column(Text, nullable=False)
    payload = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

Index('ix_import_failures_job', ImportFailure.import_job_id)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    actor = Column(String, nullable=True)
    action = Column(String, nullable=False)
    details = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

Index('ix_audit_logs_actor', AuditLog.actor)

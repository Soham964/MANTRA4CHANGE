from sqlalchemy import insert
from sqlalchemy.orm import Session
from app.models_imports import ImportJobLog, ImportFailure, AuditLog
from typing import Dict


def log_job(db: Session, job_id, level: str, message: str, row_number: int | None = None, details: Dict | None = None):
    stmt = insert(ImportJobLog.__table__).values(
        import_job_id=job_id,
        level=level,
        message=message,
        row_number=row_number,
        details=details or {},
    )
    db.execute(stmt)
    db.commit()


def record_failure(db: Session, job_id, row_number: int | None, reason: str, payload: Dict | None = None):
    stmt = insert(ImportFailure.__table__).values(
        import_job_id=job_id,
        row_number=row_number,
        reason=reason,
        payload=payload or {},
    )
    db.execute(stmt)
    db.commit()


def audit_event(db: Session, action: str, details: Dict | None = None, actor: str | None = None):
    stmt = insert(AuditLog.__table__).values(
        actor=actor,
        action=action,
        details=details or {},
    )
    db.execute(stmt)
    db.commit()

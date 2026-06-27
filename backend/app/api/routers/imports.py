from fastapi import APIRouter, UploadFile, File, BackgroundTasks, Depends, HTTPException
from typing import List
from uuid import UUID
from sqlalchemy.orm import Session
from app.db.session import get_db, SessionLocal
from app.services.import_service import compute_file_hash_bytes, run_import_job
from app.models_imports import ImportJob
from sqlalchemy import insert, select, update, text
import io
from app.services.logging_utils import log_job, audit_event

router = APIRouter()


@router.post('/upload')
async def upload_import(files: List[UploadFile] = File(...), background_tasks: BackgroundTasks = None, db: Session = Depends(get_db)):
    if not files:
        raise HTTPException(status_code=400, detail='no files uploaded')

    created_jobs: List[str] = []
    for f in files:
        if not f.filename.lower().endswith('.csv'):
            raise HTTPException(status_code=400, detail=f'unsupported file type: {f.filename}')
        content = await f.read()
        if not content:
            raise HTTPException(status_code=400, detail=f'empty file: {f.filename}')
        file_hash = compute_file_hash_bytes(content)
        # create import job
        stmt = insert(ImportJob.__table__).values(
            filename=f.filename,
            file_type='csv',
            content_type=f.content_type or 'text/csv',
            source_hash=file_hash,
            status='PENDING'
        ).returning(ImportJob.__table__.c.id)
        res = db.execute(stmt)
        job_id = res.scalar()
        db.commit()
        created_jobs.append(str(job_id))
        # schedule background task with in-memory bytes
        background_tasks.add_task(run_import_job, job_id, [{'filename': f.filename, 'content': content}])
        log_job(db, job_id, 'INFO', f'enqueued file {f.filename}')
        audit_event(db, 'import_upload_enqueued', {'job_id': str(job_id), 'filename': f.filename})

    return {'job_ids': created_jobs}


@router.get('/jobs')
def list_jobs(db: Session = Depends(get_db)):
    res = db.execute(select(ImportJob)).scalars().all()
    return [{'id': str(r.id), 'filename': r.filename, 'status': r.status, 'created_at': r.created_at} for r in res]


@router.get('/jobs/{job_id}')
def get_job(job_id: UUID, db: Session = Depends(get_db)):
    r = db.execute(select(ImportJob).where(ImportJob.__table__.c.id == job_id)).scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=404, detail='job not found')
    return {k: getattr(r, k) for k in ['id','filename','status','total_rows','imported_rows','rejected_rows','created_at','started_at','finished_at','meta']}


@router.get('/jobs/{job_id}/logs')
def get_job_logs(job_id: UUID, db: Session = Depends(get_db)):
    rows = db.execute(text('SELECT id, level, message, row_number, details, created_at FROM import_job_logs WHERE import_job_id = :id ORDER BY created_at'), {'id': str(job_id)}).fetchall()
    return [{'id': str(r[0]), 'level': r[1], 'message': r[2], 'row_number': r[3], 'details': r[4], 'created_at': r[5].isoformat() if r[5] else None} for r in rows]

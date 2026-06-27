import time
import hashlib
import io
from typing import List, Dict, Any
import pandas as pd
from sqlalchemy.orm import Session
from app.models_imports import ImportJob, ImportJobLog, ImportFailure, ImportStatus
from app.db.session import SessionLocal
from sqlalchemy import insert
from app.models import District, School, MonthlyPBLReport
from app.models_grants import GrantProfile, GrantPerformance, GrantReportMaterial
from app.models_evidence import EvidenceAsset
from app.services.validators import validate_required_columns, coerce_types
from app.services.chunk_utils import chunk_iterable
from app.services.logging_utils import log_job, record_failure, audit_event
from app.services.grant_processors import process_grant_files
from app.services.evidence_processors import process_evidence_index
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy import text

CHUNK_SIZE = 5000


def compute_file_hash_bytes(data: bytes) -> str:
    h = hashlib.sha256()
    h.update(data)
    return h.hexdigest()


def validate_schema(df: pd.DataFrame, expected_columns: List[str]) -> List[str]:
    missing = [c for c in expected_columns if c not in df.columns]
    return missing


# logging and failures are provided by app.services.logging_utils


def process_monthly_pbl_stream(db: Session, job_id, file_bytes: bytes, filename: str):
    start = time.time()
    source_hash = compute_file_hash_bytes(file_bytes)
    total = 0
    imported = 0
    rejected = 0

    # Map real CSV survey headers → internal short names
    COLUMN_MAP = {
        "Reporting Month":                    "reporting_month",
        "What is the name of your school?":   "school_name",
        "What is your school's synthetic school code?": "synthetic_code",
        "What is the name of your district?": "district_name",
        "Block Details":                      "block_details",
        "Was the PBL project conducted in your school this month?":  "pbl_conducted",
        "Was evidence submitted for the completed PBL project?":     "evidence_submitted",
        "In which class/classes did you conduct the PBL project?":   "classes",
        "Which subject do you teach?":        "subject",
        "Total number of students enrolled in Class 6, including all sections":                                                                          "enrollment_class_6",
        "Average student attendance during the Class 6 PBL Science session. If you did not teach Science in Class 6, enter 0.":                         "attendance_science_6",
        "Average student attendance during the Class 6 PBL Math session. If you did not teach Math in Class 6, enter 0.":                               "attendance_math_6",
        "Total number of students enrolled in Class 7, including all sections":                                                                          "enrollment_class_7",
        "Average student attendance during the Class 7 PBL Science session. If you did not teach Science in Class 7, enter 0.":                         "attendance_science_7",
        "Average student attendance during the Class 7 PBL Math session. If you did not teach Math in Class 7, enter 0.":                               "attendance_math_7",
        "Total number of students enrolled in Class 8, including all sections":                                                                          "enrollment_class_8",
        "Average student attendance during the Class 8 PBL Science session. If you did not teach Science in Class 8, enter 0.":                         "attendance_science_8",
        "Average student attendance during the Class 8 PBL Math session. If you did not teach Math in Class 8, enter 0.":                               "attendance_math_8",
        "Derived: Total enrollment across Classes 6-8":                        "derived_total_enrollment",
        "Derived: Total attendance across PBL Science and Math sessions":       "derived_total_attendance",
        "Derived: Overall PBL attendance rate":                                "derived_attendance_rate",
        "Derived: Risk status":                                                "risk_status",
    }

    required = [
        'synthetic_code', 'school_name', 'reporting_month',
        'pbl_conducted', 'evidence_submitted',
        'enrollment_class_6', 'attendance_science_6', 'attendance_math_6',
        'enrollment_class_7', 'attendance_science_7', 'attendance_math_7',
        'enrollment_class_8', 'attendance_science_8', 'attendance_math_8',
    ]

    df_iter = pd.read_csv(io.BytesIO(file_bytes), chunksize=CHUNK_SIZE)

    for chunk in df_iter:
        # Strip whitespace from column names
        chunk.columns = [c.strip() for c in chunk.columns]
        
        # Log original columns for debugging
        original_cols = list(chunk.columns)
        log_job(db, job_id, 'INFO', f'CSV has {len(original_cols)} columns')
        
        # Rename survey headers → short names (rename only what exists)
        chunk = chunk.rename(columns={k: v for k, v in COLUMN_MAP.items() if k in chunk.columns})
        total += len(chunk)
        
        # Log mapped columns for debugging
        mapped_cols = list(chunk.columns)
        log_job(db, job_id, 'INFO', f'After mapping: {len(mapped_cols)} columns')

        missing = [c for c in required if c not in chunk.columns]
        if missing:
            # Log first 5 original columns to help diagnose
            sample_orig = original_cols[:5]
            record_failure(db, job_id, None, f"missing columns after mapping: {missing}", 
                          payload={'missing': missing, 'sample_original_columns': sample_orig})
            rejected += len(chunk)
            continue

        chunk = chunk.astype(object).where(pd.notna(chunk), None)

        # ── Upsert districts ───────────────────────────────────────────
        district_names = []
        if 'district_name' in chunk.columns:
            district_names = chunk['district_name'].dropna().unique().tolist()
        for dname in district_names:
            dname = str(dname).strip()
            if dname:
                # Use SQLAlchemy insert to get proper defaults
                stmt = pg_insert(District.__table__).values(name=dname)
                stmt = stmt.on_conflict_do_nothing(index_elements=['name'])
                db.execute(stmt)
        db.commit()

        # Build district name → id map
        district_map = {}
        if district_names:
            dist_rows = db.execute(
                text("SELECT id, name FROM districts WHERE name = ANY(:names)"),
                {'names': district_names}
            ).mappings().all()
            district_map = {r['name']: r['id'] for r in dist_rows}

        # ── Upsert schools ─────────────────────────────────────────────
        school_rows = []
        for _, r in chunk.iterrows():
            code = str(r['synthetic_code']).strip() if r['synthetic_code'] else None
            if not code:
                continue
            dname = str(r.get('district_name', '')).strip()
            district_id = district_map.get(dname)
            block = r.get('block_details')
            school_rows.append({
                'synthetic_code': code,
                'name': str(r['school_name']).strip() if r['school_name'] else 'Unknown',
                'district_id': district_id,
                'block_details': str(block).strip() if block else None,
            })
        if school_rows:
            stmt = pg_insert(School.__table__).values(school_rows)
            stmt = stmt.on_conflict_do_update(
                index_elements=['synthetic_code'],
                set_={'name': stmt.excluded.name, 'district_id': stmt.excluded.district_id,
                      'block_details': stmt.excluded.block_details}
            )
            db.execute(stmt)
            db.commit()

        # Build synthetic_code → school_id map
        codes = [str(r['synthetic_code']).strip() for _, r in chunk.iterrows() if r['synthetic_code']]
        school_rows_db = db.execute(
            text("SELECT id, synthetic_code FROM schools WHERE synthetic_code = ANY(:codes)"),
            {'codes': codes}
        ).mappings().all()
        code_map = {r['synthetic_code']: r['id'] for r in school_rows_db}

        # ── Build report rows ──────────────────────────────────────────
        report_rows = []
        for idx, r in chunk.reset_index(drop=True).iterrows():
            code = str(r['synthetic_code']).strip() if r['synthetic_code'] else None
            school_id = code_map.get(code)
            if not school_id:
                record_failure(db, job_id, idx, 'school not found after upsert', payload={'synthetic_code': code})
                rejected += 1
                continue
            try:
                def safe_int(v):
                    try:
                        return int(float(v)) if v is not None else None
                    except (ValueError, TypeError):
                        return None

                def safe_float(v):
                    try:
                        return float(v) if v is not None else None
                    except (ValueError, TypeError):
                        return None

                pbl = r.get('pbl_conducted')
                ev  = r.get('evidence_submitted')
                report_rows.append({
                    'school_id':           school_id,
                    'reporting_month':     str(r['reporting_month']).strip(),
                    'pbl_conducted':       str(pbl).strip().lower() in ('yes', 'true', '1') if pbl else False,
                    'evidence_submitted':  str(ev).strip().lower()  in ('yes', 'true', '1') if ev  else False,
                    'classes':             r.get('classes'),
                    'subject':             r.get('subject'),
                    'enrollment_class_6':  safe_int(r.get('enrollment_class_6')),
                    'attendance_science_6':safe_int(r.get('attendance_science_6')),
                    'attendance_math_6':   safe_int(r.get('attendance_math_6')),
                    'enrollment_class_7':  safe_int(r.get('enrollment_class_7')),
                    'attendance_science_7':safe_int(r.get('attendance_science_7')),
                    'attendance_math_7':   safe_int(r.get('attendance_math_7')),
                    'enrollment_class_8':  safe_int(r.get('enrollment_class_8')),
                    'attendance_science_8':safe_int(r.get('attendance_science_8')),
                    'attendance_math_8':   safe_int(r.get('attendance_math_8')),
                    'derived_total_enrollment':  safe_int(r.get('derived_total_enrollment')),
                    'derived_total_attendance':  safe_int(r.get('derived_total_attendance')),
                    'derived_attendance_rate':   safe_float(r.get('derived_attendance_rate')),
                    'risk_status':         r.get('risk_status'),
                    'source_file':         filename,
                    'source_hash':         source_hash,
                })
            except Exception as e:
                record_failure(db, job_id, idx, f'row error: {e}', payload={'synthetic_code': code})
                rejected += 1

        if report_rows:
            stmt = pg_insert(MonthlyPBLReport.__table__).values(report_rows)
            update_cols = {c.name: stmt.excluded[c.name] for c in MonthlyPBLReport.__table__.c if c.name != 'id'}
            stmt = stmt.on_conflict_do_update(
                index_elements=['school_id', 'reporting_month'],
                set_=update_cols
            )
            db.execute(stmt)
            db.commit()
            imported += len(report_rows)

        log_job(db, job_id, 'INFO', f'chunk: {len(report_rows)} imported, {rejected} rejected so far')

    duration = time.time() - start
    db.execute(text("""
        UPDATE import_jobs
        SET total_rows=:total, imported_rows=:imported, rejected_rows=:rejected,
            status='COMPLETED', finished_at=now()
        WHERE id=:job_id
    """), {'total': total, 'imported': imported, 'rejected': rejected, 'job_id': job_id})
    db.commit()
    log_job(db, job_id, 'INFO', f'finished in {duration:.2f}s — {imported}/{total} rows imported')
    audit_event(db, 'import_job_completed', {'job_id': str(job_id), 'filename': filename, 'imported': imported})


def run_import_job(job_id, upload_files: List[Dict[str, Any]]):
    # upload_files: List[{'filename': str, 'content': bytes}]
    db = SessionLocal()
    try:
        db.execute(text("UPDATE import_jobs SET status = 'RUNNING', started_at = now() WHERE id = :id"), {'id': job_id})
        db.commit()
        for f in upload_files:
            content = f.get('content')
            filename = f.get('filename')
            if not content:
                record_failure(db, job_id, None, 'empty file', payload={'filename': filename})
                continue
            lname = (filename or '').lower()
            if 'monthly' in lname or 'pbl' in lname:
                process_monthly_pbl_stream(db, job_id, content, filename)
            elif 'grant' in lname:
                # route to grant processors
                process_grant_files(db, job_id, content, filename)
            elif 'evidence' in lname or 'media' in lname:
                process_evidence_index(db, job_id, content, filename)
            else:
                record_failure(db, job_id, None, 'unsupported file type', payload={'filename': filename})
        db.execute(text("UPDATE import_jobs SET status = 'COMPLETED', finished_at = now() WHERE id = :id"), {'id': job_id})
        db.commit()
    except Exception as e:
        db.rollback()  # Rollback failed transaction first
        try:
            db.execute(text("UPDATE import_jobs SET status = 'FAILED', finished_at = now() WHERE id = :id"), {'id': job_id})
            db.commit()
            log_job(db, job_id, 'ERROR', f'job failed: {e}')
            audit_event(db, 'import_job_failed', {'job_id': str(job_id), 'error': str(e)})
        except Exception as e2:
            print(f"Failed to update job status: {e2}")
    finally:
        db.close()


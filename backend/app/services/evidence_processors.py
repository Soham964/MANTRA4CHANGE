import io
import pandas as pd
from typing import Any
from sqlalchemy.orm import Session
from app.models_evidence import EvidenceAsset
from app.models import School
from app.models_grants import GrantProfile
from sqlalchemy.dialects.postgresql import insert as pg_insert
from app.services.validators import validate_required_columns, coerce_types
from app.services.import_service import record_failure, log_job


def process_evidence_index(db: Session, job_id, content: bytes, filename: str):
    log_job(db, job_id, 'INFO', f'processing evidence index: {filename}')
    df = pd.read_csv(io.BytesIO(content))
    log_job(db, job_id, 'INFO', f'CSV has {len(df)} rows, columns: {list(df.columns)}')
    
    # Map CSV columns to database columns
    COLUMN_MAP = {
        'record_id': 'evidence_key',
        'relative_path': 'media_path',
        'grant_id': 'grant_code',
    }
    df = df.rename(columns={k: v for k, v in COLUMN_MAP.items() if k in df.columns})
    
    expected = ['evidence_key', 'media_path', 'grant_code']
    missing = validate_required_columns(df, expected)
    if missing:
        record_failure(db, job_id, None, f'missing columns in evidence index: {missing}', payload={'missing': missing, 'filename': filename})
        return
    
    # Map grant codes
    grants = list(df['grant_code'].dropna().unique())
    from sqlalchemy import text
    grants_rows = db.execute(
        text("SELECT id, grant_code FROM grant_profiles WHERE grant_code = ANY(:codes)"),
        {'codes': [str(g) for g in grants]},
    ).mappings().all()
    grant_map = {str(r['grant_code']): r['id'] for r in grants_rows}

    rows = []
    for _, r in df.iterrows():
        grant_id = grant_map.get(str(r.get('grant_code')))
        # Build metadata from other columns
        metadata = {}
        for col in ['record_type', 'donor', 'reporting_month', 'district', 'title', 'summary_or_caption', 'file_name', 'usage_note']:
            if col in df.columns and pd.notna(r.get(col)):
                metadata[col] = str(r[col])
        
        rows.append({
            'school_id': None,  # No school mapping in this CSV
            'grant_id': grant_id,
            'evidence_key': str(r['evidence_key']),
            'media_path': str(r.get('media_path')) if pd.notna(r.get('media_path')) else None,
            'metadata': metadata
        })
    if rows:
        stmt = pg_insert(EvidenceAsset.__table__).values(rows)
        stmt = stmt.on_conflict_do_nothing(index_elements=['evidence_key'])
        db.execute(stmt)
        db.commit()
        log_job(db, job_id, 'INFO', f'inserted {len(rows)} evidence assets', details={'filename': filename})

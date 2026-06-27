import io
import pandas as pd
from typing import Any
from sqlalchemy.orm import Session
from app.models_grants import GrantProfile, GrantPerformance, GrantReportMaterial
from sqlalchemy.dialects.postgresql import insert as pg_insert
from app.services.validators import validate_required_columns, coerce_types
from app.services.chunk_utils import chunk_iterable
from app.services.import_service import record_failure, log_job

CHUNK = 3000


def process_grant_profile(db: Session, job_id, content: bytes, filename: str):
    log_job(db, job_id, 'INFO', f'processing grant profile: {filename}')
    df = pd.read_csv(io.BytesIO(content))
    log_job(db, job_id, 'INFO', f'CSV has {len(df)} rows, columns: {list(df.columns)}')
    
    # Map CSV columns to database columns
    COLUMN_MAP = {
        'grant_id': 'grant_code',
        'period_start': 'start_date',
        'period_end': 'end_date',
    }
    df = df.rename(columns={k: v for k, v in COLUMN_MAP.items() if k in df.columns})
    
    expected = ['grant_code', 'grant_name']
    missing = validate_required_columns(df, expected)
    if missing:
        record_failure(db, job_id, None, f'missing columns in grant profile: {missing}', payload={'missing': missing, 'filename': filename})
        return
    
    # Group by grant to get unique grants (CSV has multiple rows per grant)
    grant_groups = df.groupby('grant_code').first().reset_index()
    
    rows = []
    for _, r in grant_groups.iterrows():
        # Calculate total budget from all budget lines for this grant if available
        grant_df = df[df['grant_code'] == r['grant_code']]
        total_budget = None
        if 'approved_budget_units' in grant_df.columns:
            total_budget = grant_df['approved_budget_units'].sum()
        
        rows.append({
            'grant_code': str(r['grant_code']),
            'grant_name': str(r['grant_name']),
            'start_date': r.get('start_date'),
            'end_date': r.get('end_date'),
            'budget': float(total_budget) if total_budget and pd.notna(total_budget) else None,
            'currency': 'INR',  # Default currency
        })
    if rows:
        stmt = pg_insert(GrantProfile.__table__).values(rows)
        stmt = stmt.on_conflict_do_update(index_elements=['grant_code'], set_={
            'grant_name': stmt.excluded.grant_name,
            'start_date': stmt.excluded.start_date,
            'end_date': stmt.excluded.end_date,
            'budget': stmt.excluded.budget,
            'currency': stmt.excluded.currency,
        })
        db.execute(stmt)
        db.commit()
        log_job(db, job_id, 'INFO', f'inserted/updated {len(rows)} grant profiles', details={'filename': filename})


def process_grant_performance(db: Session, job_id, content: bytes, filename: str):
    log_job(db, job_id, 'INFO', f'processing grant performance: {filename}')
    df_iter = pd.read_csv(io.BytesIO(content), chunksize=CHUNK)
    for chunk in df_iter:
        log_job(db, job_id, 'INFO', f'chunk has {len(chunk)} rows, columns: {list(chunk.columns)}')
        
        # Map CSV columns if needed
        COLUMN_MAP = {
            'grant_id': 'grant_code',
        }
        chunk = chunk.rename(columns={k: v for k, v in COLUMN_MAP.items() if k in chunk.columns})
        
        expected = ['grant_code', 'reporting_month']
        missing = validate_required_columns(chunk, expected)
        if missing:
            record_failure(db, job_id, None, f'missing columns in grant perf: {missing}', payload={'missing': missing, 'filename': filename})
            continue
        
        # map grant_code to id
        codes = list(chunk['grant_code'].dropna().unique())
        from sqlalchemy import text
        rows = db.execute(
            text("SELECT id, grant_code FROM grant_profiles WHERE grant_code = ANY(:codes)"),
            {'codes': [str(c) for c in codes]},
        ).mappings().all()
        code_map = {str(r['grant_code']): r['id'] for r in rows}
        perf_rows = []
        for idx, r in chunk.iterrows():
            gid = code_map.get(str(r['grant_code']))
            if not gid:
                record_failure(db, job_id, idx, 'unknown grant_code', payload={'grant_code': str(r['grant_code'])})
                continue
            
            # Create performance records for numeric columns (indicators)
            for col in chunk.columns:
                if col not in ['grant_code', 'reporting_month', 'grant_name', 'period_start', 'period_end', 'donor']:
                    val = r.get(col)
                    if pd.notna(val):
                        try:
                            perf_rows.append({
                                'grant_id': gid,
                                'reporting_month': str(r['reporting_month']),
                                'indicator': col,
                                'value': float(val)
                            })
                        except (ValueError, TypeError):
                            pass  # Skip non-numeric values
        
        if perf_rows:
            stmt = pg_insert(GrantPerformance.__table__).values(perf_rows)
            stmt = stmt.on_conflict_do_update(index_elements=['grant_id','reporting_month','indicator'], set_={
                'value': stmt.excluded.value
            })
            db.execute(stmt)
            db.commit()
            log_job(db, job_id, 'INFO', f'inserted {len(perf_rows)} grant performance rows', details={'filename': filename})


def process_grant_files(db: Session, job_id, content: bytes, filename: str):
    lname = filename.lower()
    if 'profile' in lname:
        process_grant_profile(db, job_id, content, filename)
    elif 'performance' in lname or 'report' in lname:
        process_grant_performance(db, job_id, content, filename)
    else:
        record_failure(db, job_id, None, 'unknown grant file subtype', payload={'filename': filename})

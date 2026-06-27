import sys
from pathlib import Path
import black

FILES = [
    'app/main.py',
    'app/models.py',
    'app/models_evidence.py',
    'app/models_grants.py',
    'app/models_imports.py',
    'app/schemas.py',
    'app/services/import_service.py',
    'app/services/grant_processors.py',
    'app/services/evidence_processors.py',
    'app/services/analytics.py',
    'app/services/logging_utils.py',
    'app/services/validators.py',
    'app/services/chunk_utils.py',
    'app/api/routers/health.py',
    'app/api/routers/imports.py',
]

BASE = Path(__file__).resolve().parents[1]

for f in FILES:
    p = BASE / f
    if not p.exists():
        print('MISSING', p)
        continue
    try:
        black.format_file_in_place(p, fast=False, mode=black.Mode(), write_back=black.WriteBack.YES)
        print('Formatted', p)
    except Exception as e:
        print('ERROR', p, e)

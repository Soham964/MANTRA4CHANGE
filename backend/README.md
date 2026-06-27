AI Program Intelligence Platform — Backend

Phase 1: Backend skeleton

Files created:
- app/main.py (FastAPI application entry)
- app/core/config.py (environment config)
- app/db/session.py (SQLAlchemy engine and session)
- app/db/base.py (Base import for Alembic)
- app/models.py (SQLAlchemy models)
- app/schemas.py (Pydantic v2 schemas)
- app/api/routers/health.py (healthcheck router)
- app/services/ingest.py (CSV ingest pipeline using Pandas + SQLAlchemy)
- Dockerfile and docker-compose.yml for local dev with Postgres

Run locally (recommended):
1. Start Docker services:

```bash
docker-compose up --build
```

2. The backend will be available at http://localhost:8000

3. Run Alembic migrations after DB is ready:

```bash
alembic upgrade head
```

Notes: This is a minimal starting point; follow-up tasks include Alembic migrations, tests, and CI integration.

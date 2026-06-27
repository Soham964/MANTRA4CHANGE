from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas import HealthPing

router = APIRouter()


@router.get("/ping", response_model=HealthPing)
async def ping(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False
    return {"status": "ok", "message": "pong", "db": db_ok}


@router.get("/ready", response_model=HealthPing)
async def ready(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        return {"status": "ok", "message": "ready", "db": True}
    except Exception:
        return {"status": "fail", "message": "db-unavailable", "db": False}

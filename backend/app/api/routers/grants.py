from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models_grants import GrantProfile

router = APIRouter()


@router.get("")
def list_grants(db: Session = Depends(get_db)):
    grants = db.execute(select(GrantProfile).order_by(GrantProfile.grant_name)).scalars().all()
    return [
        {
            "id": str(grant.id),
            "grant_code": grant.grant_code,
            "grant_name": grant.grant_name,
            "budget": str(grant.budget) if grant.budget is not None else None,
            "currency": grant.currency,
        }
        for grant in grants
    ]


@router.get("/{grant_id}/performance")
def get_grant_performance(grant_id: str, db: Session = Depends(get_db)):
    from app.models_grants import GrantPerformance
    perf = db.execute(
        select(GrantPerformance)
        .where(GrantPerformance.grant_id == grant_id)
        .order_by(GrantPerformance.reporting_month, GrantPerformance.indicator)
    ).scalars().all()
    return [
        {
            "reporting_month": p.reporting_month,
            "indicator": p.indicator,
            "value": float(p.value) if p.value is not None else None,
        }
        for p in perf
    ]
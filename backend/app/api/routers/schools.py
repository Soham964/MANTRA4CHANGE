from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, func, text
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models import School, District

router = APIRouter()

@router.get("")
def list_schools(
    db: Session = Depends(get_db),
    q: str = Query(default="", description="Filter by name"),
    limit: int = Query(default=500, le=1000),
):
    stmt = (
        select(
            School.id,
            School.synthetic_code,
            School.name,
            School.block_details,
            District.name.label("district_name"),
        )
        .outerjoin(District, District.id == School.district_id)
        .order_by(School.name)
        .limit(limit)
    )
    if q:
        stmt = stmt.where(School.name.ilike(f"%{q}%"))

    rows = db.execute(stmt).mappings().all()
    return [
        {
            "id":            str(r["id"]),
            "synthetic_code": r["synthetic_code"],
            "name":          r["name"],
            "block_details": r["block_details"],
            "district_name": r["district_name"] or "—",
        }
        for r in rows
    ]

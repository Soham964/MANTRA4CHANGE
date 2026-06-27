from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models import District, School

router = APIRouter()

@router.get("")
def list_districts(db: Session = Depends(get_db)):
    stmt = (
        select(
            District.id,
            District.name,
            District.region,
            func.count(School.id).label("schools_count"),
        )
        .outerjoin(School, School.district_id == District.id)
        .group_by(District.id, District.name, District.region)
        .order_by(District.name)
    )
    rows = db.execute(stmt).mappings().all()
    return [
        {
            "id":           str(r["id"]),
            "name":         r["name"],
            "region":       r["region"],
            "schools_count": int(r["schools_count"] or 0),
        }
        for r in rows
    ]

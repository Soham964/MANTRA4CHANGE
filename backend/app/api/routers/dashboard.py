from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, select, text
from app.db.session import get_db
from app.models import School, District, MonthlyPBLReport
from app.models_grants import GrantProfile
from app.models_evidence import EvidenceAsset

router = APIRouter()


@router.get("/summary")
def summary(db: Session = Depends(get_db)):
    total_schools   = db.execute(select(func.count(School.id))).scalar() or 0
    total_districts = db.execute(select(func.count(District.id))).scalar() or 0
    total_grants    = db.execute(select(func.count(GrantProfile.id))).scalar() or 0
    total_evidence  = db.execute(select(func.count(EvidenceAsset.id))).scalar() or 0
    total_reports   = db.execute(select(func.count(MonthlyPBLReport.id))).scalar() or 0

    # Attendance rate across all reports
    rate_row = db.execute(
        select(func.avg(MonthlyPBLReport.derived_attendance_rate))
        .where(MonthlyPBLReport.derived_attendance_rate.isnot(None))
    ).scalar()
    avg_attendance_rate = round(float(rate_row) * 100, 1) if rate_row else None

    # Risk breakdown
    risk_rows = db.execute(
        select(MonthlyPBLReport.risk_status, func.count().label("count"))
        .group_by(MonthlyPBLReport.risk_status)
    ).mappings().all()
    risk_breakdown = {r["risk_status"]: int(r["count"]) for r in risk_rows if r["risk_status"]}

    # PBL conducted rate
    pbl_yes = db.execute(
        select(func.count(MonthlyPBLReport.id)).where(MonthlyPBLReport.pbl_conducted == True)
    ).scalar() or 0

    # District attendance summary (top 10 by enrollment)
    district_attendance = db.execute(text("""
        SELECT d.name, 
               SUM(r.derived_total_enrollment)  AS enrollment,
               SUM(r.derived_total_attendance)  AS attendance,
               AVG(r.derived_attendance_rate)   AS rate
        FROM monthly_pbl_reports r
        JOIN schools s ON s.id = r.school_id
        JOIN districts d ON d.id = s.district_id
        GROUP BY d.name
        ORDER BY enrollment DESC
        LIMIT 10
    """)).mappings().all()

    return {
        "total_schools":         total_schools,
        "total_districts":       total_districts,
        "total_grants":          total_grants,
        "total_evidence":        total_evidence,
        "total_reports":         total_reports,
        "avg_attendance_rate":   avg_attendance_rate,
        "pbl_conducted_count":   pbl_yes,
        "risk_breakdown":        risk_breakdown,
        "district_attendance": [
            {
                "district":    r["name"],
                "enrollment":  int(r["enrollment"] or 0),
                "attendance":  int(r["attendance"] or 0),
                "rate":        round(float(r["rate"]) * 100, 1) if r["rate"] else None,
            }
            for r in district_attendance
        ],
    }


@router.get("/districts/{district_id}")
def district_detail(district_id: str, db: Session = Depends(get_db)):
    rows = db.execute(text("""
        SELECT s.id, s.name, s.synthetic_code,
               COUNT(r.id) AS report_count,
               SUM(r.derived_total_enrollment) AS enrollment,
               SUM(r.derived_total_attendance) AS attendance,
               AVG(r.derived_attendance_rate)  AS rate,
               MAX(r.risk_status) AS risk_status
        FROM schools s
        LEFT JOIN monthly_pbl_reports r ON r.school_id = s.id
        WHERE s.district_id = :did
        GROUP BY s.id, s.name, s.synthetic_code
        ORDER BY s.name
    """), {"did": district_id}).mappings().all()
    return [dict(r) for r in rows]


@router.get("/schools/{school_id}")
def school_detail(school_id: str, db: Session = Depends(get_db)):
    rows = db.execute(
        select(MonthlyPBLReport)
        .where(MonthlyPBLReport.school_id == school_id)
        .order_by(MonthlyPBLReport.reporting_month)
    ).scalars().all()
    return [
        {
            "id":                       str(r.id),
            "reporting_month":          r.reporting_month,
            "pbl_conducted":            r.pbl_conducted,
            "evidence_submitted":       r.evidence_submitted,
            "derived_total_enrollment": r.derived_total_enrollment,
            "derived_total_attendance": r.derived_total_attendance,
            "derived_attendance_rate":  float(r.derived_attendance_rate) if r.derived_attendance_rate else None,
            "risk_status":              r.risk_status,
        }
        for r in rows
    ]


@router.get("/grants/{grant_id}")
def grant_detail(grant_id: str, db: Session = Depends(get_db)):
    from app.models_grants import GrantPerformance
    from sqlalchemy import func as f
    metrics = db.execute(
        select(f.count(GrantPerformance.id), f.avg(GrantPerformance.value))
        .where(GrantPerformance.grant_id == grant_id)
    ).fetchone()
    return {
        "performance_count": int(metrics[0] or 0) if metrics else 0,
        "average_value":     float(metrics[1]) if metrics and metrics[1] is not None else None,
    }

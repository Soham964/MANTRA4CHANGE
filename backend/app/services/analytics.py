from sqlalchemy.orm import Session
from sqlalchemy import func, select
from app.models import MonthlyPBLReport, School
from app.models_grants import GrantProfile, GrantPerformance


def attendance_summary_by_district(db: Session):
    stmt = select(
        School.district_id,
        func.sum(MonthlyPBLReport.derived_total_enrollment).label('total_enrollment'),
        func.sum(MonthlyPBLReport.derived_total_attendance).label('total_attendance')
    ).join(School, School.id==MonthlyPBLReport.school_id).group_by(School.district_id)
    return db.execute(stmt).fetchall()


def district_summary(db: Session, district_id):
    stmt = select(
        School.id,
        School.name,
        func.sum(MonthlyPBLReport.derived_total_attendance).label('attendance')
    ).join(School, School.id==MonthlyPBLReport.school_id).where(School.district_id==district_id).group_by(School.id, School.name)
    return db.execute(stmt).fetchall()


def school_summary(db: Session, school_id):
    stmt = select(MonthlyPBLReport).where(MonthlyPBLReport.school_id==school_id)
    return db.execute(stmt).scalars().all()


def grant_completion_metrics(db: Session, grant_id):
    stmt = select(func.count(GrantPerformance.id), func.avg(GrantPerformance.value)).where(GrantPerformance.grant_id==grant_id)
    return db.execute(stmt).fetchone()

import hashlib
import pandas as pd
from sqlalchemy import insert
from app.db.session import engine, SessionLocal
from app.models import District, School, MonthlyPBLReport

EXPECTED_COLUMNS = [
    "Reporting Month","Timestamp","What is the name of your school?","What is your school's synthetic school code?",
    "What is the name of your district?","Block Details","Was the PBL project conducted in your school this month?",
    "Was evidence submitted for the completed PBL project?","In which class/classes did you conduct the PBL project?",
    "Which subject do you teach?","Total number of students enrolled in Class 6, including all sections",
    "Average student attendance during the Class 6 PBL Science session. If you did not teach Science in Class 6, enter 0.",
    "Average student attendance during the Class 6 PBL Math session. If you did not teach Math in Class 6, enter 0.",
    "Total number of students enrolled in Class 7, including all sections",
    "Average student attendance during the Class 7 PBL Science session. If you did not teach Science in Class 7, enter 0.",
    "Average student attendance during the Class 7 PBL Math session. If you did not teach Math in Class 7, enter 0.",
    "Total number of students enrolled in Class 8, including all sections",
    "Average student attendance during the Class 8 PBL Science session. If you did not teach Science in Class 8, enter 0.",
    "Average student attendance during the Class 8 PBL Math session. If you did not teach Math in Class 8, enter 0.",
    "Derived: Total enrollment across Classes 6-8","Derived: Total attendance across PBL Science and Math sessions",
    "Derived: Overall PBL attendance rate","Derived: Risk status"
]


def compute_file_hash(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            chunk = f.read(8192)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def ingest_csv(path: str):
    df = pd.read_csv(path)
    missing = set(EXPECTED_COLUMNS) - set(df.columns)
    if missing:
        raise ValueError(f"Missing columns: {missing}")

    # Basic normalization
    df = df.rename(columns={
        "What is the name of your school?": "school_name",
        "What is your school's synthetic school code?": "synthetic_code",
        "What is the name of your district?": "district_name",
        "Block Details": "block_details",
        "Was the PBL project conducted in your school this month?": "pbl_conducted",
        "Was evidence submitted for the completed PBL project?": "evidence_submitted",
        "In which class/classes did you conduct the PBL project?": "classes",
        "Which subject do you teach?": "subject",
        "Derived: Total enrollment across Classes 6-8": "derived_total_enrollment",
        "Derived: Total attendance across PBL Science and Math sessions": "derived_total_attendance",
        "Derived: Overall PBL attendance rate": "derived_attendance_rate",
        "Derived: Risk status": "risk_status",
    })

    df['reporting_month'] = df['Reporting Month']

    db = SessionLocal()
    try:
        for _, row in df.iterrows():
            # district upsert
            district_name = str(row['district_name']).strip()
            district = db.query(District).filter(District.name == district_name).first()
            if not district:
                district = District(name=district_name)
                db.add(district)
                db.flush()

            # school upsert
            synthetic_code = str(row['synthetic_code']).strip()
            school = db.query(School).filter(School.synthetic_code == synthetic_code).first()
            if not school:
                school = School(synthetic_code=synthetic_code, name=row['school_name'], district_id=district.id, block_details=row.get('block_details'))
                db.add(school)
                db.flush()

            # Insert monthly report
            report = MonthlyPBLReport(
                school_id=school.id,
                reporting_month=row['reporting_month'],
                pbl_conducted=(str(row['pbl_conducted']).strip().lower() == 'yes'),
                evidence_submitted=(str(row['evidence_submitted']).strip().lower() == 'yes'),
                classes=row.get('classes'),
                subject=row.get('subject'),
                enrollment_class_6=int(row.get('Total number of students enrolled in Class 6, including all sections') or 0),
                attendance_science_6=int(row.get('Average student attendance during the Class 6 PBL Science session. If you did not teach Science in Class 6, enter 0.') or 0),
                attendance_math_6=int(row.get('Average student attendance during the Class 6 PBL Math session. If you did not teach Math in Class 6, enter 0.') or 0),
                enrollment_class_7=int(row.get('Total number of students enrolled in Class 7, including all sections') or 0),
                attendance_science_7=int(row.get('Average student attendance during the Class 7 PBL Science session. If you did not teach Science in Class 7, enter 0.') or 0),
                attendance_math_7=int(row.get('Average student attendance during the Class 7 PBL Math session. If you did not teach Math in Class 7, enter 0.') or 0),
                enrollment_class_8=int(row.get('Total number of students enrolled in Class 8, including all sections') or 0),
                attendance_science_8=int(row.get('Average student attendance during the Class 8 PBL Science session. If you did not teach Science in Class 8, enter 0.') or 0),
                attendance_math_8=int(row.get('Average student attendance during the Class 8 PBL Math session. If you did not teach Math in Class 8, enter 0.') or 0),
                derived_total_enrollment=int(row.get('derived_total_enrollment') or 0),
                derived_total_attendance=int(row.get('derived_total_attendance') or 0),
                derived_attendance_rate=row.get('derived_attendance_rate') or 0.0,
                risk_status=row.get('risk_status')
            )
            db.add(report)
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

    return True

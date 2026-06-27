from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models_evidence import EvidenceAsset

router = APIRouter()


@router.get("")
def list_evidence(db: Session = Depends(get_db)):
    assets = db.execute(select(EvidenceAsset).order_by(EvidenceAsset.created_at.desc())).scalars().all()
    return [
        {
            "id": str(asset.id),
            "school_id": str(asset.school_id) if asset.school_id else None,
            "grant_id": str(asset.grant_id) if asset.grant_id else None,
            "evidence_key": asset.evidence_key,
            "media_path": asset.media_path,
            "metadata": asset.metadata_json,
            "created_at": asset.created_at,
        }
        for asset in assets
    ]
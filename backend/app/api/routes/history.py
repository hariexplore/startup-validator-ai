from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.startup import ValidationListItem
from app.services.validation_service import list_validations

router = APIRouter(tags=["history"])


@router.get("/validations", response_model=list[ValidationListItem])
async def get_validations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    records = list_validations(db, skip=skip, limit=limit)
    return [
        ValidationListItem(
            id=r.id,
            startup_name=r.startup_name,
            industry=r.industry,
            status=r.status,
            overall_score=r.overall_score,
            verdict=r.verdict,
            created_at=r.created_at,
        )
        for r in records
    ]

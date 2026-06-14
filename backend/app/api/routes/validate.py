import asyncio
import logging
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.startup import StartupInput, ValidationResponse
from app.services.validation_service import (
    create_validation,
    get_validation,
    run_validation_async,
)
from app.services.report_service import generate_pdf_report
from app.agents.orchestrator import AGENT_INFO

router = APIRouter(tags=["validate"])
logger = logging.getLogger(__name__)


@router.post("/validate", response_model=ValidationResponse, status_code=202)
async def validate_startup(
    data: StartupInput,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    record = create_validation(db, data)
    background_tasks.add_task(run_validation_async, record.id)
    return _to_response(record)


@router.get("/validation/{validation_id}", response_model=ValidationResponse)
async def get_validation_status(
    validation_id: int, db: Session = Depends(get_db)
):
    record = get_validation(db, validation_id)
    if not record:
        raise HTTPException(status_code=404, detail="Validation not found")
    return _to_response(record)


@router.get("/validation/{validation_id}/report")
async def download_report(validation_id: int, db: Session = Depends(get_db)):
    record = get_validation(db, validation_id)
    if not record:
        raise HTTPException(status_code=404, detail="Validation not found")
    if record.status != "completed":
        raise HTTPException(status_code=400, detail="Validation not complete yet")

    pdf_bytes = generate_pdf_report(record)
    filename = f"startup_report_{record.startup_name.replace(' ', '_')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/agents")
async def list_agents():
    return {"agents": AGENT_INFO}


def _to_response(record) -> ValidationResponse:
    return ValidationResponse(
        id=record.id,
        startup_name=record.startup_name,
        industry=record.industry,
        target_audience=record.target_audience,
        problem_statement=record.problem_statement,
        proposed_solution=record.proposed_solution,
        business_model=record.business_model,
        location=record.location,
        stage=record.stage,
        status=record.status,
        error_message=record.error_message,
        overall_score=record.overall_score,
        investment_score=record.investment_score,
        market_score=record.market_score,
        competition_score=record.competition_score,
        product_score=record.product_score,
        finance_score=record.finance_score,
        risk_score=record.risk_score,
        verdict=record.verdict,
        analysis=record.get_analysis() if record.status == "completed" else None,
        conversation=record.get_conversation() if record.status == "completed" else None,
        created_at=record.created_at,
        updated_at=record.updated_at,
    )

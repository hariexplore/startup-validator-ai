"""Validation service — manages lifecycle of a startup validation."""
import asyncio
import json
import logging
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.startup import Validation
from app.schemas.startup import StartupInput
from app.agents.orchestrator import run_autogen_validation

logger = logging.getLogger(__name__)


def create_validation(db: Session, data: StartupInput) -> Validation:
    record = Validation(
        startup_name=data.startup_name,
        industry=data.industry,
        target_audience=data.target_audience,
        problem_statement=data.problem_statement,
        proposed_solution=data.proposed_solution,
        business_model=data.business_model,
        location=data.location,
        stage=data.stage,
        status="pending",
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


def get_validation(db: Session, validation_id: int) -> Validation | None:
    return db.query(Validation).filter(Validation.id == validation_id).first()


def list_validations(db: Session, skip: int = 0, limit: int = 50) -> list[Validation]:
    return (
        db.query(Validation)
        .order_by(Validation.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


async def run_validation_async(validation_id: int) -> None:
    from app.core.database import SessionLocal

    db = SessionLocal()
    try:
        record = db.query(Validation).filter(Validation.id == validation_id).first()
        if not record:
            return

        record.status = "running"
        record.updated_at = datetime.utcnow()
        db.commit()

        startup_data = {
            "startup_name": record.startup_name,
            "industry": record.industry,
            "target_audience": record.target_audience,
            "problem_statement": record.problem_statement,
            "proposed_solution": record.proposed_solution,
            "business_model": record.business_model,
            "location": record.location,
            "stage": record.stage,
        }

        loop = asyncio.get_running_loop()
        output = await loop.run_in_executor(
            None, run_autogen_validation, startup_data
        )

        result = output["result"]
        conversation = output["conversation"]

        record.status = "completed"
        record.overall_score = float(result.get("overall_score", 0))
        record.investment_score = float(result.get("investment_score", 0))
        record.market_score = float(result.get("market_score", 0))
        record.competition_score = float(result.get("competition_score", 0))
        record.product_score = float(result.get("product_score", 0))
        record.finance_score = float(result.get("finance_score", 0))
        record.risk_score = float(result.get("risk_score", 0))
        record.verdict = result.get("verdict", "")
        record.analysis_result = json.dumps(result)
        record.agent_conversation = json.dumps(conversation)
        record.updated_at = datetime.utcnow()
        db.commit()
        logger.info(f"Validation {validation_id} completed. Score: {record.overall_score}")

    except Exception as exc:
        logger.exception(f"Validation {validation_id} failed: {exc}")
        record = db.query(Validation).filter(Validation.id == validation_id).first()
        if record:
            record.status = "failed"
            record.error_message = str(exc)
            record.updated_at = datetime.utcnow()
            db.commit()
    finally:
        db.close()

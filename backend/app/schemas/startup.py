from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, Field


class StartupInput(BaseModel):
    startup_name: str = Field(..., min_length=2, max_length=200)
    industry: str = Field(..., min_length=2, max_length=100)
    target_audience: str = Field(..., min_length=10, max_length=500)
    problem_statement: str = Field(..., min_length=20)
    proposed_solution: str = Field(..., min_length=20)
    business_model: str = Field(..., min_length=2, max_length=200)
    location: str = Field(default="India", max_length=200)
    stage: str = Field(default="Idea", max_length=100)


class ValidationResponse(BaseModel):
    id: int
    startup_name: str
    industry: str
    target_audience: str
    problem_statement: str
    proposed_solution: str
    business_model: str
    location: str
    stage: str
    status: str
    error_message: Optional[str] = None
    overall_score: Optional[float] = None
    investment_score: Optional[float] = None
    market_score: Optional[float] = None
    competition_score: Optional[float] = None
    product_score: Optional[float] = None
    finance_score: Optional[float] = None
    risk_score: Optional[float] = None
    verdict: Optional[str] = None
    analysis: Optional[dict[str, Any]] = None
    conversation: Optional[list[dict[str, Any]]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ValidationListItem(BaseModel):
    id: int
    startup_name: str
    industry: str
    status: str
    overall_score: Optional[float] = None
    verdict: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AgentInfo(BaseModel):
    name: str
    role: str
    avatar: str
    color: str
    description: str

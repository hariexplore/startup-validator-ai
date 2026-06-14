import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from app.core.database import Base


class Validation(Base):
    __tablename__ = "validations"

    id = Column(Integer, primary_key=True, index=True)
    startup_name = Column(String(200), nullable=False)
    industry = Column(String(100), nullable=False)
    target_audience = Column(String(500), nullable=False)
    problem_statement = Column(Text, nullable=False)
    proposed_solution = Column(Text, nullable=False)
    business_model = Column(String(200), nullable=False)
    location = Column(String(200), default="India")
    stage = Column(String(100), default="Idea")

    # Status
    status = Column(String(50), default="pending")
    error_message = Column(Text, nullable=True)

    # Scores
    overall_score = Column(Float, nullable=True)
    investment_score = Column(Float, nullable=True)
    market_score = Column(Float, nullable=True)
    competition_score = Column(Float, nullable=True)
    product_score = Column(Float, nullable=True)
    finance_score = Column(Float, nullable=True)
    risk_score = Column(Float, nullable=True)

    verdict = Column(String(100), nullable=True)

    # Full JSON results
    analysis_result = Column(Text, nullable=True)
    agent_conversation = Column(Text, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def get_analysis(self) -> dict:
        if self.analysis_result:
            return json.loads(self.analysis_result)
        return {}

    def get_conversation(self) -> list:
        if self.agent_conversation:
            return json.loads(self.agent_conversation)
        return []

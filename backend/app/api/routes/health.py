from fastapi import APIRouter
from datetime import datetime

router = APIRouter(tags=["health"])


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "service": "Startup Validator AI",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
    }

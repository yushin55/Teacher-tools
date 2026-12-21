"""베타 신청 API."""

from fastapi import APIRouter, Depends

from app.schemas import BetaSignup
from app.services.repository import Repository, get_repository

router = APIRouter(prefix="/api/beta", tags=["beta"])


@router.post("", status_code=201)
def signup(body: BetaSignup, repo: Repository = Depends(get_repository)):
    repo.add_beta_signup(body.email)
    return {"ok": True}

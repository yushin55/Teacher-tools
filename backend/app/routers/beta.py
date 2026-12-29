"""베타 사전신청 API. 받은 신청은 운영자 페이지(/admin)의 '문의·신청' 에서 본다."""

from fastapi import APIRouter, Depends

from app.schemas import BetaSignup
from app.services.repository import Repository, get_repository

router = APIRouter(prefix="/api/beta", tags=["beta"])

# 사전신청 혜택. 화면 문구(frontend/src/components/BetaSignup.jsx)와 같은 값이어야 합니다.
FREE_DOWNLOADS = 3


@router.post("", status_code=201)
def signup(body: BetaSignup, repo: Repository = Depends(get_repository)):
    # 약속한 횟수를 신청마다 남겨, 나중에 혜택이 바뀌어도 그대로 지급할 수 있게 합니다
    repo.add_beta_signup({**body.model_dump(), "freeDownloads": FREE_DOWNLOADS})
    return {"ok": True}

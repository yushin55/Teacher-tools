"""학교 도입 문의 API. 받은 문의는 운영자 페이지(/admin)의 '문의' 에서 본다."""

from fastapi import APIRouter, Depends

from app.schemas import Inquiry
from app.services.repository import Repository, get_repository

router = APIRouter(prefix="/api/inquiries", tags=["inquiries"])


@router.post("", status_code=201)
def send(body: Inquiry, repo: Repository = Depends(get_repository)):
    repo.add_inquiry(body.model_dump())
    return {"ok": True}

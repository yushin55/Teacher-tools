"""자주 묻는 질문 API."""

from fastapi import APIRouter, Depends

from app.schemas import Faq
from app.services.repository import Repository, get_repository

router = APIRouter(prefix="/api/faqs", tags=["faqs"])


@router.get("", response_model=list[Faq])
def list_faqs(repo: Repository = Depends(get_repository)):
    return repo.list_faqs()

"""Vertex AI 기능 API."""

import logging

from fastapi import APIRouter, Depends, HTTPException

from app.schemas import RemixRequest, RemixResponse, ReviewRequest, ReviewResponse
from app.services import ai_service
from app.services.repository import Repository, get_repository
from app.vertex import VertexNotConfigured

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ai", tags=["ai"])


def _ai_error(exc: Exception) -> HTTPException:
    if isinstance(exc, VertexNotConfigured):
        return HTTPException(503, "AI 기능이 아직 설정되지 않았습니다. (Vertex AI 키 확인)")
    logger.exception("Vertex AI 호출 실패")
    return HTTPException(502, "AI 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.")


@router.post("/remix", response_model=RemixResponse)
def remix(body: RemixRequest, repo: Repository = Depends(get_repository)):
    """프롬프트를 우리 반에 맞게 고쳐 줍니다. tool_id 또는 prompt 중 하나가 필요합니다."""
    original = body.prompt
    if body.tool_id:
        tool = repo.get_tool(body.tool_id)
        if tool is None:
            raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
        original = tool["prompt"]
    if not original:
        raise HTTPException(400, "tool_id 또는 prompt 를 보내 주세요.")

    try:
        text = ai_service.remix_prompt(original, body.level, body.subject, body.request)
    except Exception as exc:  # noqa: BLE001
        raise _ai_error(exc) from exc
    return RemixResponse(prompt=text)


@router.post("/review", response_model=ReviewResponse)
def review(body: ReviewRequest):
    """공개 전 점검 초안. 최종 공개 결정은 운영자가 합니다."""
    try:
        return ai_service.review_tool(body.title, body.desc, body.prompt)
    except Exception as exc:  # noqa: BLE001
        raise _ai_error(exc) from exc

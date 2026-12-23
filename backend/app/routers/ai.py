"""Vertex AI 기능 API. (공개 전 점검은 /api/tools/check 에서 규칙 + AI 로 함께 합니다)"""

import logging

from fastapi import APIRouter, Depends, HTTPException

from app.schemas import AssessRequest, AssessResponse, RemixRequest, RemixResponse
from app.services import ai_service
from app.services.repository import Repository, get_repository
from app.vertex import VertexNotConfigured
from app.services.tool_filter import is_public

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
        if tool is None or not is_public(tool):
            raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
        original = tool["prompt"]
    if not original:
        raise HTTPException(400, "tool_id 또는 prompt 를 보내 주세요.")

    try:
        text = ai_service.remix_prompt(original, body.level, body.subject, body.request)
    except Exception as exc:  # noqa: BLE001
        raise _ai_error(exc) from exc
    return RemixResponse(prompt=text)


@router.post("/assess", response_model=AssessResponse)
def assess(body: AssessRequest):
    """게임 기록으로 평가 요소별 상·중·하를 추천합니다. 저장하지 않으며, 확정은 선생님이 화면에서 합니다."""
    try:
        return AssessResponse(records=ai_service.advise_levels(body))
    except Exception as exc:  # noqa: BLE001
        raise _ai_error(exc) from exc

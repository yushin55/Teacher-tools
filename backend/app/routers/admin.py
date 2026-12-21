"""운영자 API. 요청 헤더 X-Admin-Key 가 backend/.env 의 ADMIN_KEY 와 같아야 합니다."""

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException

from app.config import get_settings
from app.schemas import Status, Tool
from app.services import tool_service
from app.services.repository import Repository, get_repository


def require_admin(x_admin_key: Optional[str] = Header(None)) -> None:
    settings = get_settings()
    if not settings.admin_key:
        raise HTTPException(503, "운영자 키(ADMIN_KEY)가 설정되지 않았습니다.")
    if x_admin_key != settings.admin_key:
        raise HTTPException(401, "운영자 키가 맞지 않습니다.")


router = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/tools", response_model=list[Tool])
def list_by_status(status: Status = "pending", repo: Repository = Depends(get_repository)):
    tools = [t for t in repo.list_tools() if t.get("status", "published") == status]
    return sorted(tools, key=lambda t: t.get("createdAt", ""), reverse=True)


def _set(repo: Repository, tool_id: str, status: str) -> dict:
    try:
        return tool_service.set_status(repo, tool_id, status)
    except tool_service.ToolError as err:
        raise HTTPException(err.status, err.message) from err


@router.post("/tools/{tool_id}/publish", response_model=Tool)
def publish(tool_id: str, repo: Repository = Depends(get_repository)):
    return _set(repo, tool_id, "published")


@router.post("/tools/{tool_id}/reject", response_model=Tool)
def reject(tool_id: str, repo: Repository = Depends(get_repository)):
    return _set(repo, tool_id, "rejected")


@router.delete("/tools/{tool_id}", status_code=204)
def remove(tool_id: str, repo: Repository = Depends(get_repository)):
    if repo.get_tool(tool_id) is None:
        raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
    repo.delete_tool(tool_id)

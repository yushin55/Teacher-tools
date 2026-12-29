"""운영자 API. 요청 헤더 X-Admin-Key 가 backend/.env 의 ADMIN_KEY 와 같아야 합니다."""

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException

from app.config import get_settings
from app.sample_posts import SAMPLE_POSTS
from app.schemas import Post, Status, Tool
from app.services import post_service, tool_service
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


@router.get("/contacts")
def contacts(repo: Repository = Depends(get_repository)):
    """도입 문의와 베타 신청 (최근 순)."""
    return repo.list_contacts()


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


# ---- AI 교육 글. 예시 글은 코드에 있어 여기서 바꾸지 않습니다 ----


@router.get("/posts", response_model=list[Post])
def list_posts(status: Status = "pending", repo: Repository = Depends(get_repository)):
    return post_service.latest_first(
        [p for p in repo.list_posts() if p["id"] not in SAMPLE_POSTS and p["status"] == status])


def _post(repo: Repository, post_id: str) -> dict:
    post = None if post_id in SAMPLE_POSTS else repo.get_post(post_id)
    if post is None:
        raise HTTPException(404, post_service.NOT_FOUND)
    return post


def _set_post(repo: Repository, post_id: str, status: str) -> dict:
    post = {**_post(repo, post_id), "status": status}
    repo.save_post(post)
    return post


@router.post("/posts/{post_id}/publish", response_model=Post)
def publish_post(post_id: str, repo: Repository = Depends(get_repository)):
    return _set_post(repo, post_id, "published")


@router.post("/posts/{post_id}/reject", response_model=Post)
def reject_post(post_id: str, repo: Repository = Depends(get_repository)):
    return _set_post(repo, post_id, "rejected")


@router.delete("/posts/{post_id}", status_code=204)
def remove_post(post_id: str, repo: Repository = Depends(get_repository)):
    _post(repo, post_id)
    repo.delete_post(post_id)

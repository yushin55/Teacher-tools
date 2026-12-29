"""AI 교육 글(강의 영상 · 교육 자료) 올리기·수정·삭제 규칙.

수정 키, 계정 확인, 오류는 게임 등록(tool_service.py)과 같은 방식을 씁니다.
"""

import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from app.schemas import PostInput, ReviewResult
from app.services import review_service
from app.services.repository import Repository
from app.services.tool_filter import is_public
from app.services.tool_service import ToolError, can_edit, hash_token

NOT_FOUND = "글을 찾을 수 없습니다."


def latest_first(posts: list[dict]) -> list[dict]:
    return sorted(posts, key=lambda p: p["createdAt"], reverse=True)


def public_posts(repo: Repository) -> list[dict]:
    return latest_first([p for p in repo.list_posts() if is_public(p)])


def visible_post(repo: Repository, post_id: str, token: Optional[str], owner: Optional[str], admin: bool) -> dict:
    """공개된 글은 누구나, 비공개·확인 대기·반려된 글은 올린 사람과 운영자만 볼 수 있습니다."""
    post = repo.get_post(post_id)
    mine = bool(post) and can_edit(post, token, owner)
    if post is None or not (mine or admin or is_public(post)):
        raise ToolError(404, NOT_FOUND)
    return {**post, "mine": mine}


def _checked(data: PostInput) -> tuple[dict, ReviewResult]:
    review = review_service.review_post(data)
    fields = data.model_dump(exclude={"sourceConfirmed"})
    return {**fields, "status": "published" if review.passed else "pending", "review": review.model_dump()}, review


def create_post(repo: Repository, data: PostInput, owner: Optional[str]) -> tuple[dict, str, ReviewResult]:
    fields, review = _checked(data)
    token = secrets.token_urlsafe(24)
    post = {
        **fields,
        "id": uuid.uuid4().hex[:12],
        "createdAt": datetime.now(timezone(timedelta(hours=9))).isoformat(),
        "editTokenHash": hash_token(token),
        "ownerId": owner or "",
    }
    repo.save_post(post)
    return post, token, review


def get_owned(repo: Repository, post_id: str, token: Optional[str], owner: Optional[str]) -> dict:
    post = repo.get_post(post_id)
    if post is None:
        raise ToolError(404, NOT_FOUND)
    if not can_edit(post, token, owner):
        raise ToolError(403, "직접 올린 글만 수정·삭제할 수 있습니다.")
    return post


def update_post(
    repo: Repository, post_id: str, data: PostInput, token: Optional[str], owner: Optional[str],
) -> tuple[dict, ReviewResult]:
    post = get_owned(repo, post_id, token, owner)
    fields, review = _checked(data)
    # 로그인 없이 올렸던 글을 로그인하고 고치면 내 프로필에 연결합니다.
    post = {**post, **fields, "ownerId": post.get("ownerId") or owner or ""}
    repo.save_post(post)
    return post, review


def set_private(repo: Repository, post_id: str, private: bool, token: Optional[str], owner: Optional[str]) -> dict:
    post = {**get_owned(repo, post_id, token, owner), "private": private}
    repo.save_post(post)
    return post


def delete_post(repo: Repository, post_id: str, token: Optional[str], owner: Optional[str]) -> None:
    get_owned(repo, post_id, token, owner)
    repo.delete_post(post_id)

"""수업 도구 올리기·수정·삭제·공개 규칙.

로그인 없이 쓰기 위해 '수정 키(edit token)'를 씁니다.
- 올릴 때 무작위 키를 만들어 응답으로 한 번만 돌려주고, DB 에는 해시만 저장합니다.
- 프론트는 키를 브라우저(localStorage)에 보관했다가 수정·삭제할 때 X-Edit-Token 헤더로 보냅니다.
- 키를 잃어버리면(브라우저 데이터 삭제 등) 운영자만 지울 수 있습니다.
"""

import hashlib
import hmac
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional

from app.schemas import ReviewResult, ToolInput
from app.services import review_service
from app.services.repository import Repository

# 사용자가 보낸 값 중 도구 문서에 그대로 저장하는 필드
EDITABLE_FIELDS = ("title", "level", "subject", "desc", "tool", "prompt", "memo", "url", "image", "author",
                   "isGame", "standardKey", "unit", "objective", "levels", "subjects", "minutes")


class ToolError(Exception):
    def __init__(self, status: int, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.message = message


def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def token_matches(tool: dict, token: Optional[str]) -> bool:
    stored = tool.get("editTokenHash")
    return bool(token and stored and hmac.compare_digest(stored, _hash(token)))


def _editable(data: ToolInput) -> dict:
    fields = {k: getattr(data, k) for k in EDITABLE_FIELDS}
    # 새 등록 폼에서 보내지 않는 이전 제작 정보는 수정 시 덮어쓰지 않습니다.
    fields["players"] = data.players.model_dump() if data.players else None
    fields["assessment"] = data.assessment.model_dump() if data.assessment else None
    for key in ("tool", "prompt", "players", "minutes", "assessment"):
        if key not in data.model_fields_set:
            fields.pop(key)
    fields["thumb"] = data.thumb.model_dump()
    fields["hasHtml"] = bool(data.html.strip())
    return fields


def _on_published(repo: Repository, tool: dict) -> None:
    """처음 공개될 때: 원작의 리믹스 수 +1 (한 번만)."""
    if tool.get("remixOf") and not tool.get("remixCounted"):
        repo.increment(tool["remixOf"], "remixes")
        repo.update_tool(tool["id"], {"remixCounted": True})
        tool["remixCounted"] = True


def create_tool(repo: Repository, data: ToolInput) -> tuple[dict, str, ReviewResult]:
    original = None
    if data.remixOf:
        source = repo.get_tool(data.remixOf)
        if source is None or source.get("status") != "published":
            raise ToolError(400, "리믹스할 원작을 찾을 수 없습니다.")
        original = {"id": source["id"], "title": source["title"], "author": source.get("author", "")}

    review = review_service.review(data)
    token = secrets.token_urlsafe(24)
    tool = {
        **_editable(data),
        "id": uuid.uuid4().hex[:12],
        "uses": 0,
        "views": 0,
        "saves": 0,
        "remixes": 0,
        "badge": "NEW",
        "createdAt": datetime.now(timezone(timedelta(hours=9))).isoformat(),
        "status": "published" if review.passed else "pending",
        "remixOf": data.remixOf,
        "original": original,
        "review": review.model_dump(),
        "editTokenHash": _hash(token),
    }
    repo.save_tool(tool, data.html.strip() or None)
    if tool["status"] == "published":
        _on_published(repo, tool)
    return tool, token, review


def get_owned(repo: Repository, tool_id: str, token: Optional[str]) -> dict:
    tool = repo.get_tool(tool_id)
    if tool is None:
        raise ToolError(404, "수업 도구를 찾을 수 없습니다.")
    if not token_matches(tool, token):
        raise ToolError(403, "이 브라우저에서 올린 자료만 수정·삭제할 수 있습니다.")
    return tool


def update_tool(repo: Repository, tool_id: str, data: ToolInput, token: Optional[str]) -> tuple[dict, ReviewResult]:
    tool = get_owned(repo, tool_id, token)
    # 리믹스 원작은 바꿀 수 없습니다 (원작자 표기 유지)
    data = data.model_copy(update={"remixOf": tool.get("remixOf")})
    review = review_service.review(data)

    patch = {
        **_editable(data),
        "status": "published" if review.passed else "pending",
        "review": review.model_dump(),
    }
    repo.update_tool(tool_id, patch, data.html.strip())
    tool = repo.get_tool(tool_id)
    if tool["status"] == "published":
        _on_published(repo, tool)
    return tool, review


def delete_tool(repo: Repository, tool_id: str, token: Optional[str]) -> None:
    get_owned(repo, tool_id, token)
    repo.delete_tool(tool_id)


def set_status(repo: Repository, tool_id: str, status: str) -> dict:
    """운영자용: 공개(published) / 반려(rejected)."""
    tool = repo.get_tool(tool_id)
    if tool is None:
        raise ToolError(404, "수업 도구를 찾을 수 없습니다.")
    repo.update_tool(tool_id, {"status": status})
    tool = repo.get_tool(tool_id)
    if status == "published":
        _on_published(repo, tool)
    return tool

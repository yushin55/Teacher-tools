"""올린 사람 프로필. 다른 사람에게는 공개된 자료만 보입니다."""

from fastapi import APIRouter, Depends

from app.schemas import Post, Profile, Tool
from app.services import accounts, post_service
from app.services.repository import Repository, get_repository
from app.services.tool_filter import filter_tools, is_public

router = APIRouter(prefix="/api/users", tags=["users"])


def _uploads(repo: Repository, owner: str) -> list[dict]:
    tools = [t for t in repo.list_tools() if t.get("ownerId") == owner]
    return sorted(tools, key=lambda t: t["createdAt"], reverse=True)


def _posts(repo: Repository, owner: str) -> list[dict]:
    return post_service.latest_first([p for p in repo.list_posts() if p.get("ownerId") == owner])


def _profile(repo: Repository, owner: str, mine: bool) -> dict:
    uploads, written = _uploads(repo, owner), _posts(repo, owner)
    tools, posts = filter_tools(uploads, sort="latest"), [p for p in written if is_public(p)]
    named = tools or posts or (uploads or written if mine else [])
    return {
        "id": owner,
        "name": named[0].get("author", "") if named else "",
        "mine": mine,
        "hidden": len(uploads) + len(written) - len(tools) - len(posts) if mine else 0,
        "tools": tools,
        "posts": posts,
    }


@router.get("/me", response_model=Profile)
def my_profile(repo: Repository = Depends(get_repository), owner: str = Depends(accounts.required)):
    return _profile(repo, owner, True)


@router.get("/me/tools", response_model=list[Tool])
def my_tools(repo: Repository = Depends(get_repository), owner: str = Depends(accounts.required)):
    """내 계정으로 올린 모든 자료 (비공개·점검 대기 포함)."""
    return [{**t, "mine": True} for t in _uploads(repo, owner)]


@router.get("/me/posts", response_model=list[Post])
def my_posts(repo: Repository = Depends(get_repository), owner: str = Depends(accounts.required)):
    """내 계정으로 AI 교육에 올린 모든 글 (비공개·점검 대기 포함)."""
    return [{**p, "mine": True} for p in _posts(repo, owner)]


@router.get("/{user_id}", response_model=Profile)
def profile(user_id: str, repo: Repository = Depends(get_repository), owner=Depends(accounts.viewer)):
    return _profile(repo, user_id, user_id == owner)

"""올린 사람 프로필. 다른 사람에게는 공개된 자료만 보입니다."""

from fastapi import APIRouter, Depends

from app.schemas import Profile, Tool
from app.services import accounts
from app.services.repository import Repository, get_repository
from app.services.tool_filter import filter_tools

router = APIRouter(prefix="/api/users", tags=["users"])


def _uploads(repo: Repository, owner: str) -> list[dict]:
    tools = [t for t in repo.list_tools() if t.get("ownerId") == owner]
    return sorted(tools, key=lambda t: t["createdAt"], reverse=True)


def _profile(repo: Repository, owner: str, mine: bool) -> dict:
    uploads = _uploads(repo, owner)
    tools = filter_tools(uploads, sort="latest")
    named = tools or (uploads if mine else [])
    return {
        "id": owner,
        "name": named[0].get("author", "") if named else "",
        "mine": mine,
        "hidden": len(uploads) - len(tools) if mine else 0,
        "tools": tools,
    }


@router.get("/me", response_model=Profile)
def my_profile(repo: Repository = Depends(get_repository), owner: str = Depends(accounts.required)):
    return _profile(repo, owner, True)


@router.get("/me/tools", response_model=list[Tool])
def my_tools(repo: Repository = Depends(get_repository), owner: str = Depends(accounts.required)):
    """내 계정으로 올린 모든 자료 (비공개·점검 대기 포함)."""
    return [{**t, "mine": True} for t in _uploads(repo, owner)]


@router.get("/{user_id}", response_model=Profile)
def profile(user_id: str, repo: Repository = Depends(get_repository), owner=Depends(accounts.viewer)):
    return _profile(repo, user_id, user_id == owner)

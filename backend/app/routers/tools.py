"""수업 도구 API."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.schemas import SortKey, Tool, ToolCreate
from app.services.repository import Repository, get_repository
from app.services.tool_filter import filter_tools

router = APIRouter(prefix="/api/tools", tags=["tools"])


@router.get("", response_model=list[Tool])
def list_tools(
    level: Optional[str] = Query(None, description="초등 / 중학교 / 고등학교"),
    subject: Optional[str] = Query(None, description="국어, 수학 ..."),
    q: Optional[str] = Query(None, description="검색어"),
    sort: SortKey = "popular",
    repo: Repository = Depends(get_repository),
):
    return filter_tools(repo.list_tools(), level=level, subject=subject, q=q, sort=sort)


@router.get("/{tool_id}", response_model=Tool)
def get_tool(tool_id: str, repo: Repository = Depends(get_repository)):
    tool = repo.get_tool(tool_id)
    if tool is None:
        raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
    return tool


@router.post("", response_model=Tool, status_code=201)
def create_tool(body: ToolCreate, repo: Repository = Depends(get_repository)):
    """자료 올리기. 점검 전이라 목록에는 바로 나오지 않습니다 (status=pending)."""
    return repo.create_tool(body.model_dump())


@router.post("/{tool_id}/use", response_model=Tool)
def count_use(tool_id: str, repo: Repository = Depends(get_repository)):
    """'실행하기'를 누를 때 사용 수 +1."""
    tool = repo.increment(tool_id, "uses")
    if tool is None:
        raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
    return tool


@router.post("/{tool_id}/remix", response_model=Tool)
def count_remix(tool_id: str, repo: Repository = Depends(get_repository)):
    """'프롬프트 가져가기'를 누를 때 리믹스 수 +1."""
    tool = repo.increment(tool_id, "remixes")
    if tool is None:
        raise HTTPException(404, "수업 도구를 찾을 수 없습니다.")
    return tool

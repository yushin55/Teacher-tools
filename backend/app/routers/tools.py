"""수업 도구 API. 로그인 없이도 쓸 수 있고, 수정·삭제는 수정 키(X-Edit-Token 헤더)나 올린 계정(Authorization 헤더)으로 확인합니다."""

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Response

from app.config import get_settings
from app.curriculum import STANDARDS
from app.schemas import ReviewResult, SortKey, Tool, ToolCreated, ToolHtml, ToolInput, ToolSaved, Visibility, WorksheetDetail
from app.services import accounts, review_service, tool_service
from app.services.repository import Repository, get_repository
from app.services.tool_filter import filter_tools, is_public
from app.worksheets import WORKSHEETS

router = APIRouter(prefix="/api/tools", tags=["tools"])

NOT_FOUND = "수업 도구를 찾을 수 없습니다."


def _raise(err: tool_service.ToolError):
    raise HTTPException(err.status, err.message) from err


def _visible_tool(
    repo: Repository,
    tool_id: str,
    edit_token: Optional[str],
    admin_key: Optional[str],
    owner: Optional[str],
) -> dict:
    """공개된 도구는 누구나, 비공개·점검 대기·반려 도구는 올린 사람과 운영자만 볼 수 있습니다."""
    tool = repo.get_tool(tool_id)
    if tool is None:
        raise HTTPException(404, NOT_FOUND)
    mine = tool_service.can_edit(tool, edit_token, owner)
    if mine or is_public(tool):
        return {**tool, "mine": mine}
    settings = get_settings()
    is_admin = bool(settings.admin_key and admin_key == settings.admin_key)
    if is_admin:
        return tool
    raise HTTPException(404, NOT_FOUND)


@router.get("", response_model=list[Tool])
def list_tools(
    level: Optional[list[str]] = Query(None, description="초등 / 중학교 / 고등학교"),
    subject: Optional[list[str]] = Query(None, description="국어, 수학 ..."),
    q: Optional[str] = Query(None, description="검색어"),
    is_helper: Optional[bool] = Query(None, description="수업 도우미 자료만 보기"),
    sort: SortKey = "popular",
    repo: Repository = Depends(get_repository),
):
    """공개된 수업 도구 목록."""
    tools = repo.list_tools()
    if is_helper is not None:
        tools = [tool for tool in tools if bool(tool.get("isHelper")) == is_helper]
    return filter_tools(tools, level=level, subject=subject, q=q, sort=sort)


@router.post("/check", response_model=ReviewResult)
def check_tool(body: ToolInput):
    """올리기 전에 공개 전 점검만 미리 해 봅니다. (저장하지 않음)"""
    return review_service.review(body)


@router.post("", response_model=ToolCreated, status_code=201)
def create_tool(
    body: ToolInput,
    repo: Repository = Depends(get_repository),
    owner: Optional[str] = Depends(accounts.member),
):
    """자료 올리기. 점검을 통과하면 바로 공개, 아니면 운영자 확인 대기(pending).
    응답의 editToken 은 수정·삭제에 필요하니 프론트가 보관해야 합니다."""
    try:
        tool, token, review = tool_service.create_tool(repo, body, owner)
    except tool_service.ToolError as err:
        _raise(err)
    return {"tool": {**tool, "mine": True}, "editToken": token, "review": review}


@router.get("/curriculum/standards")
def standards(level: list[str] = Query(), subject: list[str] = Query()):
    return [s for s in STANDARDS.values() if s["level"] in level and s["subject"] in subject]


@router.get("/{tool_id}", response_model=Tool)
def get_tool(
    tool_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    x_admin_key: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.viewer),
):
    return _visible_tool(repo, tool_id, x_edit_token, x_admin_key, owner)


@router.get("/{tool_id}/html", response_model=ToolHtml)
def get_tool_html(
    tool_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    x_admin_key: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.viewer),
):
    """실행할 HTML. 프론트는 sandbox iframe(srcdoc) 안에서만 실행합니다."""
    _visible_tool(repo, tool_id, x_edit_token, x_admin_key, owner)
    html = repo.get_html(tool_id)
    if html is None:
        raise HTTPException(404, "HTML 로 올린 자료가 아닙니다.")
    return {"html": html}


@router.get("/{tool_id}/worksheet", response_model=WorksheetDetail)
def get_tool_worksheet(
    tool_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    x_admin_key: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.viewer),
):
    tool = _visible_tool(repo, tool_id, x_edit_token, x_admin_key, owner)
    worksheet = WORKSHEETS.get(tool_id)
    if worksheet is None and tool.get("lesson") is None:
        raise HTTPException(404, "이 게임에는 학습지가 없습니다.")
    return {**tool, "worksheet": worksheet}


@router.get("/{tool_id}/remixes", response_model=list[Tool])
def list_remixes(tool_id: str, repo: Repository = Depends(get_repository)):
    """이 도구를 리믹스한 공개 자료."""
    remixes = [t for t in repo.list_tools() if t.get("remixOf") == tool_id]
    return filter_tools(remixes, sort="latest")


@router.put("/{tool_id}", response_model=ToolSaved)
def update_tool(
    tool_id: str,
    body: ToolInput,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    """수정. 다시 점검해서 공개 여부를 정합니다."""
    try:
        tool, review = tool_service.update_tool(repo, tool_id, body, x_edit_token, owner)
    except tool_service.ToolError as err:
        _raise(err)
    return {"tool": {**tool, "mine": True}, "review": review}


@router.patch("/{tool_id}/visibility", response_model=Tool)
def set_visibility(
    tool_id: str,
    body: Visibility,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    """공개·비공개 바꾸기. 비공개 자료는 올린 사람에게만 보입니다."""
    try:
        tool = tool_service.set_private(repo, tool_id, body.private, x_edit_token, owner)
    except tool_service.ToolError as err:
        _raise(err)
    return {**tool, "mine": True}


@router.delete("/{tool_id}", status_code=204)
def delete_tool(
    tool_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    try:
        tool_service.delete_tool(repo, tool_id, x_edit_token, owner)
    except tool_service.ToolError as err:
        _raise(err)
    return Response(status_code=204)


def _count(repo: Repository, tool_id: str, field: str, by: int = 1) -> dict:
    tool = repo.get_tool(tool_id)
    if tool is None or not is_public(tool):
        raise HTTPException(404, NOT_FOUND)
    return repo.increment(tool_id, field, by)


@router.post("/{tool_id}/use", response_model=Tool)
def count_use(tool_id: str, repo: Repository = Depends(get_repository)):
    """'실행하기'를 누를 때 사용 수 +1."""
    return _count(repo, tool_id, "uses")


@router.post("/{tool_id}/view", response_model=Tool)
def count_view(tool_id: str, repo: Repository = Depends(get_repository)):
    """소개 화면을 열 때 조회 수 +1 (같은 탭에서 다시 열면 프론트가 보내지 않습니다)."""
    return _count(repo, tool_id, "views")


@router.post("/{tool_id}/save", response_model=Tool)
def count_save(tool_id: str, repo: Repository = Depends(get_repository)):
    """저장(책갈피) 수 +1. 로그인이 없어 브라우저마다 한 번씩 셉니다."""
    return _count(repo, tool_id, "saves")


@router.delete("/{tool_id}/save", response_model=Tool)
def count_unsave(tool_id: str, repo: Repository = Depends(get_repository)):
    """저장을 취소하면 -1 (0 아래로는 내려가지 않습니다)."""
    return _count(repo, tool_id, "saves", -1)

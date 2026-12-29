"""게시판 API. 선생님들께(게임 요청), 운영진에게(사이트 · AI 교육 · 기타), 모두에게(자유글) 쓰는 글과 댓글, 게임 제작 수락.

로그인 없이도 쓸 수 있습니다. 규칙은 services/board_service.py 에 있습니다.
"""

from typing import Optional
from urllib.parse import unquote

from fastapi import APIRouter, Depends, Header, HTTPException, Response

from app.config import get_settings
from app.schemas import BoardAuthor, BoardCommentInput, BoardDetail, BoardPost, BoardPostInput, BoardViews
from app.services import accounts, board_service
from app.services.board_service import Writer
from app.services.repository import Repository, get_repository
from app.services.tool_service import ToolError

router = APIRouter(prefix="/api/board", tags=["board"])


def _is_admin(key: Optional[str]) -> bool:
    admin_key = get_settings().admin_key
    return bool(admin_key and key == admin_key)


def _password(value: Optional[str]) -> Optional[str]:
    """비공개 글 비밀번호. 한글도 쓸 수 있게 화면이 encodeURIComponent 로 보냅니다."""
    return unquote(value) if value else None


def reader(
    x_edit_token: Optional[str] = Header(None),
    x_board_password: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.viewer),
) -> Writer:
    return Writer(x_edit_token, owner, password=_password(x_board_password))


def writer(
    x_edit_token: Optional[str] = Header(None),
    x_admin_key: Optional[str] = Header(None),
    x_board_password: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
) -> Writer:
    return Writer(x_edit_token, owner, _is_admin(x_admin_key), _password(x_board_password))


def _run(rule, *args):
    try:
        return rule(*args)
    except ToolError as err:
        raise HTTPException(err.status, err.message) from err


@router.get("", response_model=list[BoardPost])
def list_posts(repo: Repository = Depends(get_repository), who: Writer = Depends(reader)):
    """모든 글 (최근 순). 카테고리와 검색어는 화면에서 거릅니다."""
    return board_service.list_posts(repo, who)


@router.post("", response_model=BoardDetail, status_code=201)
def create_post(body: BoardPostInput, repo: Repository = Depends(get_repository), who: Writer = Depends(writer)):
    return _run(board_service.create_post, repo, body, who)


@router.get("/{post_id}", response_model=BoardDetail)
def get_post(post_id: str, repo: Repository = Depends(get_repository), who: Writer = Depends(reader)):
    return _run(board_service.detail, repo, post_id, who)


@router.put("/{post_id}", response_model=BoardDetail)
def update_post(
    post_id: str, body: BoardPostInput, repo: Repository = Depends(get_repository), who: Writer = Depends(writer),
):
    return _run(board_service.update_post, repo, post_id, body, who)


@router.delete("/{post_id}", status_code=204)
def delete_post(post_id: str, repo: Repository = Depends(get_repository), who: Writer = Depends(writer)):
    """글쓴이 또는 운영자. 댓글과 수락도 함께 지웁니다."""
    _run(board_service.delete_post, repo, post_id, who)
    return Response(status_code=204)


@router.post("/{post_id}/view", response_model=BoardViews)
def count_view(post_id: str, repo: Repository = Depends(get_repository)):
    return {"views": _run(board_service.count_view, repo, post_id)}


@router.post("/{post_id}/comments", response_model=BoardDetail, status_code=201)
def add_comment(
    post_id: str, body: BoardCommentInput, repo: Repository = Depends(get_repository), who: Writer = Depends(writer),
):
    """운영자 키와 함께 보내면 '운영진' 댓글이 됩니다."""
    return _run(board_service.add_comment, repo, post_id, body, who)


@router.delete("/{post_id}/comments/{comment_id}", response_model=BoardDetail)
def delete_comment(
    post_id: str, comment_id: str, repo: Repository = Depends(get_repository), who: Writer = Depends(writer),
):
    return _run(board_service.delete_comment, repo, post_id, comment_id, who)


@router.post("/{post_id}/take", response_model=BoardDetail)
def take(post_id: str, body: BoardAuthor, repo: Repository = Depends(get_repository), who: Writer = Depends(writer)):
    """게임 요청 수락. 여러 명이 동시에 수락할 수 있습니다."""
    return _run(board_service.take, repo, post_id, body, who)


@router.delete("/{post_id}/take", response_model=BoardDetail)
def untake(post_id: str, repo: Repository = Depends(get_repository), who: Writer = Depends(writer)):
    return _run(board_service.untake, repo, post_id, who)

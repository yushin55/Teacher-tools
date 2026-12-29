"""AI 교육 API. 바이브코딩 강의 영상과 교육 자료를 올리고 나눕니다.

로그인 없이도 쓸 수 있고, 수정·삭제는 수정 키(X-Edit-Token 헤더)나 올린 계정(Authorization 헤더)으로 확인합니다.
"""

from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Response

from app.config import get_settings
from app.schemas import Post, PostCreated, PostInput, PostSaved, Visibility
from app.services import accounts, post_service
from app.services.repository import Repository, get_repository
from app.services.tool_service import ToolError

router = APIRouter(prefix="/api/posts", tags=["posts"])


def _raise(err: ToolError):
    raise HTTPException(err.status, err.message) from err


@router.get("", response_model=list[Post])
def list_posts(repo: Repository = Depends(get_repository)):
    """공개된 글 (최근 순). 종류와 검색어는 화면에서 거릅니다."""
    return post_service.public_posts(repo)


@router.post("", response_model=PostCreated, status_code=201)
def create_post(
    body: PostInput,
    repo: Repository = Depends(get_repository),
    owner: Optional[str] = Depends(accounts.member),
):
    """점검을 통과하면 바로 공개, 아니면 운영자 확인 대기(pending)."""
    post, token, review = post_service.create_post(repo, body, owner)
    return {"post": {**post, "mine": True}, "editToken": token, "review": review}


@router.get("/{post_id}", response_model=Post)
def get_post(
    post_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    x_admin_key: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.viewer),
):
    key = get_settings().admin_key
    try:
        return post_service.visible_post(repo, post_id, x_edit_token, owner, bool(key and x_admin_key == key))
    except ToolError as err:
        _raise(err)


@router.put("/{post_id}", response_model=PostSaved)
def update_post(
    post_id: str,
    body: PostInput,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    """수정. 다시 점검해서 공개 여부를 정합니다."""
    try:
        post, review = post_service.update_post(repo, post_id, body, x_edit_token, owner)
    except ToolError as err:
        _raise(err)
    return {"post": {**post, "mine": True}, "review": review}


@router.patch("/{post_id}/visibility", response_model=Post)
def set_visibility(
    post_id: str,
    body: Visibility,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    try:
        post = post_service.set_private(repo, post_id, body.private, x_edit_token, owner)
    except ToolError as err:
        _raise(err)
    return {**post, "mine": True}


@router.delete("/{post_id}", status_code=204)
def delete_post(
    post_id: str,
    repo: Repository = Depends(get_repository),
    x_edit_token: Optional[str] = Header(None),
    owner: Optional[str] = Depends(accounts.member),
):
    try:
        post_service.delete_post(repo, post_id, x_edit_token, owner)
    except ToolError as err:
        _raise(err)
    return Response(status_code=204)

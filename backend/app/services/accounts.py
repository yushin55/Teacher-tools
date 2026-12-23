"""로그인한 선생님 확인. 프론트가 보낸 Firebase ID 토큰(Authorization: Bearer ...)을 검증합니다.

자료에는 계정 정보 대신 되돌릴 수 없는 프로필 id(ownerId)만 저장합니다.
이메일·구글 이름·사진은 저장하지도, 내려보내지도 않습니다.
"""

import hashlib
from typing import Optional

from fastapi import Header, HTTPException

from app import firebase


def owner_id(uid: str) -> str:
    return hashlib.sha256(uid.encode()).hexdigest()[:16]


def member(authorization: Optional[str] = Header(None)) -> Optional[str]:
    """쓰기용: 로그인하지 않았으면 None, 토큰이 잘못됐으면 오류를 냅니다."""
    if not authorization:
        return None
    try:
        return owner_id(firebase.verify_login(authorization.removeprefix("Bearer ").strip()))
    except firebase.LoginUnavailable as err:
        raise HTTPException(503, "지금은 로그인을 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.") from err
    except firebase.LoginInvalid as err:
        raise HTTPException(401, "로그인이 만료되었습니다. 다시 로그인해 주세요.") from err


def viewer(authorization: Optional[str] = Header(None)) -> Optional[str]:
    """읽기용: 토큰에 문제가 있어도 로그인하지 않은 사람처럼 공개 자료는 보여 줍니다."""
    try:
        return member(authorization)
    except HTTPException:
        return None


def required(authorization: Optional[str] = Header(None)) -> str:
    owner = member(authorization)
    if owner is None:
        raise HTTPException(401, "로그인이 필요합니다.")
    return owner

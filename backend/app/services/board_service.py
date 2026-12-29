"""게시판(요청 · 자유글 · 댓글 · 제작 수락) 규칙.

게시판은 익명입니다. 화면에는 학교급과 과목만 보입니다.
ownerId 는 이름이 적힌 공개 프로필(/users/:id)과 이어지므로 응답 모델(BoardPost, BoardReply)에 넣지 마세요.

글쓴이 확인
- 로그인하고 쓴 글은 그 계정만 고치거나 지울 수 있습니다.
- 로그인하지 않고 쓴 글은 그 브라우저의 게시판 키(X-Edit-Token)로 확인합니다. DB 에는 해시만 둡니다.
"""

import hashlib
import hmac
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import NamedTuple, Optional

from app.schemas import BoardAuthor, BoardCommentInput, BoardPostInput
from app.services.repository import Repository
from app.services.review_service import PHONE_RE, RRN_RE
from app.services.tool_service import ToolError, hash_token, token_matches

NOT_FOUND = "글을 찾을 수 없습니다. 삭제된 글일 수 있습니다."

# HOT 글: 최근 HOT_DAYS 일 안에 올라온 일반 글 가운데 조회수가 HOT_MIN_VIEWS 이상인 글을
# '조회수 + 댓글 수 × COMMENT_WEIGHT' 순으로 HOT_SIZE 개. 조회수를 가장 크게 반영하고, 같으면 조회수가 많은 글이 앞입니다.
HOT_SIZE = 3
HOT_MIN_VIEWS = 20
HOT_DAYS = 14
COMMENT_WEIGHT = 3
MIN_KEY = 20

# 비공개 글: 운영진에게 쓰는 글만 고를 수 있습니다. 글쓴이 본인과 비밀번호를 아는 사람만 내용을 봅니다.
# 비밀번호는 솔트를 붙인 PBKDF2 해시(passwordHash)로만 두고, 응답 모델에는 넣지 않습니다.
SECRET_CATEGORIES = {"site", "ai", "other"}
LOCKED_TITLE = "비밀글입니다"
WRONG_PASSWORD = "비밀번호가 맞지 않습니다."


class Writer(NamedTuple):
    """요청한 사람. 로그인했으면 owner, 아니면 브라우저의 게시판 키."""

    key: Optional[str] = None
    owner: Optional[str] = None
    admin: bool = False
    password: Optional[str] = None  # 비공개 글을 열 때 적은 비밀번호


def _is_mine(doc: dict, who: Writer) -> bool:
    if doc.get("ownerId"):
        return doc["ownerId"] == who.owner
    return token_matches(doc, who.key)


def _hash_password(password: str, salt: str = "") -> str:
    salt = salt or secrets.token_hex(8)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100_000).hex()
    return f"{salt}${digest}"


def _password_ok(post: dict, password: Optional[str]) -> bool:
    stored = post.get("passwordHash") or ""
    if not password or "$" not in stored:
        return False
    return hmac.compare_digest(stored, _hash_password(password, stored.split("$", 1)[0]))


def _secret_fields(data: BoardPostInput, post: Optional[dict] = None) -> dict:
    if not data.secret:
        return {"secret": "", "passwordHash": ""}
    if data.category not in SECRET_CATEGORIES:
        raise ToolError(400, "비공개 글은 운영진에게 쓰는 글에서만 고를 수 있습니다.")
    if data.password:
        return {"secret": data.secret, "passwordHash": _hash_password(data.password)}
    if post and post.get("passwordHash"):
        return {"secret": data.secret}
    raise ToolError(400, "비공개 글의 비밀번호를 적어 주세요.")


def _can_read(post: dict, who: Writer) -> bool:
    return not post.get("secret") or _is_mine(post, who) or _password_ok(post, who.password)


def _veil(post: dict) -> dict:
    """비공개 글의 가린 모양. 제목까지 비공개면 제목도 가립니다."""
    title = LOCKED_TITLE if post.get("secret") == "all" else post["title"]
    return {**post, "title": title, "body": "", "locked": True}


def _readable(repo: Repository, post_id: str, who: Writer) -> dict:
    post = _post(repo, post_id)
    if not _can_read(post, who):
        raise ToolError(403, WRONG_PASSWORD if who.password else "비공개 글입니다. 비밀번호를 적어 주세요.")
    return post


def _identity(who: Writer) -> dict:
    if who.owner:
        return {"ownerId": who.owner, "editTokenHash": ""}
    if not who.key or len(who.key) < MIN_KEY:
        raise ToolError(400, "브라우저를 확인하지 못했습니다. 새로고침한 뒤 다시 시도해 주세요.")
    return {"ownerId": "", "editTokenHash": hash_token(who.key)}


def _no_private_info(*texts: str) -> None:
    text = " ".join(texts)
    if PHONE_RE.search(text) or RRN_RE.search(text):
        raise ToolError(400, "전화번호나 주민등록번호로 보이는 내용이 있습니다. 누구나 보는 글이니 지우고 올려 주세요.")


def _new(who: Writer, fields: dict) -> dict:
    return {
        **fields,
        **_identity(who),
        "id": uuid.uuid4().hex[:12],
        "createdAt": datetime.now(timezone(timedelta(hours=9))).isoformat(),
    }


def _post(repo: Repository, post_id: str) -> dict:
    post = repo.get_board_post(post_id)
    if post is None:
        raise ToolError(404, NOT_FOUND)
    return post


def _own_post(repo: Repository, post_id: str, who: Writer) -> dict:
    post = _post(repo, post_id)
    if not _is_mine(post, who):
        raise ToolError(403, "직접 쓴 글만 고칠 수 있습니다. 글을 쓴 계정이나 브라우저인지 확인해 주세요.")
    return post


def hot_ids(posts: list[dict], now: Optional[datetime] = None) -> list[str]:
    now = now or datetime.now(timezone(timedelta(hours=9)))
    since = now - timedelta(days=HOT_DAYS)
    def recent(post):
        try:
            when = datetime.fromisoformat(post["createdAt"])
            return (when if when.tzinfo else when.replace(tzinfo=since.tzinfo)) >= since
        except (KeyError, ValueError):
            return False

    picks = [p for p in posts if not p.get("official") and not p.get("pinned") and not p.get("secret")
             and p.get("views", 0) >= HOT_MIN_VIEWS and recent(p)]
    picks.sort(key=lambda p: (p.get("views", 0) + COMMENT_WEIGHT * p.get("comments", 0), p.get("views", 0)), reverse=True)
    return [p["id"] for p in picks[:HOT_SIZE]]


def list_posts(repo: Repository, who: Writer) -> list[dict]:
    """최근 순. 공지(pinned)·HOT 글은 표시만 달고, 위로 올리는 것은 화면이 합니다."""
    posts = sorted(repo.list_board(), key=lambda p: p["createdAt"], reverse=True)
    hot = set(hot_ids(posts))
    shown = []
    for p in posts:
        mine = _is_mine(p, who)
        shown.append({**(p if mine or not p.get("secret") else _veil(p)), "mine": mine, "hot": p["id"] in hot})
    return shown


def detail(repo: Repository, post_id: str, who: Writer) -> dict:
    """비공개 글은 비밀번호가 없으면 가린 모양을, 틀리면 403 을 돌려줍니다."""
    post = _post(repo, post_id)
    if not _can_read(post, who):
        if who.password:
            raise ToolError(403, WRONG_PASSWORD)
        return {**_veil(post), "mine": False, "commentList": [], "takerList": []}
    replies = sorted(repo.list_board_replies(post_id), key=lambda r: r["createdAt"])
    replies = [{**r, "mine": _is_mine(r, who)} for r in replies]
    return {
        **post,
        "mine": _is_mine(post, who),
        "commentList": [r for r in replies if r["kind"] == "comments"],
        "takerList": [r for r in replies if r["kind"] == "takers"],
    }


def create_post(repo: Repository, data: BoardPostInput, who: Writer) -> dict:
    _no_private_info(data.title, data.body, data.subject)
    fields = {**data.model_dump(exclude={"password"}), **_secret_fields(data)}
    post = _new(who, {**fields, "views": 0, "comments": 0, "takers": 0})
    repo.add_board_post(post)
    return detail(repo, post["id"], who)


def update_post(repo: Repository, post_id: str, data: BoardPostInput, who: Writer) -> dict:
    post = _own_post(repo, post_id, who)
    _no_private_info(data.title, data.body, data.subject)
    if post.get("takers") and data.category != post["category"]:
        raise ToolError(400, "이미 만들어 보겠다고 한 선생님이 있어 카테고리는 바꿀 수 없습니다.")
    repo.update_board_post(post_id, {**data.model_dump(exclude={"password", "secret"}), **_secret_fields(data, post)})
    return detail(repo, post_id, who)


def delete_post(repo: Repository, post_id: str, who: Writer) -> None:
    if not who.admin:
        _own_post(repo, post_id, who)
    repo.delete_board_post(post_id)


def add_comment(repo: Repository, post_id: str, data: BoardCommentInput, who: Writer) -> dict:
    post = _readable(repo, post_id, who)
    _no_private_info(data.body, data.subject)
    reply = _new(who, {
        **data.model_dump(),
        "postId": post_id,
        "kind": "comments",
        "byAuthor": _is_mine(post, who),
        "byAdmin": who.admin,
    })
    repo.add_board_reply(reply)
    return detail(repo, post_id, who)


def delete_comment(repo: Repository, post_id: str, reply_id: str, who: Writer) -> dict:
    _readable(repo, post_id, who)
    reply = next((r for r in repo.list_board_replies(post_id) if r["id"] == reply_id and r["kind"] == "comments"), None)
    if reply is None:
        raise ToolError(404, "이미 삭제된 댓글입니다.")
    if not (who.admin or _is_mine(reply, who)):
        raise ToolError(403, "직접 쓴 댓글만 지울 수 있습니다.")
    repo.delete_board_reply(reply)
    return detail(repo, post_id, who)


def take(repo: Repository, post_id: str, data: BoardAuthor, who: Writer) -> dict:
    """게임 요청을 만들어 보겠다고 수락. 여러 명이 함께 수락할 수 있고, 한 사람은 한 번만 셉니다."""
    post = _post(repo, post_id)
    if post["category"] != "game" or post.get("official"):
        raise ToolError(400, "선생님이 올린 게임 요청 글만 수락할 수 있습니다.")
    if _is_mine(post, who):
        raise ToolError(400, "내가 올린 요청은 수락할 수 없습니다.")
    _no_private_info(data.subject)
    if not any(r["kind"] == "takers" and _is_mine(r, who) for r in repo.list_board_replies(post_id)):
        reply = _new(who, {**data.model_dump(), "postId": post_id, "kind": "takers"})
        # 두 번 눌러도 한 번만 저장되게 사람마다 같은 id 를 씁니다. 이 id 는 응답에 넣지 않습니다.
        person = reply["ownerId"] or reply["editTokenHash"]
        reply["id"] = hashlib.sha256(f"{post_id}:{person}".encode()).hexdigest()[:20]
        repo.add_board_reply(reply)
    return detail(repo, post_id, who)


def untake(repo: Repository, post_id: str, who: Writer) -> dict:
    for reply in repo.list_board_replies(post_id):
        if reply["kind"] == "takers" and _is_mine(reply, who):
            repo.delete_board_reply(reply)
    return detail(repo, post_id, who)


def count_view(repo: Repository, post_id: str) -> int:
    views = repo.count_board_view(post_id)
    if views is None:
        raise ToolError(404, NOT_FOUND)
    return views

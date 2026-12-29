"""게시판: 익명 표시 · 카테고리 · 댓글 · 여러 명 수락 · 조회수 · 글쓴이 확인 · 운영자."""

from concurrent.futures import ThreadPoolExecutor

import pytest

from app import firebase
from app.main import app
from app.services.repository import FirestoreRepository, LocalRepository, get_repository
from tests.conftest import ADMIN_KEY

A, B, C = ({"X-Edit-Token": name * 24} for name in "abc")
KIM = {"Authorization": "Bearer kim"}
LEE = {"Authorization": "Bearer lee"}
ENGLISH = {"school": "초등학교", "subject": "영어"}
SOCIAL = {"school": "고등학교", "subject": "통합사회"}


@pytest.fixture(autouse=True)
def _login(monkeypatch):
    monkeypatch.setattr(firebase, "verify_login", lambda token: token + "-uid")


def make(**overrides):
    return {"category": "game", "title": "영어 단어 게임", "body": "영어 단어로 하는 모둠 게임이 있으면 좋겠습니다.", **ENGLISH, **overrides}


def write(client, headers=A, **overrides):
    res = client.post("/api/board", json=make(**overrides), headers=headers)
    assert res.status_code == 201, res.text
    return res.json()


def path(post):
    return f"/api/board/{post['id']}"


def test_post_shows_school_and_subject(client):
    post = write(client, **SOCIAL)
    listed = [p for p in client.get("/api/board").json() if not p["official"]]
    assert [(p["id"], p["school"], p["subject"], p["mine"]) for p in listed] == [(post["id"], "고등학교", "통합사회", False)]
    assert next(p for p in client.get("/api/board", headers=A).json() if p["id"] == post["id"])["mine"]


def test_nothing_that_identifies_the_writer_is_sent(client):
    post = write(client, KIM)
    client.post(path(post) + "/comments", json={**ENGLISH, "body": "의견입니다"}, headers=KIM)
    client.post(path(post) + "/take", json=SOCIAL, headers=LEE)
    client.post(path(post) + "/take", json=SOCIAL, headers=B)
    text = client.get("/api/board").text + client.get(path(post), headers=LEE).text
    assert "ownerId" not in text and "editTokenHash" not in text and "uid" not in text
    assert all(set(t) == {"school", "subject", "createdAt", "mine"} for t in client.get(path(post)).json()["takerList"])


@pytest.mark.parametrize("bad", [
    {"category": "notice"}, {"school": "대학교"}, {"subject": "  "}, {"title": " a "}, {"body": " "}, {"body": "가" * 5001},
])
def test_invalid_posts_are_refused(client, bad):
    assert client.post("/api/board", json=make(**bad), headers=A).status_code == 422


def test_private_info_is_refused_everywhere(client):
    post = write(client)
    assert client.post("/api/board", json=make(body="연락은 010-1234-5678"), headers=A).status_code == 400
    assert client.put(path(post), json=make(body="연락은 010-1234-5678"), headers=A).status_code == 400
    assert client.post(path(post) + "/comments", json={**ENGLISH, "body": "010 1234 5678"}, headers=B).status_code == 400
    assert client.get(path(post)).json()["comments"] == 0


def test_writing_needs_a_browser_key_or_login(client):
    assert client.post("/api/board", json=make()).status_code == 400
    assert client.post("/api/board", json=make(), headers={"X-Edit-Token": "short"}).status_code == 400


def test_several_teachers_take_one_request(client):
    post = write(client)
    for headers in (B, C, KIM, B):  # B 가 두 번 눌러도 한 명입니다
        taken = client.post(path(post) + "/take", json=SOCIAL, headers=headers)
        assert taken.status_code == 200
        assert [t["mine"] for t in taken.json()["takerList"]].count(True) == 1
    assert client.get("/api/board").json()[0]["takers"] == 3

    left = client.delete(path(post) + "/take", headers=B).json()
    assert left["takers"] == len(left["takerList"]) == 2
    assert client.delete(path(post) + "/take", headers=B).json()["takers"] == 2
    assert client.post(path(post) + "/take", json=SOCIAL, headers=B).json()["takers"] == 3


def test_only_other_peoples_game_requests_can_be_taken(client):
    assert client.post(path(write(client)) + "/take", json=ENGLISH, headers=A).status_code == 400
    for category in ("help", "site", "ai", "other", "free", "promo", "review"):
        assert client.post(path(write(client, category=category)) + "/take", json=ENGLISH, headers=B).status_code == 400
    assert client.post("/api/board/none/take", json=ENGLISH, headers=B).status_code == 404


def test_category_is_fixed_once_taken(client):
    post = write(client)
    assert client.put(path(post), json=make(category="free"), headers=A).json()["category"] == "free"
    client.put(path(post), json=make(), headers=A)
    client.post(path(post) + "/take", json=SOCIAL, headers=B)
    assert client.put(path(post), json=make(category="free"), headers=A).status_code == 400
    assert client.put(path(post), json=make(title="고친 제목"), headers=A).json()["takers"] == 1


def test_comments(client):
    post = write(client)
    client.post(path(post) + "/comments", json={**SOCIAL, "body": "첫 의견"}, headers=B)
    detail = client.post(path(post) + "/comments", json={**ENGLISH, "body": "답글"}, headers=A).json()
    assert [(c["body"], c["byAuthor"], c["mine"]) for c in detail["commentList"]] == [("첫 의견", False, False), ("답글", True, True)]
    first = path(post) + "/comments/" + detail["commentList"][0]["id"]
    assert client.delete(first, headers=A).status_code == 403
    assert client.delete(first, headers=B).json()["comments"] == 1
    assert client.delete(first, headers=B).status_code == 404


def test_only_the_writer_edits_and_deletes(client):
    post = write(client)
    for headers in ({}, B, KIM):
        assert client.put(path(post), json=make(), headers=headers).status_code == 403
        assert client.delete(path(post), headers=headers).status_code == 403
    client.post(path(post) + "/comments", json={**SOCIAL, "body": "의견"}, headers=B)
    assert client.delete(path(post), headers=A).status_code == 204
    assert client.get(path(post)).status_code == 404
    assert app.dependency_overrides[get_repository]().list_board_replies(post["id"]) == []


def test_account_post_is_not_open_to_others_on_a_shared_computer(client):
    post = write(client, {**A, **KIM})
    assert client.get(path(post), headers=KIM).json()["mine"]
    for headers in (A, {**A, **LEE}):
        assert not client.get(path(post), headers=headers).json()["mine"]
        assert client.delete(path(post), headers=headers).status_code == 403


def test_views(client):
    post = write(client)
    client.get(path(post))
    assert client.post(path(post) + "/view").json() == {"views": 1}
    assert client.post(path(post) + "/view").json() == {"views": 2}
    assert client.get("/api/board").json()[0]["views"] == 2
    assert client.post("/api/board/none/view").status_code == 404


def test_operator_answers_and_removes(client):
    post = write(client, category="site")
    admin = {**C, "X-Admin-Key": ADMIN_KEY}
    answer = client.post(path(post) + "/comments", json={**SOCIAL, "body": "반영했습니다"}, headers=admin).json()["commentList"][0]
    assert answer["byAdmin"]
    fake = client.post(path(post) + "/comments", json={**SOCIAL, "body": "가짜"}, headers={**B, "X-Admin-Key": "x"}).json()
    assert not fake["commentList"][1]["byAdmin"]
    assert client.delete(path(post) + "/comments/" + fake["commentList"][1]["id"], headers=admin).status_code == 200
    assert client.delete(path(post), headers=admin).status_code == 204


def test_local_storage_keeps_counts_when_many_people_act_at_once(client, tmp_path):
    file = tmp_path / "board.sqlite3"
    repo = LocalRepository(file)
    app.dependency_overrides[get_repository] = lambda: repo
    post = write(client)

    def act(i):
        headers = {"X-Edit-Token": f"teacher-{i % 12:02d}-" + "k" * 20}  # 12명이 두 번씩
        client.post(path(post) + "/take", json=SOCIAL, headers=headers)
        client.post(path(post) + "/view")

    with ThreadPoolExecutor(8) as pool:
        list(pool.map(act, range(24)))
    saved = LocalRepository(file)
    assert (saved.get_board_post(post["id"])["takers"], saved.get_board_post(post["id"])["views"]) == (12, 24)
    assert len(saved.list_board_replies(post["id"])) == 12
    repo.delete_board_post(post["id"])
    assert all(p["official"] for p in LocalRepository(file).list_board()) and LocalRepository(file).list_board_replies(post["id"]) == []


def test_firestore_changes_reply_and_count_together(monkeypatch):
    """실제 DB 에 연결하지 않고, 한 번에 보내는 변경 내용만 확인합니다."""
    from google.api_core.exceptions import AlreadyExists, NotFound
    from google.auth.credentials import AnonymousCredentials
    from google.cloud import firestore
    from google.cloud.firestore_v1.batch import WriteBatch

    sent = []
    monkeypatch.setattr(WriteBatch, "commit", lambda self, **_: sent.append(self._write_pbs))
    repo = FirestoreRepository(firestore.Client(project="test", credentials=AnonymousCredentials()))
    reply = {"id": "r1", "postId": "p1", "kind": "takers", **SOCIAL}
    repo.add_board_reply(reply)
    repo.delete_board_reply(reply)
    for writes, by in zip(sent, (1, -1), strict=True):
        assert writes[0].update.name.endswith("/board/p1")
        transform = writes[0].update_transforms[0]
        assert transform.field_path == "takers" and transform.increment.integer_value == by
    assert sent[0][1].update.name.endswith("/board_replies/r1") and sent[0][1].current_document.exists is False
    assert sent[1][1].delete.endswith("/board_replies/r1") and sent[1][1].current_document.exists is True

    for error in (AlreadyExists("x"), NotFound("x")):  # 두 번 누름, 그사이 지워짐
        def fail(self, error=error, **_):
            raise error
        monkeypatch.setattr(WriteBatch, "commit", fail)
        repo.add_board_reply(reply)


def test_official_posts_are_there_from_the_start(client):
    listed = client.get("/api/board").json()
    official = {p["id"]: p for p in listed if p["official"]}
    assert set(official) == {"notice-howto", "example-game", "example-site", "example-free", "example-promo"}
    assert official["notice-howto"]["pinned"] and official["notice-howto"]["category"] == "notice"
    assert official["example-game"]["author"] == "운영진" and not official["example-game"]["pinned"]
    assert not any(p["hot"] for p in listed)  # 글이 없으면 HOT 글도 없다
    assert client.post("/api/board/example-game/take", json=SOCIAL, headers=A).status_code == 400


def test_hot_posts_favour_views_then_comments():
    from datetime import datetime, timedelta, timezone
    from app.services.board_service import hot_ids
    now = datetime(2026, 12, 29, tzinfo=timezone(timedelta(hours=9)))
    day = lambda n: (now - timedelta(days=n)).isoformat()
    posts = [
        {"id": "many-views", "views": 90, "comments": 0, "createdAt": day(1)},
        {"id": "talked", "views": 40, "comments": 12, "createdAt": day(1)},   # 40 + 36 = 76
        {"id": "some", "views": 50, "comments": 2, "createdAt": day(2)},      # 56
        {"id": "fourth", "views": 30, "comments": 0, "createdAt": day(2)},
        {"id": "few-views", "views": 5, "comments": 30, "createdAt": day(1)},  # 조회수가 모자람
        {"id": "old", "views": 500, "comments": 9, "createdAt": day(20)},     # 2주가 지남
        {"id": "notice", "views": 900, "comments": 0, "createdAt": day(1), "official": True, "pinned": True},
    ]
    assert hot_ids(posts, now) == ["many-views", "talked", "some"]


def test_official_text_comes_from_code_and_counts_from_storage(tmp_path):
    file = tmp_path / "board.sqlite3"
    repo = LocalRepository(file)
    title = repo.get_board_post("notice-howto")["title"]
    repo.count_board_view("notice-howto")
    repo.update_board_post("notice-howto", {"title": "예전 제목", "body": "예전 내용"})  # 코드에서 글을 고치기 전에 저장된 상태
    saved = LocalRepository(file).get_board_post("notice-howto")
    assert (saved["title"], saved["views"]) == (title, 1) and saved["body"] != "예전 내용"


def _shown(client, post, headers=B):
    return next(p for p in client.get("/api/board", headers=headers).json() if p["id"] == post["id"])


def test_secret_post_hides_body_and_maybe_title(client):
    body_only = write(client, category="site", title="사이트 오류 신고", secret="body", password="1234")
    whole = write(client, category="ai", title="강의 요청", secret="all", password="한글비번")
    assert "passwordHash" not in body_only and "password" not in body_only

    seen = _shown(client, body_only)
    assert seen["locked"] and seen["title"] == "사이트 오류 신고" and seen["body"] == ""
    seen = _shown(client, whole)
    assert seen["locked"] and seen["title"] == "비밀글입니다" and seen["body"] == ""
    assert not _shown(client, whole, A)["locked"]  # 글쓴이에게는 그대로

    locked = client.get(path(whole), headers=B).json()
    assert locked["locked"] and locked["body"] == "" and locked["commentList"] == []
    assert client.get(path(whole), headers={**B, "X-Board-Password": "0000"}).status_code == 403
    opened = client.get(path(whole), headers={**B, "X-Board-Password": "%ED%95%9C%EA%B8%80%EB%B9%84%EB%B2%88"}).json()
    assert not opened["locked"] and opened["title"] == "강의 요청"


def test_secret_post_comments_need_the_password(client):
    post = write(client, category="other", secret="body", password="abcd")
    comment = {"body": "확인했습니다", **SOCIAL}
    assert client.post(path(post) + "/comments", json=comment, headers=B).status_code == 403
    res = client.post(path(post) + "/comments", json=comment, headers={**B, "X-Board-Password": "abcd"})
    assert res.status_code == 201 and res.json()["commentList"][0]["body"] == "확인했습니다"


def test_secret_rules(client):
    assert client.post("/api/board", json=make(category="free", secret="body", password="1234"), headers=A).status_code == 400
    assert client.post("/api/board", json=make(category="site", secret="body"), headers=A).status_code == 400
    assert client.post("/api/board", json=make(category="site", secret="body", password="12"), headers=A).status_code == 422
    post = write(client, category="site", secret="all", password="1234")
    # 비밀번호를 비워 두고 고치면 원래 비밀번호를 그대로 씁니다
    assert client.put(path(post), json=make(category="site", secret="body"), headers=A).status_code == 200
    assert not client.get(path(post), headers={**B, "X-Board-Password": "1234"}).json()["locked"]
    # 공개로 바꾸면 누구나 봅니다
    client.put(path(post), json=make(category="site"), headers=A)
    assert not _shown(client, post)["locked"]

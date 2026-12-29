"""AI 교육 글: 올리기 · 점검 · 수정 키 · 공개 여부 · 운영자 · 프로필."""

from pathlib import Path
from unittest.mock import patch

import pytest

from app import firebase
from app.config import get_settings
from app.sample_posts import SAMPLE_POSTS
from app.schemas import AiReview, ReviewItem
from app.services import accounts, ai_service
from app.services.repository import LocalRepository
from tests.conftest import ADMIN_KEY

ADMIN = {"X-Admin-Key": ADMIN_KEY}
PUBLIC = Path(__file__).resolve().parents[2] / "frontend" / "public"


def make_post(**overrides):
    return {
        "kind": "video",
        "title": "분수 게임 만드는 과정",
        "desc": "AI에게 부탁해 분수 게임을 만드는 과정입니다.",
        "url": "https://youtu.be/abcdefghijk",
        "author": "김쌤",
        "sourceConfirmed": True,
        **overrides,
    }


def create(client, **overrides):
    res = client.post("/api/posts", json=make_post(**overrides))
    assert res.status_code == 201, res.text
    return res.json()


def ids(client):
    return [p["id"] for p in client.get("/api/posts").json()]


def test_samples_are_listed_and_their_files_exist(client):
    posts = {p["id"]: p for p in client.get("/api/posts").json()}
    assert {p["kind"] for p in posts.values()} == {"video", "doc"}
    for post in SAMPLE_POSTS.values():
        shown = posts[post["id"]]
        assert shown["title"] == post["title"]
        assert [x["title"] for x in shown["lessons"]] == [x["title"] for x in post.get("lessons", [])]
        links = [shown["image"], *(x for lesson in shown["lessons"] or [shown] for x in (lesson["url"], lesson["image"]))]
        for link in links:
            assert (PUBLIC / link.lstrip("/")).stat().st_size > 1000, link


def test_samples_cannot_be_changed(client):
    for post_id in SAMPLE_POSTS:
        assert client.put(f"/api/posts/{post_id}", json=make_post()).status_code == 403
        assert client.delete(f"/api/posts/{post_id}").status_code == 403
        assert client.delete(f"/api/admin/posts/{post_id}", headers=ADMIN).status_code == 404
        assert client.post(f"/api/admin/posts/{post_id}/reject", headers=ADMIN).status_code == 404


def test_post_is_published_first_in_list_without_secrets(client):
    saved = create(client)
    assert saved["review"]["passed"] and saved["post"]["mine"]
    listed = client.get("/api/posts").json()
    assert listed[0]["id"] == saved["post"]["id"]
    assert listed[0]["mine"] is False
    assert "editTokenHash" not in listed[0] and "editToken" not in listed[0]


@pytest.mark.parametrize("bad", [
    {"url": ""},                                  # 영상인데 링크가 없음
    {"kind": "doc", "url": "", "body": "  "},     # 자료인데 링크도 본문도 없음
    {"url": "javascript:alert(1)"},
    {"image": "data:text/html,x"},
    {"kind": "game"},
    {"title": " a "},
])
def test_invalid_posts_are_refused(client, bad):
    assert client.post("/api/posts", json=make_post(**bad)).status_code == 422


def test_document_can_be_text_only(client):
    assert create(client, kind="doc", url="", body="프롬프트 모음")["post"]["body"] == "프롬프트 모음"


@pytest.mark.parametrize("problem", [{"body": "문의 010-1234-5678"}, {"sourceConfirmed": False}])
def test_flagged_post_waits_for_admin(client, problem):
    saved = create(client, **problem)
    post_id, token = saved["post"]["id"], {"X-Edit-Token": saved["editToken"]}
    assert saved["post"]["status"] == "pending"
    assert post_id not in ids(client)
    assert client.get(f"/api/posts/{post_id}").status_code == 404
    assert client.get(f"/api/posts/{post_id}", headers=token).json()["mine"] is True
    assert client.get(f"/api/posts/{post_id}", headers=ADMIN).status_code == 200

    assert [p["id"] for p in client.get("/api/admin/posts", headers=ADMIN).json()] == [post_id]
    assert client.post(f"/api/admin/posts/{post_id}/publish", headers=ADMIN).json()["status"] == "published"
    assert post_id in ids(client)
    client.post(f"/api/admin/posts/{post_id}/reject", headers=ADMIN)
    assert post_id not in ids(client)
    assert client.delete(f"/api/admin/posts/{post_id}", headers=ADMIN).status_code == 204
    assert client.get(f"/api/posts/{post_id}", headers=ADMIN).status_code == 404


def test_admin_routes_need_key(client):
    assert client.get("/api/admin/posts").status_code == 401


def test_only_the_writer_can_edit_hide_and_delete(client):
    saved = create(client)
    url, token = f"/api/posts/{saved['post']['id']}", {"X-Edit-Token": saved["editToken"]}
    assert client.put(url, json=make_post(title="가로채기")).status_code == 403
    assert client.patch(f"{url}/visibility", json={"private": True}).status_code == 403
    assert client.delete(url, headers={"X-Edit-Token": "wrong"}).status_code == 403

    changed = client.put(url, json=make_post(title="고친 제목"), headers=token).json()["post"]
    assert changed["title"] == "고친 제목" and changed["createdAt"] == saved["post"]["createdAt"]
    assert client.patch(f"{url}/visibility", json={"private": True}, headers=token).json()["private"] is True
    assert client.get(url).status_code == 404
    assert client.delete(url, headers=token).status_code == 204
    assert client.get(url, headers=token).status_code == 404


def test_edit_is_reviewed_again(client):
    saved = create(client)
    res = client.put(f"/api/posts/{saved['post']['id']}", json=make_post(body="010-1234-5678"),
                     headers={"X-Edit-Token": saved["editToken"]})
    assert res.json()["post"]["status"] == "pending"


def test_ai_review_runs_when_key_is_set(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "gemini_api_key", "test")
    answer = AiReview(items=[ReviewItem(check="내용", passed=False, reason="광고로 보입니다.")], summary="")
    with patch.object(ai_service, "review_post", return_value=answer) as call:
        saved = create(client)
    call.assert_called_once()
    assert saved["review"]["ai"] is True and saved["post"]["status"] == "pending"


def test_account_owns_post_and_profile_shows_it(client, monkeypatch):
    monkeypatch.setattr(firebase, "verify_login", lambda token: token)
    login, owner = {"Authorization": "Bearer kim"}, accounts.owner_id("kim")
    shown = client.post("/api/posts", json=make_post(), headers=login).json()["post"]
    hidden = client.post("/api/posts", json=make_post(private=True), headers=login).json()["post"]
    assert shown["ownerId"] == owner
    assert {p["id"] for p in client.get("/api/users/me/posts", headers=login).json()} == {shown["id"], hidden["id"]}

    profile = client.get(f"/api/users/{owner}").json()
    assert profile["name"] == "김쌤" and profile["tools"] == [] and profile["hidden"] == 0
    assert [p["id"] for p in profile["posts"]] == [shown["id"]]
    assert client.get(f"/api/users/{owner}", headers=login).json()["hidden"] == 1
    assert client.delete(f"/api/posts/{shown['id']}", headers={"Authorization": "Bearer lee"}).status_code == 403
    assert client.delete(f"/api/posts/{shown['id']}", headers=login).status_code == 204


def test_local_storage_keeps_posts_after_restart(tmp_path):
    path = tmp_path / "t.sqlite3"
    LocalRepository(path).save_post({"id": "a", "title": "하나", "createdAt": "2027-01-01"})
    LocalRepository(path).save_post({"id": "a", "title": "둘", "createdAt": "2027-01-01"})
    assert LocalRepository(path).get_post("a")["title"] == "둘"
    LocalRepository(path).delete_post("a")
    assert [p["id"] for p in LocalRepository(path).list_posts()] == list(SAMPLE_POSTS)

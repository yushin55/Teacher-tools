"""올린 사람 프로필 · 비공개 · 계정으로 관리하기."""

import pytest

from app import firebase
from tests.test_upload import make_body

KIM = {"Authorization": "Bearer kim"}
LEE = {"Authorization": "Bearer lee"}


@pytest.fixture(autouse=True)
def _login(monkeypatch):
    def verify(token):
        if token not in ("kim", "lee"):
            raise firebase.LoginInvalid(token)
        return token + "-uid"

    monkeypatch.setattr(firebase, "verify_login", verify)


def upload(client, headers=None, **body):
    res = client.post("/api/tools", json=make_body(isGame=True, **body), headers=headers or {})
    assert res.status_code == 201, res.text
    return res.json()


def titles(client, owner, headers=None):
    return [t["title"] for t in client.get(f"/api/users/{owner}", headers=headers or {}).json()["tools"]]


def test_profile_lists_every_public_upload_of_that_person_only(client):
    first = upload(client, KIM, title="첫 게임")["tool"]
    upload(client, KIM, title="둘째 게임")
    upload(client, LEE, title="다른 사람 게임")  # 작성자 이름이 같아도 섞이지 않습니다
    upload(client, title="로그인 없이 올린 게임")
    profile = client.get(f"/api/users/{first['ownerId']}").json()
    assert sorted(t["title"] for t in profile["tools"]) == ["둘째 게임", "첫 게임"]
    assert profile["name"] == "김쌤" and not profile["mine"]


def test_account_details_never_leave_the_server(client):
    tool = upload(client, KIM)["tool"]
    text = client.get(f"/api/users/{tool['ownerId']}").text + client.get("/api/tools").text
    assert "kim-uid" not in text and "editTokenHash" not in text


def test_private_upload_is_hidden_everywhere_except_from_its_owner(client):
    tool = upload(client, KIM, title="비밀 게임", private=True)["tool"]
    path, owner = f"/api/tools/{tool['id']}", tool["ownerId"]
    for headers in ({}, LEE, {"Authorization": "Bearer broken"}):
        assert titles(client, owner, headers) == []
        assert client.get(f"/api/users/{owner}", headers=headers).json()["hidden"] == 0
        assert client.get(path, headers=headers).status_code == 404
        assert client.get(path + "/html", headers=headers).status_code == 404
    assert client.post(path + "/view").status_code == 404
    assert client.post("/api/ai/remix", json={"tool_id": tool["id"]}).status_code == 404
    assert tool["id"] not in [t["id"] for t in client.get("/api/tools").json()]

    assert client.get(path, headers=KIM).json()["mine"]
    assert client.get(path + "/html", headers=KIM).status_code == 200
    assert client.get("/api/users/me", headers=KIM).json()["hidden"] == 1
    assert [t["title"] for t in client.get("/api/users/me/tools", headers=KIM).json()] == ["비밀 게임"]


def test_owner_switches_visibility_without_edit_token(client):
    tool = upload(client, KIM, title="공개 게임")["tool"]
    path = f"/api/tools/{tool['id']}/visibility"
    assert client.patch(path, json={"private": True}).status_code == 403
    assert client.patch(path, json={"private": True}, headers=LEE).status_code == 403
    assert client.patch(path, json={"private": True}, headers=KIM).json()["private"]
    assert titles(client, tool["ownerId"]) == []
    assert not client.patch(path, json={"private": False}, headers=KIM).json()["private"]
    assert titles(client, tool["ownerId"]) == ["공개 게임"]


def test_making_public_does_not_skip_review(client):
    risky = '<input type="tel" placeholder="학부모 연락처">'
    tool = upload(client, KIM, html=risky, private=True)["tool"]
    client.patch(f"/api/tools/{tool['id']}/visibility", json={"private": False}, headers=KIM)
    assert tool["status"] == "pending"
    assert client.get(f"/api/tools/{tool['id']}").status_code == 404


def test_edit_keeps_private_when_not_sent_and_links_anonymous_upload(client):
    made = upload(client, private=True)
    path, key = f"/api/tools/{made['tool']['id']}", {"X-Edit-Token": made["editToken"]}
    assert made["tool"]["ownerId"] == ""
    saved = client.put(path, json=make_body(title="고친 게임"), headers={**key, **KIM}).json()["tool"]
    assert saved["private"] and saved["ownerId"]
    again = client.put(path, json=make_body(title="또 고친 게임"), headers={**key, **LEE}).json()["tool"]
    assert again["ownerId"] == saved["ownerId"]  # 한번 정해진 주인은 바뀌지 않습니다
    assert client.delete(path, headers=LEE).status_code == 403
    assert client.delete(path, headers=KIM).status_code == 204


def test_bad_login_blocks_writing_but_not_reading(client):
    bad = {"Authorization": "Bearer broken"}
    assert client.post("/api/tools", json=make_body(), headers=bad).status_code == 401
    assert client.get("/api/users/me").status_code == 401
    public = upload(client)["tool"]
    assert client.get(f"/api/tools/{public['id']}", headers=bad).status_code == 200

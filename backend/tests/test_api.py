"""기본 API 테스트 (Firebase·Vertex 키 없이 메모리 저장소로 실행).

실행 (backend 폴더에서):  pytest
"""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["ok"] is True


def test_list_tools_sorted_by_popular():
    tools = client.get("/api/tools").json()
    assert len(tools) > 0
    uses = [t["uses"] for t in tools]
    assert uses == sorted(uses, reverse=True)


def test_filter_and_search():
    tools = client.get("/api/tools", params={"level": "초등", "subject": "수학"}).json()
    assert all(t["level"] == "초등" and t["subject"] == "수학" for t in tools)

    found = client.get("/api/tools", params={"q": "받아쓰기"}).json()
    assert any(t["id"] == "dictation-quiz" for t in found)


def test_use_counter():
    before = client.get("/api/tools/group-timer").json()["uses"]
    after = client.post("/api/tools/group-timer/use").json()["uses"]
    assert after == before + 1


def test_unknown_tool_404():
    assert client.get("/api/tools/nope").status_code == 404


def test_create_tool_is_pending():
    body = {
        "title": "테스트 도구",
        "level": "초등",
        "subject": "국어",
        "desc": "설명",
        "tool": "Claude",
        "prompt": "프롬프트",
    }
    created = client.post("/api/tools", json=body).json()
    assert created["status"] == "pending"
    ids = [t["id"] for t in client.get("/api/tools").json()]
    assert created["id"] not in ids


def test_faqs():
    faqs = client.get("/api/faqs").json()
    assert [f["order"] for f in faqs] == sorted(f["order"] for f in faqs)


def test_beta_signup_validates_email():
    assert client.post("/api/beta", json={"email": "teacher@school.kr"}).status_code == 201
    assert client.post("/api/beta", json={"email": "not-an-email"}).status_code == 422


def test_ai_without_key_returns_503():
    res = client.post("/api/ai/remix", json={"tool_id": "dictation-quiz", "level": "중학교"})
    assert res.status_code == 503

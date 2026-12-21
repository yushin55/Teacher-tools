"""기본 API 테스트 (Firebase·Vertex 키 없이 메모리 저장소로 실행).

실행 (backend 폴더에서):  pytest
"""



def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["ok"] is True


def test_list_tools_sorted_by_popular(client):
    tools = client.get("/api/tools").json()
    assert len(tools) > 0
    uses = [t["uses"] for t in tools]
    assert uses == sorted(uses, reverse=True)


def test_filter_and_search(client):
    tools = client.get("/api/tools", params={"level": "초등", "subject": "수학"}).json()
    assert all(t["level"] == "초등" and t["subject"] == "수학" for t in tools)

    found = client.get("/api/tools", params={"q": "받아쓰기"}).json()
    assert any(t["id"] == "dictation-quiz" for t in found)


def test_use_counter(client):
    before = client.get("/api/tools/group-timer").json()["uses"]
    after = client.post("/api/tools/group-timer/use").json()["uses"]
    assert after == before + 1


def test_unknown_tool_404(client):
    assert client.get("/api/tools/nope").status_code == 404


def test_sample_html_runs(client):
    tool = client.get("/api/tools/group-timer").json()
    assert tool["hasHtml"] is True
    html = client.get("/api/tools/group-timer/html").json()["html"]
    assert "<html" in html
    assert client.get("/api/tools/dictation-quiz/html").status_code == 404


def test_sample_apps_pass_review():
    from app import seed_data
    from app.schemas import ToolInput
    from app.services.review_service import review

    fields = ("title", "level", "subject", "desc", "tool", "prompt", "memo", "author")
    for tool_id, html in seed_data.SAMPLE_HTML.items():
        tool = next(t for t in seed_data.TOOLS if t["id"] == tool_id)
        data = ToolInput(**{k: tool[k] for k in fields}, html=html, sourceConfirmed=True)
        assert review(data).passed, tool_id


def test_faqs(client):
    faqs = client.get("/api/faqs").json()
    assert [f["order"] for f in faqs] == sorted(f["order"] for f in faqs)


def test_beta_signup_validates_email(client):
    assert client.post("/api/beta", json={"email": "teacher@school.kr"}).status_code == 201
    assert client.post("/api/beta", json={"email": "not-an-email"}).status_code == 422


def test_ai_without_key_returns_503(client):
    res = client.post("/api/ai/remix", json={"tool_id": "dictation-quiz", "level": "중학교"})
    assert res.status_code == 503

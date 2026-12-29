import json
from pathlib import Path

from app.seed_data import TOOLS


def test_strategy_collection(client):
    games = client.get("/api/tools", params={"q": "전략 게임"}).json()
    assert len(games) == 53
    for level in ("초등", "중학교", "고등학교"):
        assert sum(game["level"] == level for game in games) >= 2
    for game in games:
        assert game["hasHtml"] and game["memo"]
        html = client.get(f"/api/tools/{game['id']}/html").json()["html"]
        assert "/*META*/" not in html and "/*GAME*/" not in html
        assert game["title"] in html
        assert "function start()" in html


def test_every_game_card_tells_what_and_how_many(client):
    games = [t for t in client.get("/api/tools").json() if t["id"].startswith("studio-") or t["id"] == "whose-side"]
    assert len(games) == 54
    for t in games:
        assert 8 <= len(t["summary"]) <= 30 and t["minutes"]
        assert 1 <= t["players"]["min"] <= t["players"]["max"]


def test_live_match_counts_as_play(client):
    room = client.post("/api/arena", json={"game": "orbit", "mode": "solo"}).json()
    client.post(f"/api/arena/{room['code']}/join", json={"name": "가"})
    client.post(f"/api/arena/{room['code']}/control", json={"token": room["token"], "action": "start", "index": 0, "phase": "lobby"})
    assert client.get("/api/tools/studio-orbit").json()["uses"] == 1


def test_frontend_game_cards_match():
    """화면은 서버가 소개·인원을 주지 않을 때 gameCards.json 을 쓴다. 두 곳의 내용이 같아야 한다."""
    path = Path(__file__).parents[2] / "frontend/src/constants/gameCards.json"
    cards = {t["id"]: {k: t[k] for k in ("summary", "players", "minutes")} for t in TOOLS if t.get("summary")}
    assert json.loads(path.read_text(encoding="utf-8")) == cards


def test_only_host_gets_round_history_after_the_match(client):
    def post(path, **body):
        return client.post("/api/arena" + path, json=body).json()
    room = post("", game="orbit", mode="solo")
    code, host = "/" + room["code"], room["token"]
    a, b = (post(code + "/join", name=n)["token"] for n in "가나")
    state = post(code + "/control", token=host, action="start", index=0, phase="lobby")
    while state["phase"] != "final":
        post(code + "/answer", token=a, index=state["index"], picks=[0])
        shown = post(code + "/control", token=host, action="reveal", index=state["index"], phase="play")
        assert all("history" not in p for p in shown["players"])
        state = post(code + "/control", token=host, action="next", index=state["index"], phase="reveal")
    rounds = {p["name"]: p for p in state["players"]}
    assert len(rounds["가"]["history"]) == 4 and rounds["나"]["history"] == [None]*4
    assert sum(r["gain"] for r in rounds["가"]["history"]) == rounds["가"]["points"]
    assert all("history" not in p for p in post(code + "/state", token=b)["players"])

def test_firestore_serves_builtin_games_from_code():
    """DB 에 예전 HTML 이 남아 있어도 기본 게임은 코드의 최신 HTML 을 준다."""
    from unittest.mock import MagicMock

    from app import seed_data
    from app.services.repository import FirestoreRepository

    db = MagicMock()
    db.collection.return_value.document.return_value.get.return_value.to_dict.return_value = {"html": "저장본"}
    repo = FirestoreRepository(db)
    assert repo.get_html("studio-vault") == seed_data.SAMPLE_HTML["studio-vault"]
    assert repo.get_html("uploaded") == "저장본"


def test_firestore_serves_builtin_text_from_code_but_keeps_counts():
    """DB 에 예전 설명이 남아 있어도 기본 게임은 코드의 설명을 주고, 조회 수와 공개 상태는 DB 값을 쓴다."""
    from unittest.mock import MagicMock

    from app.services.repository import FirestoreRepository

    def doc(tool_id):
        saved = MagicMock(id=tool_id, exists=True)
        saved.to_dict.return_value = {"desc": "예전 설명", "views": 7, "status": "pending"}
        return saved
    db = MagicMock()
    db.collection.return_value.stream.return_value = [doc("studio-vault"), doc("uploaded")]
    db.collection.return_value.document.return_value.get.return_value = doc("studio-vault")
    code = next(t for t in TOOLS if t["id"] == "studio-vault")
    repo = FirestoreRepository(db)
    vault, uploaded = repo.list_tools()
    assert vault == repo.get_tool("studio-vault")
    assert (vault["desc"], vault["about"]) == (code["desc"], code["about"])
    assert (vault["views"], vault["status"]) == (7, "pending")
    assert uploaded["desc"] == "예전 설명"


def test_every_strategy_game_has_a_detailed_description(client):
    for t in client.get("/api/tools", params={"q": "전략 게임"}).json():
        about = t["about"]
        assert len(about["story"]) >= 60 and len(about["steps"]) == 4 and all(about["steps"])
        assert about["score"] and about["learn"]


def test_every_strategy_game_connects_to_a_lesson(client):
    """도입 질문·개념·정리 문제·활동지가 게임마다 있고, 게임 화면에도 같은 내용이 들어간다."""
    for t in client.get("/api/tools", params={"q": "전략 게임"}).json():
        lesson = t["lesson"]
        assert lesson["goal"] and lesson["warmup"].endswith("?"), t["title"]
        assert len(lesson["concepts"]) == 2 and all(c["term"] and len(c["text"]) >= 15 for c in lesson["concepts"])
        assert lesson["check"]["q"] and lesson["check"]["a"]
        assert 2 <= len(lesson["sheet"]["columns"]) <= 4 and 3 <= lesson["sheet"]["rows"] <= 9
        assert t["standard"] or t["subject"] == "창체", t["title"]
        html = client.get(f"/api/tools/{t['id']}/html").json()["html"]
        assert json.dumps(lesson["warmup"], ensure_ascii=False)[1:-1] in html


def test_printable_games_offer_an_activity_with_a_teacher_key(client):
    tools = client.get("/api/tools").json()
    playable_ids = {"whose-side", "fraction-pizza", "dice-probability"}
    for tool in tools:
        tool_id = tool["id"]
        assert "worksheet" not in tool
        if tool_id.startswith("studio-") or tool_id in playable_ids:
            assert tool["hasWorksheet"], tool_id
            response = client.get(f"/api/tools/{tool_id}/worksheet")
            assert response.status_code == 200, tool_id
            worksheet = response.json()["worksheet"]
            assert worksheet["instructions"]
            assert len(worksheet["questions"]) >= 2
            assert all(q["prompt"] and q["answer"] for q in worksheet["questions"])

    assert next(t for t in tools if t["id"] == "group-timer")["hasWorksheet"] is False
    assert client.get("/api/tools/group-timer/worksheet").status_code == 404

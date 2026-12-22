import json
from pathlib import Path

from app.seed_data import TOOLS


def test_strategy_collection(client):
    games = client.get("/api/tools", params={"q": "전략 게임"}).json()
    assert len(games) == 18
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
    assert len(games) == 19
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

import pytest
from fastapi import HTTPException

from app.services.exit_note import OPEN, ExitNote, prompts_for
from app.services.inquiry_cases import CASES

TEXTS = ["두 점을 식에 넣어 확인했습니다.", "저는 부호가 방향을 알려 준다고 봅니다.", "부호가 헷갈려서 그래프를 그려 보았습니다."]


@pytest.mark.parametrize("game", OPEN)
def test_every_game_has_three_prompts(game):
    prompts = prompts_for(game)
    assert len(prompts) == 3 and all(title and ask.strip() for title, ask in prompts)
    assert prompts_for(game, True)[0][0] == "오늘 배운 것"


@pytest.mark.parametrize("game", ["rail", "liar", "treaty"])
def test_screen_only_game_collects_private_writing(client, game):
    host = client.post("/api/arena", json={"game": game, "mode": "solo", "seconds": 300, "exit": True}).json()
    base = "/api/arena/" + host["code"]
    a, b = (client.post(base+"/join", json={"name": n}).json()["token"] for n in ("1번", "2번"))

    def control(action, index, phase):
        return client.post(base+"/control", json={"token": host["token"], "action": action, "index": index, "phase": phase})
    assert control("start", 0, "lobby").is_success
    assert client.post(base+"/note", json={"token": a, "index": 1, "texts": ["짧다", *TEXTS[1:]]}).status_code == 409
    mine = client.post(base+"/note", json={"token": a, "index": 1, "texts": TEXTS})
    assert mine.is_success and "answer" not in mine.json()["problem"]
    shown = control("reveal", 1, "play").json()
    assert shown["problem"]["answer"] and shown["phase"] == "reveal"
    rows = {p["name"]: p["exit"]["texts"] for p in shown["players"]}
    assert rows == {"1번": TEXTS, "2번": None}
    # 다른 학생에게는 글이 가지 않는다
    assert TEXTS[0] not in client.post(base+"/state", json={"token": b}).text
    assert control("restart", 1, "reveal").status_code == 409


def test_live_match_continues_with_the_same_students(client):
    host = client.post("/api/arena", json={"game": "marble", "mode": "solo"}).json()
    base = "/api/arena/" + host["code"]
    token = client.post(base+"/join", json={"name": "1번"}).json()["token"]
    state = host["state"]

    def control(action):
        r = client.post(base+"/control", json={"token": host["token"], "action": action, "index": state["index"], "phase": state["phase"]})
        assert r.is_success, r.text
        return r.json()
    state = control("start")
    rounds = state["total"]
    assert client.post(base+"/control", json={"token": host["token"], "action": "write", "index": 1, "phase": "play"}).status_code == 409
    while state["phase"] != "final":
        state = control("reveal" if state["phase"] == "play" else "next")
    state = control("write")
    assert state["exit"] and state["phase"] == "play"
    assert client.post(base+"/note", json={"token": token, "index": 1, "texts": TEXTS}).is_success
    state = control("reveal")
    assert len(state["players"][0]["history"]) == rounds and state["players"][0]["exit"]["texts"] == TEXTS


def test_inquiry_games_already_write():
    assert not set(OPEN) & set(CASES)
    note = ExitNote("rail", 60)
    with pytest.raises(HTTPException):
        note.control("start", 0, "lobby")

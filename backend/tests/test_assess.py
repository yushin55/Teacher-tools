"""AI 수준 추천: 라운드 기록, 이름을 보내지 않는 것, AI 답을 걸러 내는 것."""

import pytest

from app import vertex
from app.services import ai_service
from app.services.arena import CATALOG, Match
from app.services.inquiry_cases import CASES
from app.services.match_log import SCORING

CRITERIA = [{"name": n, "high": n + "을 잘함.", "mid": n + "을 함.", "low": n + "이 어려움."} for n in ("계산하기", "설명하기")]
PLAYED = {"id": 1, "rounds": [{"choice": "A", "gain": 10}, None, {"choice": "3", "gain": 8, "clues": 2}]}


def body(**patch):
    return {"toolId": "studio-orbit", "activity": "항로 고르기", "criteria": CRITERIA,
            "log": [{"question": "보기: A 확률 3/4", "result": "정답 A"}], "records": [PLAYED], **patch}


@pytest.fixture
def ai(monkeypatch):
    """AI 대신 정해 둔 답을 돌려주고, 무엇을 보냈는지 남긴다."""
    seen = {"prompts": [], "opinions": []}

    def fake(prompt, system, schema):
        seen["prompts"].append(prompt)
        return schema.model_validate({"participants": [{"id": i, "opinions": o} for i, o in seen["opinions"]]})
    monkeypatch.setattr(vertex, "generate_json", fake)
    return seen


def test_without_a_key_it_says_so(client):
    res = client.post("/api/ai/assess", json=body())
    assert res.status_code == 503 and "설정되지 않았습니다" in res.json()["detail"]


def test_advice_keeps_only_known_items_and_fills_the_rest(client, ai):
    ai["opinions"] = [
        (1, [{"criterion": 1, "level": "high", "reason": "1라운드에서 A를 골랐습니다."},
             {"criterion": 2, "level": "mid", "reason": "  "}, {"criterion": 9, "level": "low", "reason": "없는 요소"}]),
        (7, [{"criterion": 1, "level": "low", "reason": "없는 참가자"}])]
    res = client.post("/api/ai/assess", json=body(records=[PLAYED, {"id": 2, "rounds": [None, None]}]))
    first, second = res.json()["records"]
    assert first["items"][0] == {"name": "계산하기", "level": "high", "reason": "1라운드에서 A를 골랐습니다."}
    # 근거 없는 추천과 기록 없는 학생은 수준을 정하지 않는다.
    assert first["items"][1]["level"] == "unknown" and first["items"][1]["reason"]
    assert second["id"] == 2 and [i["level"] for i in second["items"]] == ["unknown"]*2
    prompt, = ai["prompts"]
    assert "1라운드: 선택 A, +10점" in prompt and "2라운드: 미제출" in prompt and "본 단서 2개" in prompt
    assert SCORING["orbit"] in prompt and "참가자 2" not in prompt


def test_nothing_is_sent_when_nobody_played(client, ai):
    res = client.post("/api/ai/assess", json=body(records=[{"id": 1, "rounds": [None]}]))
    assert res.is_success and not ai["prompts"]


def test_names_are_refused(client, ai):
    assert client.post("/api/ai/assess", json=body(records=[{**PLAYED, "name": "김학생"}])).status_code == 422
    assert client.post("/api/ai/assess", json=body(names=["김학생"])).status_code == 422
    assert client.post("/api/ai/assess", json=body(records=[{**PLAYED, "id": i+1} for i in range(11)])).status_code == 422
    assert not ai["prompts"]


def picks_for(room):
    if room.game == "robot":
        return room.answer
    if room.game == "forge":
        return [0, 5, 1, 6, 2]
    n = len(room.problem["options"])
    return {"vault": [0, 1, 2], "words": [0, 1, 2], "press": list(range(n)), "council": [0, 1]}.get(room.game, [0])


@pytest.mark.parametrize("game", [g for g in CATALOG if g != "chain" and g not in CASES])
def test_every_game_describes_its_rounds(client, ai, game):
    room = Match(game, "solo", 60)
    tokens = [room.join(n) for n in ("김하나", "이두리")]
    room.control("start", 0, "lobby")
    while room.phase != "final":
        room.study_until = 0
        if game == "case":
            room.control("ask-0", room.index, "play")
        room.submit(tokens[0], room.index, picks_for(room))
        room.control("reveal", room.index, "play")
        room.control("next", room.index, "reveal")
    state = room.view(room.owner)
    assert len(state["log"]) == room.index and "log" not in room.view(tokens[0])
    assert all(n["question"] and n["result"] for n in state["log"]) and SCORING[game]
    rounds = {p["name"]: p["history"] for p in state["players"]}
    # 화면이 실제로 보내는 모양 그대로 받아야 한다.
    records = [{"id": i, "rounds": r} for i, r in enumerate(rounds.values(), 1)]
    assert client.post("/api/ai/assess", json=body(toolId="studio-"+game, log=state["log"], records=records)).is_success
    assert "김하나" not in ai["prompts"][0] and "이두리" not in ai["prompts"][0]
    room.control("restart", room.index, "final")
    assert room.log == []


def test_clues_and_hints_are_recorded(client):
    room = Match("signal", "solo", 60)
    token = room.join("가")
    room.control("start", 0, "lobby")
    room.control("hint", 1, "play")
    room.submit(token, 1, [room.answer])
    room.control("reveal", 1, "play")
    assert room.history[token] == [{"gain": 8, "choice": str(room.answer+1), "clues": 2}]
    assert SCORING["chain"] and ai_service.ASSESS_SYSTEM

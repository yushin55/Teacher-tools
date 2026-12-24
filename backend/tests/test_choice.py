import pytest

from app import vertex
from app.services import choice, textbook

BOOK = """시대: 1862년 · 조선 후기
인물: 경상도 진주의 소작 농민
상황: 죽은 아버지 몫의 군포까지 내라는 독촉을 받았다.
상황: 봄에 빌린 환곡의 이자가 몇 배로 불었다.
선택: 소장을 써서 관아에 호소한다
선택: 농민들과 함께 봉기한다
선택: 고향을 떠나 떠돌아다닌다
실제: 1862년 진주 농민 봉기가 일어나 삼남 지방으로 번졌다.
핵심어: 삼정의 문란, 세도 정치"""

SCENE = {"era": "1862년", "role": "진주의 농민", "facts": ["군포 독촉"], "options": ["호소", "봉기", "떠남"],
         "history": "진주 농민 봉기", "keys": ["삼정의 문란"]}


def test_built_in_scenes_are_complete():
    for row in choice.ROUNDS:
        assert 3 <= len(row["options"]) <= 4 and 2 <= len(row["facts"]) <= 5 and row["history"] and row["keys"]


def test_textbook_scenes():
    row = textbook.parse("choice", BOOK)[0]
    assert row["options"][1] == "농민들과 함께 봉기한다" and row["keys"] == ["삼정의 문란", "세도 정치"]
    assert textbook.standalone("choice", [row]) == [row]
    with pytest.raises(ValueError, match="선택은 3~4개"):
        textbook.parse("choice", BOOK.replace("선택: 고향을 떠나 떠돌아다닌다\n", ""))
    with pytest.raises(ValueError, match="핵심어"):
        textbook.parse("choice", BOOK.replace("핵심어: 삼정의 문란, 세도 정치", ""))


def test_judge_scores_action_and_grounds(client, monkeypatch):
    seen = {}

    def fake(prompt, system, schema):
        seen["prompt"] = prompt
        return schema(action="있을 법함", action_note="가", grounds="충분", grounds_note="나", tip="다")
    monkeypatch.setattr(vertex, "generate_json", fake)
    res = client.post("/api/ai/choice", json={"scene": SCENE, "pick": 1, "reason": "수탈이 심해서 함께 봉기한다."})
    assert res.json()["points"] == 8 and "B. 봉기" in seen["prompt"] and "수탈이 심해서" in seen["prompt"]


def test_judge_without_ai_and_bad_pick(client):
    assert client.post("/api/ai/choice", json={"scene": SCENE, "pick": 0, "reason": "까닭"}).status_code == 503
    assert client.post("/api/ai/choice", json={"scene": SCENE, "pick": 3, "reason": "까닭"}).status_code == 422

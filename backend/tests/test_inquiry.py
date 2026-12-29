import pytest
from fastapi import HTTPException

from app.services.arena import CATALOG
from app.services.inquiry import InquiryMatch, gain_of
from app.services.inquiry_cases import CASES
from app.services.match_log import SCORING

TEXT = "자료를 보고 이렇게 판단한 까닭을 적었습니다"


@pytest.mark.parametrize("key", CASES)
def test_case_is_complete(key):
    case = CASES[key]
    count = len(case["options"])
    assert len(case["support"]) == len(case["counter"]) == count
    assert len(case["notes"]) == 4 and len(case["report"]) == 3
    for cards in case["support"]:
        # 어떤 의견을 골라도 처음 자료와 전체 자료에서 근거를 찾을 수 있다
        assert any(c < case["first"] for c in cards) and all(c < len(case["evidence"]) for c in cards)
    assert any(all(i not in cards for cards in case["support"]) for i in range(case["first"]))
    assert all(len(text) >= 15 for text in case["counter"])


@pytest.mark.parametrize("key", CASES)
def test_writing_reaches_only_the_host(key):
    m = InquiryMatch(key, "solo", 300)
    a, b, c = (m.join(name) for name in ("가", "나", "다"))

    def go(action):
        m.control(action, m.index, m.phase)

    go("start")
    for pick, cards, texts in ((0, [], [TEXT]), (9, [0], [TEXT]), (0, [0], ["짧다"]), (0, [5], [TEXT]), (0, [0, 0], [TEXT])):
        with pytest.raises(HTTPException):
            m.write(a, 1, pick, cards, texts)
    useful = next(i for i in m.case["support"][0] if i < m.case["first"])
    m.write(a, 1, 0, [useful], [TEXT + " A"])
    m.write(b, 1, 1, [0], [TEXT + " B"])
    with pytest.raises(HTTPException):
        m.write(a, 1, 0, [useful], [TEXT])

    def private():
        seen = m.view(c)
        given = seen.pop("given")
        assert TEXT not in str(seen) and "history" not in str(seen["players"]) and "log" not in seen
        # 받은 주장에는 누가 썼는지 나오지 않는다
        assert given is None or set(given) == {"pick", "text"}

    private()
    go("reveal")
    private()
    assert m.players[a]["points"] == 3
    assert m.view(m.owner)["players"][0]["history"]
    go("next")
    m.write(a, 2, 1, [4], [TEXT])
    m.write(b, 2, 1, [0], [TEXT])
    go("reveal")
    assert m.problem["moved"] == 1 and m.problem["counts"][1] == 2
    private()
    go("next")
    assert all(m.given[t]["text"] for t in (a, b, c))
    m.write(a, 3, 1, [], [TEXT])
    go("reveal")
    private()
    go("next")
    m.write(a, 4, None, [], [TEXT] * 3)
    go("reveal")
    go("next")
    private()
    rows = {p["name"]: p["history"] for p in m.view(m.owner)["players"]}
    assert [len(r["writing"]) for r in rows["가"]] == [1, 1, 1, 3] and rows["가"][2]["given"]
    assert rows["다"] == [None] * 4
    assert TEXT not in str(m.log)
    assert len(m.log) == 4 and all(n["question"] and n["result"] for n in m.log) and SCORING[key] and key in CATALOG
    go("restart")
    assert not m.notes and not m.given


def test_points_follow_evidence_not_opinion():
    case = {"support": [[0, 1], [2]]}
    assert gain_of(case, 0, [0, 1]) == 6 and gain_of(case, 1, [2]) == 3
    assert gain_of(case, 0, [0, 2]) == 2 and gain_of(case, 1, [0]) == 0


def test_note_route(client):
    def post(path, **body):
        return client.post("/api/arena" + path, json=body)
    room = post("", game="wilt", mode="solo", seconds=480).json()
    base = "/" + room["code"]
    token = post(base + "/join", name="3번").json()["token"]
    post(base + "/control", token=room["token"], action="start", index=0, phase="lobby")
    note = dict(index=1, pick=0, cards=[0], texts=[TEXT])
    assert post(base + "/note", token=room["token"], **note).status_code == 409
    assert post(base + "/note", token=token, **note).json()["mine"]["1"]["text"] == TEXT
    assert post(base + "/answer", token=token, index=1, picks=[0]).status_code == 409
    other = post("", game="orbit", mode="solo").json()
    who = post("/" + other["code"] + "/join", name="가").json()["token"]
    assert post("/" + other["code"] + "/note", token=who, **note).status_code == 409

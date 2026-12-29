import pytest

from app import vertex
from app.routers.arena import rooms
from app.strategy_games import GAMES

CASE = """제목: 젖은 창문
상황: 추운 아침 교실 창문 안쪽에 물방울이 맺혔다.
정답: 공기 중 수증기가 물로 변했다
오답: 비가 새어 들어왔다 / 누가 물을 뿌렸다 / 유리가 녹았다
질문: 창문 안쪽만 젖었나요? / 예
질문: 비가 왔나요? / 아니요
질문: 교실 안이 바깥보다 따뜻했나요? / 예
질문: 사람이 물을 썼나요? / 아니요
질문: 창문이 차가웠나요? / 예
해설: 수증기가 차가운 유리에 닿아 응결했습니다."""
BOOKS = {
    "press": "씨를 심었다.\n그래서 싹이 텄다.\n그 뒤 꽃이 피었다.\n\n비가 왔다.\n땅이 젖었다.\n싹이 자랐다.",
    "orbit": "2/3\n1/4",
    "forge": "6 + 3 × 7\n12 / 4 - 2 = 1\n5 x 5 + 5",
    "words": "화성암: 화강암, 현무암, 안산암\n퇴적암: 사암, 이암, 역암\n변성암: 편마암, 대리암, 규암",
    "drawer": "포유류: 개, 고래, 박쥐, 소\n조류: 참새, 까치, 오리, 닭\n어류: 붕어, 상어, 고등어, 연어",
    "case": CASE,
}
TOTALS = {"press": 2, "orbit": 2, "forge": 3, "words": 4, "drawer": 5, "case": 1}


@pytest.mark.parametrize("game", BOOKS)
def test_textbook_match(client, game):
    for _ in range(5):
        built = client.post("/api/textbook/"+game, json={"text": BOOKS[game]})
        assert built.is_success and len(built.json()["rounds"]) == TOTALS[game]
        host = client.post("/api/arena", json={"game": game, "mode": "team", "book": BOOKS[game]}).json()
        assert host["state"]["book"] and host["state"]["total"] == TOTALS[game]
        room, base = rooms[host["code"]], "/api/arena/"+host["code"]
        token = client.post(base+"/join", json={"name": "달"}).json()["token"]

        def command(action):
            return client.post(base+"/control", json={"token": host["token"], "phase": room.phase, "index": room.index, "action": action})
        assert command("start").is_success
        while room.phase != "final":
            room.study_until = 0
            if game == "case":
                assert command("ask-1").json()["problem"]["opened"] == {"1": "아니요"}
            picks = room.answer if isinstance(room.answer, list) else [room.answer]
            assert client.post(base+"/answer", json={"token": token, "index": room.index, "picks": picks}).is_success
            assert command("reveal").json()["players"][0]["gain"] == 10
            assert command("next").is_success
        assert command("close").is_success


@pytest.mark.parametrize("game,text,hint", [
    ("press", "하나.\n둘.", "3~5문장"), ("press", "가\n나\n가", "같은 문장"), ("orbit", "3/3", "진분수"), ("orbit", "오류", "분수로"),
    ("forge", "7 ÷ 2 + 1", "자연수"), ("forge", "1 + 2 + 3", "서로 다른 기호"), ("words", "가: 1, 2, 3", "3~8개"),
    ("words", "가: 1, 2, 3\n나: 4, 5, 6\n다: 7, 8, 1", "두 번"), ("drawer", BOOKS["words"], "4~12개"),
    ("case", CASE.replace("해설", "설명"), "읽지 못했습니다"), ("vault", "1", "바꿀 수 없는"), ("press", " ", "적어"),
])
def test_textbook_rejects(client, game, text, hint):
    for path, body in (("/api/textbook/"+game, {"text": text}), ("/api/arena", {"game": game, "mode": "team", "book": text})):
        result = client.post(path, json=body)
        assert result.status_code == 422 and hint in result.json()["detail"]


def test_textbook_draft(client, monkeypatch):
    page = {"text": "암석은 만들어진 과정에 따라 화성암, 퇴적암, 변성암으로 나눈다."}
    assert client.post("/api/textbook/words/draft", json=page).status_code == 503
    replies = iter(["형식이 틀린 답", "```text\n"+BOOKS["words"]+"\n```"])
    prompts = []

    def fake(prompt, system, temperature):
        prompts.append(prompt)
        return next(replies)
    monkeypatch.setattr(vertex, "generate_text", fake)
    assert client.post("/api/textbook/words/draft", json=page).json()["text"] == BOOKS["words"]
    assert "[고칠 점]" in prompts[1]
    assert client.post("/api/textbook/vault/draft", json=page).status_code == 404


QUIZ = "PDF 쪽: 4\n문제: 물이 수증기로 바뀌는 현상을 □라고 한다.\n정답: 기화\n오답: 응고 / 액화 / 융해"


def test_quiz_can_be_applied_to_each_builtin_game(client):
    for game, *_ in GAMES:
        result = client.post(f"/api/textbook/{game}", json={"quiz": True, "text": QUIZ})
        assert result.is_success
        data = result.json()
        assert data["quiz"] and data["total"] == 1
        row = data["rounds"][0]
        assert row["page"] == 4 and row["options"][row["answer"]] == "기화"
    assert client.post("/api/textbook/whose-side", json={"quiz": True, "text": QUIZ}).status_code == 422
    repeated = QUIZ.replace("응고", "기화")
    assert client.post("/api/textbook/signal", json={"quiz": True, "text": repeated}).status_code == 422


@pytest.mark.parametrize("game", ["vault", "coast", "words", "chain", "wilt"])
def test_live_quiz_follows_game_and_counts_toward_score(client, game):
    host = client.post("/api/arena", json={"game": game, "mode": "solo", "book": QUIZ, "book_quiz": True}).json()
    base = "/api/arena/" + host["code"]
    token = client.post(base+"/join", json={"name": "달"}).json()["token"]
    state = host["state"]

    def control(action):
        result = client.post(base+"/control", json={"token": host["token"], "phase": state["phase"],
                                                   "index": state["index"], "action": action})
        assert result.is_success, result.text
        return result.json()

    state = control("start")
    assert state["book"] and not state["quiz"]
    if game == "chain":
        state = control("finish")
    else:
        while not state["quiz"]:
            state = control("reveal")
            state = control("next")
    assert state["phase"] == "play" and state["total"] == state["index"]
    assert state["problem"]["page"] == 4 and "correct" not in state["problem"]
    pick = state["problem"]["options"].index("기화")
    result = client.post(base+"/answer", json={"token": token, "index": state["index"], "picks": [pick]})
    assert result.is_success and "correct" not in result.json()["problem"]
    state = control("reveal")
    assert state["problem"]["correct"] == pick and state["players"][0]["gain"] == 10
    state = control("next")
    assert state["phase"] == "final" and state["players"][0]["points"] == 10
    assert "PDF 4쪽" in state["log"][-1]["question"]
    assert not control("restart")["quiz"]
    assert control("close")["closed"]

import pytest

from app.routers.arena import rooms
from app.services import wordchain


@pytest.fixture
def game(client):
    host = client.post("/api/arena", json={"game": "chain", "mode": "team", "seconds": 20}).json()
    base = "/api/arena/"+host["code"]
    room = rooms[host["code"]]
    tokens = [client.post(base+"/join", json={"name": name}).json()["token"] for name in ("달", "해", "별")]

    class Game:
        def word(self, word="", action="say", token=None, turn=None):
            return client.post(base+"/word", json={"token": token or room.current, "action": action, "word": word,
                                                   "turn": room.turn if turn is None else turn})

        def control(self, action):
            return client.post(base+"/control", json={"token": host["token"], "phase": room.phase, "index": room.index, "action": action})

        def state(self, token=None):
            return client.post(base+"/state", json={"token": token or host["token"]}).json()
    g = Game()
    g.room, g.tokens = room, tokens
    assert g.control("start").is_success
    yield g
    rooms.pop(host["code"], None)


def follow(room):
    return next(w for w in sorted(wordchain.common()) if w[0] == room.letter and w not in room.used and w[-1] != "x")


def test_words_are_clean():
    assert set(wordchain.basic()) <= wordchain.common()
    assert all(len(w) >= 3 and meaning for w, meaning in wordchain.basic().items())
    assert {w[0] for w in wordchain.basic()} == set("abcdefghijklmnopqrstuvwxyz")


def test_chain_to_the_end(game):
    room = game.room
    seen = []
    while room.phase == "play":
        word = follow(room)
        seen.append(room.current)
        result = game.word(word.upper()+" ")
        assert result.is_success and result.json()["problem"]["chain"][-1]["word"] == word
    assert len(seen) == 15 and all(seen[i] == seen[i % 3] for i in range(15))
    links = room.links
    assert all(a["word"][-1] == b["word"][0] for a, b in zip(links, links[1:]))
    assert sum(p["points"] for p in room.players.values()) == sum(link["gain"] for link in links)
    assert len(game.state()["problem"]["chain"]) == 16
    assert game.control("restart").is_success and not room.links and not room.used


def test_rejections_and_approval(game):
    room = game.room
    room.open_with("apple")
    other = next(t for t in game.tokens if t != room.current)
    for word, hint in (("tiger", "‘e’로 시작"), ("eg", "세 글자"), ("e g g", "기호 없이"), ("코끼리", "한/영"), ("ezzzq", "사전에 없습니다")):
        result = game.word(word)
        assert result.status_code == 409 and hint in result.json()["detail"]
    assert game.word("egg", token=other).status_code == 409
    assert game.state()["problem"]["asked"] == "ezzzq"
    assert game.state(other)["problem"]["asked"] == ""
    who = room.current
    assert game.control("accept").is_success
    assert room.players[who]["points"] == 5 and room.letter == "q"
    room.open_with("cake")
    assert "이미 나온" in game.word("ezzzq").json()["detail"]


def test_hint_halves_and_timeout_passes(game):
    room = game.room
    room.open_with("apple")
    hint = game.word(action="hint").json()["problem"]["hint"]
    assert hint["mask"][0] == "e" and hint["meaning"]
    assert game.word(action="hint").status_code == 409
    who = room.current
    game.word("elephant")
    assert room.players[who]["points"] == 4
    turn, count = room.turn, len(room.links)
    room.deadline = 0
    assert game.word("tiger", turn=turn).status_code == 409  # 시간이 지난 답은 받지 않는다
    assert room.turn == turn+1 and len(room.links) == count
    game.word(action="pass")
    assert room.turn == turn+2 and len(room.links) == count+1 and room.links[-1]["name"] == ""  # 두 번 막히면 새 낱말
    assert game.control("finish").json()["phase"] == "final"

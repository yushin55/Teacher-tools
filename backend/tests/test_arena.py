import pytest

from app.routers.arena import rooms


@pytest.mark.parametrize("game", ["signal", "press", "lab", "council", "orbit", "coast", "vault", "case", "market", "relay",
                                  "drawer", "words", "forge", "robot", "atoll", "booth", "marble"])
def test_match(client, game):
    host = client.post("/api/arena", json={"game":game, "mode":"team"}).json()
    base = "/api/arena/" + host["code"]
    room = rooms[host["code"]]

    def command(action, token=host["token"]):
        return client.post(base+"/control", json={"token":token,"phase":room.phase,"index":room.index,"action":action})

    tokens = [client.post(base+"/join", json={"name":name}).json()["token"] for name in ["달","해","별"]]
    assert command("start", tokens[0]).status_code == 409
    assert command("start").is_success
    assert client.post(base+"/join", json={"name":"late"}).status_code == 409
    while room.phase != "final":
        if game == "words":
            shown = command("extend").json()["problem"]
            assert all(shown["options"]) and shown["study"] > 0 and "prompt" not in shown
            early = {"token":tokens[0], "index":room.index, "picks":room.answer}
            assert client.post(base+"/answer", json=early).status_code == 409
            room.study_until = 0
            hidden = command("extend").json()["problem"]
            assert not any(hidden["options"]) and hidden["prompt"]
        if game in ("lab","signal","atoll"):
            assert command("hint").is_success
            assert command("hint").is_success
        if game == "case":
            for i in range(3):
                assert command(f"ask-{i}").is_success
            assert command("ask-3").status_code == 409
        if game == "council":
            picks = [0,1,2]
        elif game == "coast":
            picks = [2]
        elif game == "booth":
            picks = [0]
        elif game in ("press", "vault", "case", "relay", "market",
                      "drawer", "words", "forge", "robot", "atoll", "marble"):
            picks = room.answer
        else:
            picks = [room.answer]
        for token in tokens:
            data = {"token":token, "index":room.index, "picks":picks}
            assert client.post(base+"/answer", json={**data,"picks":[-1]}).status_code == 409
            result = client.post(base+"/answer", json=data).json()
            assert not any("choice" in p for p in result["players"])
            assert "answer" not in result["problem"]
            assert client.post(base+"/answer", json=data).status_code == 409
        result = command("reveal").json()
        assert all(p["gain"] >= (0 if game=="market" else 1) for p in result["players"])
        if game in ("drawer", "words", "forge", "robot", "marble"):
            assert all(p["gain"] == 10 for p in result["players"])
        assert command("reveal").status_code == 409
        assert command("next").is_success
    if game == "coast":
        assert room.stock == 30 and "성공" in room.feedback
    assert command("restart").is_success
    assert not any(p["points"] for p in room.players.values())
    assert command("close").is_success
    assert client.post(base+"/state",json={"token":tokens[0]}).status_code == 404


def test_deadline_and_late_submission(client):
    host = client.post("/api/arena",json={"game":"signal","mode":"solo"}).json()
    base = "/api/arena/" + host["code"]
    room = rooms[host["code"]]
    token = room.join("별")
    room.control("start", 0, "lobby")
    room.deadline = 0
    vote = {"token":token, "index":1, "picks":[2]}
    assert client.post(base+"/answer",json=vote).status_code == 409
    room.control("extend",1,"play")
    assert client.post(base+"/answer",json=vote).is_success
    room.control("reveal",1,"play")
    room.control("next",1,"reveal")
    assert client.post(base+"/answer",json=vote).status_code == 409
    rooms.pop(host["code"])


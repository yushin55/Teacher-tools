"""서로 다른 시간표: 두 팀의 정보를 모아야만 답이 하나로 정해지는지 확인한다."""
from app.services.gap import ROUNDS, card, print_cards


def full(r):
    return [[c if isinstance(c, str) else c["v"] for c in row] for row in r["rows"]]


def clock(text):
    """"3:30" → 210분. 표에 오전·오후가 없으면 모두 같은 오후로 본다."""
    h, m = text.replace(" p.m.", "").replace(" a.m.", "").split(":")
    return (int(h) % 12 + (12 if "p.m." in text else 0)) * 60 + int(m)


def test_each_team_misses_exactly_what_it_asks():
    for r in ROUNDS:
        hidden = {c["hide"]: c["v"] for c in [x for row in r["rows"] for x in row] + [v for _, v in r["facts"]] if not isinstance(c, str)}
        assert hidden == {q["who"]: q["answer"] for q in r["ask"]}, r["title"]
        for q in [*r["ask"], r["plan"]]:
            assert len(set(q["options"])) == 3 and q["answer"] in q["options"]
        for who, other in ("AB", "BA"):
            mine, yours = card(r, who), card(r, other)
            blanks = [(a, b) for x, y in zip(mine["rows"] + mine["facts"], yours["rows"] + yours["facts"]) for a, b in zip(x, y) if a is None]
            assert len(blanks) == 1 and blanks[0][1] is not None   # 내 빈칸은 하나이고, 상대는 그 답을 안다


def test_plans_have_one_answer():
    club, movie, trip, lunch = ROUNDS
    ends = lambda t: clock(t.split("–")[1])
    assert [n for n, day, time, _ in full(club) if day != "Thursday" and ends(time) <= clock("5:00")] == [club["plan"]["answer"]]
    assert [n for n, a, b, _ in full(movie) if clock(a) >= clock("2:30") and clock(b) <= clock("5:00")] == [movie["plan"]["answer"]]
    in_time = [(clock(leave), n) for n, leave, arrive in full(trip) if clock(arrive) + 20 <= clock("2:30 p.m.")]
    assert max(in_time)[1] == trip["plan"]["answer"] and len(in_time) == 2
    open_by_noon = lambda t: int(t.replace(":", "")) <= 1200   # 식당은 모두 11시~12시대에 연다
    assert [n for n, opens, seats, _ in full(lunch) if open_by_noon(opens) and int(seats.split()[0]) >= 7] == [lunch["plan"]["answer"]]


def test_cards_are_printed_with_the_worksheet(client):
    cards = client.get("/api/tools/studio-gap").json()["lesson"]["cards"]
    assert cards == print_cards() and set(cards) == {"A", "B"}
    assert client.get("/api/tools/studio-vault").json()["lesson"]["cards"] is None

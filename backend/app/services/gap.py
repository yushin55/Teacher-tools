"""서로 다른 시간표(gap)의 문제. 게임 화면(sample_apps/strategy/gap.js)과 인쇄용 A·B 카드(활동지)가 함께 쓴다.

칸을 dict(v=값, hide="A") 로 적으면 A 카드에서만 비워 둔다. 두 팀이 하나씩 묻고(ask), 마지막에 함께 계획(plan)을 정한다.
답은 두 팀의 사정(notes)과 양쪽 표를 모아야만 하나로 정해져야 한다. tests/test_gap.py 가 라운드마다 확인한다.
"""


def _hide(value, who):
    return {"v": value, "hide": who}


ROUNDS = [
    {
        "title": "Club Day", "mission": "Find a club that both of you can join.", "ko": "둘 다 갈 수 있는 동아리를 찾으세요.",
        "columns": ["Club", "Day", "Time", "Place"],
        "rows": [
            ["Art Club", _hide("Tuesday", "A"), "3:30–4:30", "Art Room"],
            ["Cooking Club", "Wednesday", _hide("4:30–5:30", "B"), "Kitchen"],
            ["Book Club", "Thursday", "3:30–4:30", "Library"],
        ],
        "facts": [],
        "notes": {"A": "I have a piano lesson every Thursday.", "B": "I have to leave school at 5:00."},
        "ask": [
            {"who": "A", "ko": "Art Club이 모이는 요일", "help": "What day does ~ meet?", "options": ["Tuesday", "Thursday", "Friday"], "answer": "Tuesday"},
            {"who": "B", "ko": "Cooking Club의 활동 시간", "help": "What time does ~ start and end?", "options": ["3:00–4:00", "3:30–4:30", "4:30–5:30"], "answer": "4:30–5:30"},
        ],
        "plan": {"q": "Which club can they join together?", "options": ["Art Club", "Cooking Club", "Book Club"], "answer": "Art Club",
                 "why": "Book Club은 A의 피아노 수업과 겹치고, Cooking Club은 B가 나가야 하는 5시를 넘겨 끝납니다."},
    },
    {
        "title": "Movie Saturday", "mission": "Choose a movie you can watch from start to end.", "ko": "둘 다 처음부터 끝까지 볼 수 있는 영화를 고르세요.",
        "columns": ["Movie", "Starts", "Ends", "Theater"],
        "rows": [
            ["Star River", "2:00", "3:40", "Theater 1"],
            ["Robot Dog", _hide("3:00", "A"), _hide("4:50", "B"), "Theater 2"],
            ["Blue Island", "4:30", "6:10", "Theater 3"],
        ],
        "facts": [],
        "notes": {"A": "My soccer game ends at 2:30.", "B": "I have to leave at 5:00."},
        "ask": [
            {"who": "A", "ko": "Robot Dog이 시작하는 시각", "help": "What time does ~ start?", "options": ["2:00", "3:00", "4:00"], "answer": "3:00"},
            {"who": "B", "ko": "Robot Dog이 끝나는 시각", "help": "What time does ~ end?", "options": ["4:50", "5:20", "5:40"], "answer": "4:50"},
        ],
        "plan": {"q": "Which movie can they watch together?", "options": ["Star River", "Robot Dog", "Blue Island"], "answer": "Robot Dog",
                 "why": "Star River는 A의 경기가 끝나기 전에 시작하고, Blue Island는 B가 나가야 하는 5시를 넘겨 끝납니다."},
    },
    {
        "title": "Museum Trip", "mission": "Take the latest train that gets you in on time.", "ko": "입장 마감 전에 닿는 기차 가운데 가장 늦은 기차를 고르세요.",
        "columns": ["Train", "Leaves", "Arrives"],
        "rows": [
            ["Train 101", "9:00 a.m.", "10:10 a.m."],
            ["Train 203", "10:30 a.m.", "11:50 a.m."],
            ["Train 305", "1:00 p.m.", _hide("2:20 p.m.", "B")],
        ],
        "facts": [["Station → Museum", "20 minutes on foot"], ["Museum: last entry", _hide("2:30 p.m.", "A")]],
        "notes": {"A": "I want to sleep late. Let's take a late train.", "B": "We have to enter before the last entry."},
        "ask": [
            {"who": "A", "ko": "박물관 입장 마감 시각", "help": "What time is ~?", "options": ["2:00 p.m.", "2:30 p.m.", "5:00 p.m."], "answer": "2:30 p.m."},
            {"who": "B", "ko": "Train 305가 도착하는 시각", "help": "What time does ~ arrive?", "options": ["1:40 p.m.", "2:20 p.m.", "3:10 p.m."], "answer": "2:20 p.m."},
        ],
        "plan": {"q": "Which train should they take?", "options": ["Train 101", "Train 203", "Train 305"], "answer": "Train 203",
                 "why": "Train 305는 2시 20분에 도착해 20분을 걸으면 2시 40분이라 입장 마감 2시 30분을 넘깁니다."},
    },
    {
        "title": "Birthday Lunch", "mission": "Find a restaurant for the birthday lunch.", "ko": "생일 점심을 먹을 식당을 정하세요.",
        "columns": ["Restaurant", "Opens", "Seats", "Price for one"],
        "rows": [
            ["Pizza Garden", "11:00", _hide("6 people", "A"), "8,000 won"],
            ["Noodle House", "11:30", "10 people", "9,000 won"],
            ["Burger Town", _hide("12:30", "B"), "12 people", "7,000 won"],
        ],
        "facts": [],
        "notes": {"A": "Seven people will come.", "B": "We have to start lunch at 12:00."},
        "ask": [
            {"who": "A", "ko": "Pizza Garden에 앉을 수 있는 인원", "help": "How many people can sit at ~?", "options": ["6 people", "8 people", "10 people"], "answer": "6 people"},
            {"who": "B", "ko": "Burger Town이 여는 시각", "help": "What time does ~ open?", "options": ["11:00", "11:30", "12:30"], "answer": "12:30"},
        ],
        "plan": {"q": "Where should they have lunch?", "options": ["Pizza Garden", "Noodle House", "Burger Town"], "answer": "Noodle House",
                 "why": "Pizza Garden에는 일곱 명이 앉을 수 없고, Burger Town은 12시에 아직 문을 열지 않습니다."},
    },
]


def card(round_, who):
    """한 팀이 보는 카드. 상대에게 물어야 하는 칸은 None 으로 비운다."""
    def see(cell):
        return cell if isinstance(cell, str) else None if cell["hide"] == who else cell["v"]
    return {
        "title": round_["title"], "mission": round_["mission"], "note": round_["notes"][who], "columns": round_["columns"],
        "rows": [[see(cell) for cell in row] for row in round_["rows"]],
        "facts": [[label, see(value)] for label, value in round_["facts"]],
    }


def print_cards():
    """활동지에 함께 인쇄하는 A 카드와 B 카드."""
    return {who: [card(r, who) for r in ROUNDS] for who in ("A", "B")}

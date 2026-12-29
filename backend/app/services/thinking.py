"""사고 요소(분류·기억·식·경로·위치·눈치·확률)를 성취기준과 연결한 창작 수업 게임.

make()   한 라운드의 문제를 만든다. answer 와 hints 는 서버만 갖고 있다가 공개한다.
check()  제출 형식을 확인한다. 문제가 있으면 안내 문구를 돌려준다.
score()  한 참가자의 (점수, 선택 표시)를 계산한다.
settle() 결과 공개 때 화면에 덧붙일 값과 해설을 돌려준다.
"""
import heapq
import random
from fractions import Fraction

TOTAL = {"drawer": 5, "words": 4, "forge": 5, "robot": 4, "atoll": 4, "booth": 5, "marble": 4}
STUDY = 15  # 낱말 카드를 보여 주는 시간(초)

# ---- 표본실의 비밀 서랍 -------------------------------------------------
# 이름: (다리 수, 날개, 더듬이, 물속 생활)
ANIMALS = {
    "개": (4,0,0,0), "고양이": (4,0,0,0), "소": (4,0,0,0), "토끼": (4,0,0,0), "다람쥐": (4,0,0,0),
    "참새": (2,1,0,0), "비둘기": (2,1,0,0), "까치": (2,1,0,0), "독수리": (2,1,0,0),
    "붕어": (0,0,0,1), "고등어": (0,0,0,1), "상어": (0,0,0,1), "돌고래": (0,0,0,1),
    "뱀": (0,0,0,0), "지렁이": (0,0,0,0), "달팽이": (0,0,1,0),
    "나비": (6,1,1,0), "꿀벌": (6,1,1,0), "잠자리": (6,1,1,0), "사슴벌레": (6,1,1,0),
    "일개미": (6,0,1,0), "거미": (8,0,0,0),
}
RULES = [
    ("다리가 없다", lambda a: a[0] == 0), ("다리가 4개다", lambda a: a[0] == 4),
    ("다리가 6개다", lambda a: a[0] == 6), ("날개가 있다", lambda a: a[1]),
    ("더듬이가 있다", lambda a: a[2]), ("물속에서 산다", lambda a: a[3]),
]


def drawer(index):
    names = list(ANIMALS)
    fits = lambda rule, name: bool(RULES[rule][1](ANIMALS[name]))
    while True:
        rule = random.randrange(len(RULES))
        yes_pool = [n for n in names if fits(rule, n)]
        no_pool = [n for n in names if not fits(rule, n)]
        inside, outside = random.sample(yes_pool, 2 if len(yes_pool) < 5 else 3), random.sample(no_pool, 3)
        rest = [n for n in names if n not in inside+outside]
        options = random.sample(rest, 6)
        labels = [fits(rule, n) for n in options]
        if not 2 <= sum(labels) <= 4:
            continue
        # 보기와 어긋나지 않는 기준이 여럿이면 안 된다.
        possible = [r for r in range(len(RULES))
                    if all(fits(r, n) for n in inside) and not any(fits(r, n) for n in outside)]
        if possible == [rule]:
            break
    answer = [i for i, ok in enumerate(labels) if ok]
    problem = dict(options=options, inside=inside, outside=outside, rules=[text for text, _ in RULES])
    return problem, answer, [], f"서랍의 기준은 ‘{RULES[rule][0]}’입니다. 맞는 카드는 " + ", ".join(options[i] for i in answer) + "입니다."


# ---- 사라진 낱말 카드 ---------------------------------------------------
WORDS = {
    "장소": ("places", ["library", "school", "park", "hospital", "museum"]),
    "음식": ("food", ["bread", "apple", "cheese", "rice", "soup"]),
    "동물": ("animals", ["tiger", "rabbit", "monkey", "horse", "lion"]),
    "몸": ("body parts", ["hand", "nose", "foot", "ear", "mouth"]),
    "날씨": ("weather", ["sunny", "cloudy", "windy", "rainy", "snowy"]),
    "직업": ("jobs", ["doctor", "teacher", "singer", "farmer", "pilot"]),
    "옷": ("clothes", ["shirt", "hat", "socks", "coat", "pants"]),
}


def words(index):
    groups = random.sample(list(WORDS), 3)
    options = [w for g in groups for w in random.sample(WORDS[g][1], 3)]
    random.shuffle(options)
    english = WORDS[groups[0]][0]
    answer = [i for i, w in enumerate(options) if w in WORDS[groups[0]][1]]
    prompt = f"‘{groups[0]}’을 나타내는 낱말 카드 세 장은 어디에 있었나요?" if index < 2 else f"Find three words for {english}."
    if index < 2 and groups[0] in ("장소", "날씨"):
        prompt = prompt.replace("을 나타내는", "를 나타내는")
    note = f"{groups[0]}({english}) 카드는 " + ", ".join(options[i] for i in answer) + "입니다."
    return dict(options=options, prompt=prompt), answer, [], note


# ---- 셈 대장간 ----------------------------------------------------------
OPS = ["+", "−", "×", "÷"]


def evaluate(tiles):
    """곱셈·나눗셈을 먼저 계산한다. tiles = [수, 기호, 수, 기호, 수]"""
    a, p, b, q, c = tiles
    a, b, c = Fraction(a), Fraction(b), Fraction(c)
    do = {"+": lambda x,y: x+y, "−": lambda x,y: x-y, "×": lambda x,y: x*y, "÷": lambda x,y: x/y}
    if q in "×÷" and p in "+−":
        return do[p](a, do[q](b, c))
    return do[q](do[p](a, b), c)


def forge(index):
    while True:
        numbers = random.sample(range(2, 10), 5)
        a, b, c = random.sample(numbers, 3)
        first, second = random.sample(OPS, 2)
        # 뒤에 오는 곱셈·나눗셈을 먼저 계산해야 목표가 나오는 식만 쓴다.
        if first not in "+−" or second not in "×÷":
            continue
        target = evaluate([a, first, b, second, c])
        if target.denominator == 1 and 3 <= target <= 30 + index*10:
            break
    options = [str(n) for n in numbers] + OPS
    answer = [options.index(str(t)) for t in (a, first, b, second, c)]
    note = f"예시 답은 {a} {first} {b} {second} {c} = {target}입니다. {b} {second} {c}를 먼저 계산합니다."
    return dict(options=options, target=int(target)), answer, [], note


# ---- 새벽 배달 로봇 -----------------------------------------------------
COLS, ROWS = 4, 3
START, GOAL = COLS*(ROWS-1), COLS-1
MAX_STEPS = 7


def neighbors(cell):
    x, y = cell % COLS, cell // COLS
    return [cy*COLS+cx for cx, cy in ((x+1,y), (x,y-1), (x-1,y), (x,y+1)) if 0 <= cx < COLS and 0 <= cy < ROWS]


def quickest(costs):
    heap = [(0, 0, [START])]
    while heap:
        spent, steps, path = heapq.heappop(heap)
        if path[-1] == GOAL:
            return spent, path[1:]
        if steps < MAX_STEPS:
            for cell in neighbors(path[-1]):
                if costs[cell] is not None and cell not in path:
                    heapq.heappush(heap, (spent+costs[cell], steps+1, path+[cell]))
    return None


def greedy(costs):
    """오른쪽·위 중 당장 덜 걸리는 칸으로만 가는 방법"""
    cell, spent = START, 0
    while cell != GOAL:
        ahead = [n for n in neighbors(cell) if n in (cell+1, cell-COLS) and costs[n] is not None]
        if not ahead:
            return None
        cell = min(ahead, key=lambda n: costs[n])
        spent += costs[cell]
    return spent


def robot(index):
    while True:
        costs = [random.randint(1, 9) for _ in range(COLS*ROWS)]
        costs[START], costs[GOAL] = 0, 1
        for cell in random.sample([c for c in range(COLS*ROWS) if c not in (START, GOAL)], 1 + index//2):
            costs[cell] = None
        best, hurry = quickest(costs), greedy(costs)
        if best and hurry and hurry >= best[0]+2:
            break
    problem = dict(options=costs, cols=COLS, start=START, goal=GOAL)
    return problem, best[1], [], f"가장 빠른 길은 {best[0]}분입니다. 눈앞의 작은 수만 따라가면 {hurry}분이 걸립니다."


# ---- 좌표 섬 탐사대 -----------------------------------------------------
POINTS = [(x, y) for y in range(2, -3, -1) for x in range(-2, 3)]


def point(p):
    return f"({p[0]}, {p[1]})".replace("-", "−")


def atoll(index):
    gap = lambda a, b: abs(a[0]-b[0]) + abs(a[1]-b[1])
    while True:
        goal, *beacons = random.sample(POINTS, 4)
        left, sizes = POINTS, []
        for b in beacons:
            left = [p for p in left if gap(p, b) == gap(goal, b)]
            sizes.append(len(left))
        if sizes[0] >= 4 and 2 <= sizes[1] <= 3 and sizes[2] == 1:
            break
    hints = [f"{point(b)}에서 {gap(goal, b)}칸" for b in beacons]
    problem = dict(options=[point(p) for p in POINTS], beacons=[POINTS.index(b) for b in beacons])
    return problem, [POINTS.index(goal)], hints, f"보물의 좌표는 {point(goal)}입니다."


# ---- 축제 거리의 빈자리 -------------------------------------------------
BOOTHS = ["떡볶이", "보드게임", "사진관", "과일 주스", "캐리커처"]


def booth(index, count):
    scale = max(1, round(count/4))
    crowd = [n*scale for n in random.sample([[6,8,10,12,15], [5,6,9,14,18], [8,9,10,11,12]][index % 3], 5)]
    return dict(options=BOOTHS, crowd=crowd), [], [], ""


# ---- 안개 속 구슬 -------------------------------------------------------
COLORS = ["빨강", "파랑", "노랑"]
FACTS = {
    **{f"{name} 구슬이다": (lambda m, c=c: m[1] == c) for c, name in enumerate(COLORS)},
    "번호가 짝수다": lambda m: m[0] % 2 == 0, "번호가 홀수다": lambda m: m[0] % 2 == 1,
    "번호가 3의 배수다": lambda m: m[0] % 3 == 0, "번호가 소수다": lambda m: m[0] in (2,3,5,7,11),
    "번호가 7 이상이다": lambda m: m[0] >= 7, "번호가 4 이하다": lambda m: m[0] <= 4,
}


def marble(index):
    while True:
        colors = [0,1,2]*4
        random.shuffle(colors)
        marbles = [[n+1, c] for n, c in enumerate(colors)]
        given, *options = random.sample(list(FACTS), 5)
        known = [m for m in marbles if FACTS[given](m)]
        count = lambda rows: [sum(map(FACTS[o], rows)) for o in options]
        inside, overall = count(known), count(marbles)
        best = inside.index(max(inside))
        # 조건을 모르고 고르면 틀리도록, 전체에서 가장 유리한 보기와 답이 달라야 한다.
        if (len(known) >= 4 and inside.count(max(inside)) == 1 and 0 < min(inside) and max(inside) < len(known)
                and overall[best] < max(overall)):
            break
    problem = dict(options=options, marbles=marbles, prompt=f"꺼낸 구슬은 {given.replace('이다','입니다').replace('수다','수입니다').replace('하다','하입니다')}. 가장 그럴듯한 설명은?")
    note = f"조건에 맞는 구슬 {len(known)}개 가운데 {inside[best]}개가 ‘{options[best]}’에 해당합니다."
    return problem, [best], [f"{n}/{len(known)}" for n in inside], note


def make(game, index, count=1):
    problem, answer, hints, note = booth(index, count) if game == "booth" else globals()[game](index)
    extra = {}
    if game == "marble":
        extra, hints = {"fractions": hints}, []
    if game == "atoll":
        extra = {"beacons": problem.pop("beacons")}
        problem["clues"] = hints[:1]
        problem["shown"] = extra["beacons"][:1]
    return dict(problem=problem, answer=answer, hints=hints, note=note, extra=extra)


def check(game, problem, picks):
    if game in ("atoll", "booth", "marble") and len(picks) != 1:
        return "하나를 선택하세요."
    if game == "words" and len(picks) != 3:
        return "카드 세 장을 선택하세요."
    if game == "forge":
        if len(picks) != 5 or any((i >= 5) != (turn % 2 == 1) for turn, i in enumerate(picks)):
            return "수, 기호, 수, 기호, 수 순서로 식을 완성하세요."
    if game == "robot":
        path = [START, *picks]
        if picks[-1] != GOAL or len(picks) > MAX_STEPS or START in picks or any(
                b not in neighbors(a) or problem["options"][b] is None for a, b in zip(path, path[1:])):
            return "이어진 칸을 눌러 도착 지점까지 길을 만드세요."
    return ""


def score(game, problem, answer, picks, used, everyone):
    options = problem["options"]
    if game == "drawer":
        hits = len(set(picks) & set(answer))
        gain = 10 if set(picks) == set(answer) else max(0, 2*hits - 2*(len(picks)-hits))
        return gain, "·".join(options[i] for i in picks)
    if game == "words":
        hits = len(set(picks) & set(answer))
        return 10 if hits == 3 else 3*hits, "·".join(options[i] for i in picks)
    if game == "forge":
        value = evaluate([options[i] for i in picks])
        gap = abs(value - problem["target"])
        shown = str(value) if value.denominator < 100 else f"{float(value):.1f}"
        return 10 if gap == 0 else 6 if gap <= 2 else 3 if gap <= 5 else 1, " ".join(options[i] for i in picks) + f" = {shown}"
    if game == "robot":
        spent = sum(options[i] for i in picks)
        gap = spent - sum(options[i] for i in answer)
        return 10 if gap == 0 else 7 if gap <= 2 else 4 if gap <= 5 else 2, f"{spent}분"
    if game == "booth":
        rivals = sum(p == picks for p in everyone)
        return problem["crowd"][picks[0]] // rivals, options[picks[0]]
    if game == "atoll":
        return (12-2*used if picks == answer else 0), options[picks[0]]
    return (10 if picks == answer else 0), "ABCD"[picks[0]]


def settle(game, round_, everyone):
    """결과 화면에 덧붙일 값과 해설. everyone 은 모든 제출."""
    if game != "booth":
        extra = {"solution": round_["answer"], **round_["extra"]}
        if game == "atoll":
            extra.update(clues=round_["hints"], shown=round_["extra"]["beacons"])
        return extra, round_["note"]
    problem = round_["problem"]
    counts = [sum(p == [i] for p in everyone) for i in range(5)]
    split = [f"{name} {n}명 ÷ {c} = {n//c}점" for name, n, c in zip(BOOTHS, problem["crowd"], counts) if c]
    empty = [name for name, c in zip(BOOTHS, counts) if not c]
    return {"counts": counts}, ". ".join(([", ".join(split)] if split else []) + (["아무도 고르지 않은 부스는 " + ", ".join(empty)+"입니다."] if empty else []))


def flat(r):
    return {**r["problem"], **r["extra"], "answer": r["answer"], "hints": r["hints"], "note": r["note"]}


def pools(game, variants=4):
    """한 화면 실행용. 라운드마다 문제를 여러 벌 만들어 두고 화면에서 하나를 고른다."""
    rounds = []
    for index in range(TOTAL[game]):
        group = []
        for _ in range(variants):
            group.append(flat(make(game, index, 4)))
        rounds.append(group)
    return rounds

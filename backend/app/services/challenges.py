"""Original classroom rounds. Publish only the board until the host reveals it."""
from itertools import combinations
import random

COUNTS = {"vault": 9, "case": 4, "market": 5, "relay": 5}

CASES = [
    ("빈 과학실의 물웅덩이", "창문은 잠겨 있고 천장도 말랐다. 아침에 책상 위에 물과 작은 나뭇잎만 남아 있었다.",
     ["꽃병이 깨졌다", "얼음 표본이 녹았다", "비가 들이쳤다", "물이 든 컵을 엎었다"],
     [("유리 조각이 있나요?",0),("밤새 온도가 올랐나요?",1),("원래 고체였나요?",1),("사람이 쏟았나요?",0),("바깥에서 들어왔나요?",0)],
     "잎을 넣어 얼린 실험용 얼음이 실온에서 녹았습니다. 고체였다는 단서가 결정적입니다."),
    ("사라진 운동장 글씨", "오전에는 바닥에 글씨가 선명했다. 점심 뒤에는 자국조차 없다. 아무도 지우지 않았다.",
     ["물로 쓴 글씨가 말랐다", "분필을 솔로 쓸었다", "종이가 날아갔다", "페인트 위에 덧칠했다"],
     [("종이를 썼나요?",0),("햇빛이 강했나요?",1),("액체로 썼나요?",1),("마르면 투명해지나요?",1),("다른 색으로 덮었나요?",0)],
     "물로 쓴 글씨에서 물이 증발했습니다. 햇빛만으로 단정하지 말고 재료에 관한 답을 함께 보세요."),
    ("두 번 울린 박수", "체육관에서 한 명이 손뼉을 한 번 쳤는데 뒤쪽 학생은 조금 늦게 같은 소리를 또 들었다.",
     ["스피커가 재생했다", "다른 반이 따라 했다", "벽에서 소리가 반사됐다", "창밖에서 공이 튀었다"],
     [("전원이 필요했나요?",0),("딱딱한 벽이 있나요?",1),("두 번째 사람도 있었나요?",0),("소리의 출발점은 하나인가요?",1),("공이 있었나요?",0)],
     "직접 온 소리와 벽에 반사되어 더 긴 길로 온 소리가 시간차를 두고 도착했습니다."),
    ("짧아진 깃대", "같은 날 같은 자리에서 오전보다 낮에 잰 깃대의 그림자가 짧았다. 깃대의 높이는 그대로였다.",
     ["깃대를 잘랐다", "바닥을 옮겼다", "손전등을 가까이 댔다", "태양의 고도가 높아졌다"],
     [("빛은 자연광인가요?",1),("측정한 땅은 평평한가요?",1),("깃대를 옮겼나요?",0),("빛이 비치는 각도가 바뀌었나요?",1),("인공 조명을 켰나요?",0)],
     "태양이 더 높이 떠서 빛이 지면에 가깝게 수직으로 들어올수록 같은 물체의 그림자는 짧아집니다."),
]
NEWS = [
    ("연속 폭우로 야외 축제는 취소되고 실내 공연은 매진됐다.", [-3,5,-1], "야외 활동은 줄고 실내 공연 수요가 늘었습니다."),
    ("새 자전거 도로 개통. 학교마다 자전거 통학 주간을 시작한다.", [6,-2,1], "자전거 대여 수요가 늘어났습니다."),
    ("작황이 좋아져 급식용 과일의 매입 원가가 크게 낮아졌다.", [0,-1,5], "같은 가격에 팔아도 과일 가게의 이익이 커집니다."),
    ("전력 공급 차질로 공연장 휴업. 자전거도 정비를 위해 운영을 멈춘다.", [-4,-5,-1], "세 종목 모두 하락했습니다. 현금을 보유하는 것도 선택입니다."),
    ("시청이 청소년 공연 이용권을 지급한다. 과일 수송비는 올랐다.", [1,6,-3], "공연 이용권은 수요를 늘렸고 수송비는 과일 원가를 높였습니다."),
]


def vault(index):
    # Uniqueness is checked against every possible triple, including near misses.
    count = 6 + index//3 * 3
    while True:
        tiles = [[i+1, random.randrange(3), random.randrange(3)] for i in range(count)]
        groups = {}
        for triple in combinations(range(count), 3):
            cards = [tiles[i] for i in triple]
            key = (sum(c[0] for c in cards), len({c[1] for c in cards}), len({c[2] for c in cards}))
            groups.setdefault(key, []).append(triple)
        unique = [(key, matches[0]) for key,matches in groups.items() if len(matches) == 1]
        if unique:
            break
    (total, colors, shapes), answer = random.choice(unique)
    prompt = f"세 수의 합 {total}　·　색 {colors}종류　·　도형 {shapes}종류"
    explain = " + ".join(str(i+1) for i in answer) + f" = {total} · 서로 다른 색 {colors}개, 도형 {shapes}개"
    return dict(options=tiles, prompt=prompt), list(answer), explain


def relay(index):
    # Two unknown positive integers. The blue key is always larger.
    a, b = sorted(random.sample(range(2, 22 + index*18), 2))
    if index < 2:
        clues = [f"두 수의 합은 {a+b}", f"두 수의 차는 {b-a}", "파란 열쇠가 더 큽니다"]
        proof = f"({a+b} + {b-a}) ÷ 2 = {b}"
    elif index < 4:
        clues = [f"두 수의 합은 {a+b}", f"작은 수 × 3 = {a*3}", "파란 열쇠가 더 큽니다"]
        proof = f"{a+b} − ({a*3} ÷ 3) = {b}"
    else:
        clues = [f"큰 수 ÷ 작은 수의 몫은 {b//a}", f"나머지는 {b%a}", f"작은 수는 {a}"]
        proof = f"{a} × {b//a} + {b%a} = {b}"
    options = sorted([a, b, *random.sample([n for n in range(1,101) if n not in (a,b)],6)])
    return dict(options=options, prompt="파란 열쇠의 수를 찾으세요. " + " · ".join(clues)), [options.index(b)], proof


def challenge(game, index):
    if game == "vault":
        return vault(index)
    if game == "relay":
        return relay(index)
    if game == "case":
        title, scene, choices, evidence, proof = CASES[index]
        options = random.sample(choices, len(choices))
        answer = options.index(choices[[1,0,2,3][index]])
        return dict(options=options, prompt=title+" — "+scene,
                    questions=[q for q,_ in evidence], opened={}), [answer], proof
    news, changes, proof = NEWS[index]
    prices = [20 + sum(row[1][i] for row in NEWS[:index]) for i in range(3)]
    options = [f"{name} · {price}칩" for name,price in zip(["바람 자전거","별빛 극장","새봄 과일"], prices)]
    return dict(options=options+["현금 보유"], prompt=news), [changes.index(max(changes)) if max(changes)>0 else 3], proof


def evidence_for(index):
    return ["예" if yes else "아니요" for _,yes in CASES[index][3]]


def settle(game, index, picks, solution):
    if game == "market":
        return (NEWS[index][1]+[0])[picks[0]]
    return 10 if sorted(picks)==solution else 0


def standalone(game):
    rows = []
    for index in range(COUNTS[game]):
        problem, answer, proof = challenge(game,index)
        rows.append({**problem,"answer":answer,"proof":proof,
                     "evidence":evidence_for(index) if game=="case" else [],
                     "delta":NEWS[index][1]+[0] if game=="market" else []})
    return rows


"""대전이 끝난 뒤 진행자의 평가표에 남길 라운드 기록. 무엇을 물었고 답이 무엇이었는지 글로 적는다."""

from app.services.inquiry_cases import CASES

SHAPES = "가나다"

# 점수의 뜻. AI 가 점수만 보고 잘못 짐작하지 않게 함께 보낸다.
SCORING = {
    "vault": "세 조건에 모두 맞는 블록 세 개면 10점, 아니면 0점.",
    "case": "맞는 설명을 고르면 10점, 아니면 0점.",
    "market": "고른 종목의 가격 변화만큼 얻거나 잃는다. 현금은 0점. 가장 많이 오른 종목이 가장 좋은 선택이다.",
    "relay": "맞으면 10점, 아니면 0점.",
    "signal": "맞으면 12점에서 본 단서 하나에 2점씩 뺀다. 틀리면 0점.",
    "press": "순서가 모두 맞으면 10점, 아니면 자리가 맞은 문장 수.",
    "lab": "맞으면 12점에서 본 단서 하나에 2점씩 뺀다. 틀리면 0점.",
    "council": "세 목표를 모두 채우면 10점에 남긴 예산을 더하고, 아니면 채운 목표마다 2점.",
    "orbit": "기대 순이익(성공 확률 × 보상 − 연료비)이 가장 큰 항로면 10점, 아니면 0점.",
    "coast": "잡은 물고기 수가 점수다. 많이 잡을수록 점수는 높지만 공동 자원은 줄어드니, 점수가 높다고 잘한 것이 아니다.",
    "drawer": "모두 맞으면 10점, 아니면 맞은 것 +2점, 틀린 것 −2점(최저 0점).",
    "words": "세 장 모두 맞으면 10점, 아니면 맞은 카드마다 3점.",
    "forge": "목표 수와 같으면 10점, 차이가 2 이하면 6점, 5 이하면 3점, 그보다 크면 1점.",
    "robot": "가장 빠른 길이면 10점, 2분 이내로 늦으면 7점, 5분 이내면 4점, 그보다 늦으면 2점.",
    "atoll": "맞으면 12점에서 본 단서 하나에 2점씩 뺀다. 틀리면 0점.",
    "booth": "손님 수를 같은 부스를 고른 사람 수로 나눈 몫이 점수다. 다른 참가자의 선택에 따라 달라진다.",
    "marble": "가장 그럴듯한 설명이면 10점, 아니면 0점.",
    "riddle": "맞히면 10점에서 공개한 질문 하나에 2점씩 빼되 최소 4점, 틀리면 0점. 질문을 적게 보고 맞힐수록 높다.",
    "chain": "이은 낱말의 글자 수가 점수다(최고 10점). 힌트를 보면 절반이다. 미제출은 시간 안에 잇지 못했거나 통과한 차례다.",
}


# 기록이 남는 탐구 게임은 점수 규칙이 모두 같다
SCORING |= dict.fromkeys(CASES, "의견에는 점수가 없다. 고른 의견을 뒷받침하는 자료 한 장에 3점, 관계없는 자료 한 장에 1점을 뺀다.")


def options(game, p):
    rows = p["options"]
    if game == "vault":
        return " / ".join(f"{i+1}번 블록: 수 {n}, 색 {'ABC'[c]}, 도형 {SHAPES[s]}" for i, (n, c, s) in enumerate(rows))
    if game == "orbit":
        return " / ".join(f"{'ABC'[i]}: 성공 확률 {a}/{b}, 보상 {r}, 연료비 {c}" for i, (a, b, r, c) in enumerate(rows))
    if game == "council":
        return " / ".join(f"{i+1}: {name}(예산 {cost}, 교통 {x}, 환경 {y}, 복지 {z})" for i, (name, cost, x, y, z) in enumerate(rows))
    if game in ("press", "case", "marble"):
        return " / ".join(f"{'ABCDE'[i]}: {text}" for i, text in enumerate(rows))
    if game == "booth":
        return " / ".join(f"{name}(손님 {n}명)" for name, n in zip(rows, p["crowd"]))
    if game == "robot":
        return "칸마다 걸리는 시간(분), 4칸씩 세 줄, 왼쪽 아래에서 오른쪽 위로: " + ", ".join("막힘" if n is None else str(n) for n in rows)
    if game in ("atoll", "coast"):
        return ""
    return ", ".join(map(str, rows))


def describe(game, p, feedback):
    """결과를 공개한 라운드 하나. {question, result}"""
    lines = [("주제: " if game == "riddle" else "") + p.get("prompt", "")]
    if game == "quiz":
        lines.insert(0, f"교과서 확인 문제 (PDF {p['page']}쪽, 정답이면 10점)")
    elif game == "council":
        lines.append("목표: 교통 {}, 환경 {}, 복지 {} 이상, 예산 12칸 이하".format(*p["needs"]))
    elif game == "coast":
        lines.append(f"물고기 {p['stock']}마리에서 1~5마리 중 잡을 수를 정한다. 끝까지 남겨야 할 공동 목표 {p['goal']}마리")
    elif game == "drawer":
        lines.append(f"서랍 안: {', '.join(p['inside'])} / 서랍 밖: {', '.join(p['outside'])}. 서랍에 더 들어갈 것 고르기")
    elif game == "forge":
        lines.append(f"목표 수 {p['target']}")
    elif game == "press":
        lines.append("문장을 알맞은 순서로 놓기")
    if p.get("clues"):
        lines.append("단서(공개 순서대로): " + " / ".join(p["clues"]))
    if p.get("opened"):
        lines.append("확인한 질문: " + " / ".join(f"{p['questions'][int(k)]} {v}" for k, v in p["opened"].items()))
    shown = options(game, p)
    if shown:
        lines.append("보기: " + shown)
    if game == "riddle":
        feedback = f"정답 {p['options'][p['solution'][0]]}. {feedback}"
    if game == "case":
        feedback = f"정답 {'ABCD'[p['solution'][0]]}. {feedback}"
    elif game == "marble":
        feedback = f"정답 {'ABCD'[p['solution'][0]]}. {feedback}"
    elif game == "market":
        feedback += " 가격 변화: " + ", ".join(f"{str(o).split(' · ')[0]} {d:+d}" for o, d in zip(p["options"], p["delta"]))
    return {"question": "\n".join(x for x in lines if x)[:2000], "result": feedback[:600]}

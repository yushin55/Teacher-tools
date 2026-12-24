"""정체를 밝혀라: 주제 키워드만 보고 예·아니요 질문 몇 개로 숨은 현상이나 물질을 맞히는 과학 추리.

한 라운드는 후보 목록과 질문 목록으로 이뤄진다. 질문마다 ‘예’라고 답할 후보를 적어 두면
정답에 대한 대답은 저절로 정해지고, 질문만으로 정답을 가려낼 수 있는지도 검사할 수 있다.
"""
from itertools import combinations

LIMIT = 3  # 질문 기회 기본값

# 주제, 정답, 후보, [(질문, ‘예’인 후보)], 해설
ROUNDS = [
    dict(topic="물질의 상태 변화", answer="액화",
         options=["융해", "응고", "기화", "액화", "승화(고체→기체)", "승화(기체→고체)"],
         questions=[
             ("처음 상태가 고체인가요?", ["융해", "승화(고체→기체)"]),
             ("처음 상태가 기체인가요?", ["액화", "승화(기체→고체)"]),
             ("나중 상태가 액체인가요?", ["융해", "액화"]),
             ("나중 상태가 기체인가요?", ["기화", "승화(고체→기체)"]),
             ("주변의 열을 흡수하나요?", ["융해", "기화", "승화(고체→기체)"]),
             ("액체 상태를 거치지 않고 바로 변하나요?", ["승화(고체→기체)", "승화(기체→고체)"]),
         ],
         proof="처음이 기체이고 나중이 액체인 변화는 액화뿐입니다. 기체가 열을 방출하며 액체가 되므로 주변의 열을 흡수하지 않습니다."),
    dict(topic="물질의 특성", answer="소금",
         options=["물", "에탄올", "소금", "설탕", "철", "산소"],
         questions=[
             ("실온에서 고체인가요?", ["소금", "설탕", "철"]),
             ("실온에서 액체인가요?", ["물", "에탄올"]),
             ("물에 잘 녹는 고체인가요?", ["소금", "설탕"]),
             ("자석에 붙나요?", ["철"]),
             ("가열하면 검게 타나요?", ["설탕"]),
             ("끓는점이 100 ℃보다 낮은 액체인가요?", ["에탄올"]),
         ],
         proof="소금과 설탕은 실온에서 물에 잘 녹는 고체입니다. 설탕은 가열하면 검게 타지만 소금은 타지 않습니다."),
    dict(topic="우리 몸의 기관", answer="콩팥",
         options=["위", "소장", "대장", "간", "콩팥", "폐", "심장"],
         questions=[
             ("가로막보다 아래에 있나요?", ["위", "소장", "대장", "간", "콩팥"]),
             ("소화계에 속하나요?", ["위", "소장", "대장", "간"]),
             ("음식물이 직접 지나가나요?", ["위", "소장", "대장"]),
             ("좌우 한 쌍으로 있나요?", ["콩팥", "폐"]),
             ("안쪽 벽에 융털이 있나요?", ["소장"]),
             ("공기 중의 산소를 받아들이나요?", ["폐"]),
         ],
         proof="가로막 아래에 있으면서 소화계가 아닌 기관은 콩팥입니다. 콩팥은 좌우 한 쌍으로 있으며 혈액 속 노폐물을 걸러 오줌을 만듭니다."),
    dict(topic="태양계의 행성", answer="천왕성",
         options=["수성", "금성", "지구", "화성", "목성", "토성", "천왕성", "해왕성"],
         questions=[
             ("지구형 행성인가요?", ["수성", "금성", "지구", "화성"]),
             ("지구보다 바깥 궤도를 도나요?", ["화성", "목성", "토성", "천왕성", "해왕성"]),
             ("위성이 하나도 없나요?", ["수성", "금성"]),
             ("반지름이 지구의 9배 이상인가요?", ["목성", "토성"]),
             ("청록색으로 보이나요?", ["천왕성", "해왕성"]),
             ("태양에서 가장 먼 행성인가요?", ["해왕성"]),
         ],
         proof="청록색으로 보이는 행성은 천왕성과 해왕성이고, 그중 태양에서 가장 먼 행성은 해왕성입니다. 그래서 정답은 천왕성입니다."),
]


def evidence(row):
    """정답 후보에 대해 질문마다 ‘예’ 또는 ‘아니요’."""
    return ["예" if row["answer"] in yes else "아니요" for _, yes in row["questions"]]


def fewest(row):
    """정답 하나만 남기는 가장 적은 질문 수. 끝까지 물어도 못 가리면 None."""
    sign = lambda name: [name in yes for _, yes in row["questions"]]
    mine = sign(row["answer"])
    for size in range(len(mine) + 1):
        for picked in combinations(range(len(mine)), size):
            if all(any(sign(other)[q] != mine[q] for q in picked) for other in row["options"] if other != row["answer"]):
                return size
    return None


def make(rows, index):
    """(문제, 정답 번호, 해설, 질문마다의 대답). 후보는 적은 순서 그대로 보여 준다."""
    row = rows[index]
    problem = dict(prompt=row["topic"], options=row["options"], questions=[q for q, _ in row["questions"]],
                   opened={}, limit=row.get("limit", LIMIT))
    return problem, [row["options"].index(row["answer"])], row["proof"], evidence(row)


def gain(right, used):
    """맞히면 10점에서 질문 하나에 2점씩 빼되 4점은 남긴다."""
    return max(4, 10 - 2*used) if right else 0


def standalone(rows):
    """교실 화면 HTML 의 문제 목록."""
    result = []
    for index in range(len(rows)):
        problem, answer, proof, said = make(rows, index)
        result.append({**problem, "answer": answer, "proof": proof, "evidence": said})
    return result

"""게임 수업의 게임은 각각 독립적인 단일 HTML로 제공한다."""
import base64
import json
import re
from os.path import commonprefix
from pathlib import Path
from app.game_details import DETAILS
from app.services import choice, riddle, thinking
from app.services.challenges import COUNTS, standalone

ROOT = Path(__file__).parent / "sample_apps" / "strategy"

GAMES = [
    ("vault", "삼색 금고", "초등", "수학", "cards", "#F3BE60",
     "논리 추론 · 개인·모둠 · 25분", "숫자의 합과 색, 도형 조건을 모두 만족하는 세 장을 찾으세요. 금고마다 후보가 늘어납니다.",
     "첫 판은 함께 풀고 4라운드와 7라운드에 카드가 늘면 계산과 검증을 나눠 맡으세요. 정답 발표 후 한 팀이 풀이를 설명합니다.",
     "세 조건 중 무엇부터 확인하면 후보를 가장 빨리 줄일까요?"),
    ("case", "종이 울린 뒤", "중학교", "창체", "notes", "#EBA364",
     "사건 추리 · 개인·모둠 · 20분", "과학실의 물웅덩이, 사라진 운동장 글씨처럼 학교에서 생긴 이상한 일의 원인을 네 가지 설명 중에서 고르세요. 질문은 세 개까지 할 수 있습니다.",
     "모둠마다 필요한 질문을 한 개씩 추천하고 진행자가 다섯 질문 중 최대 세 개를 공개합니다. 관찰과 추측을 구분해 발표하세요.",
     "어떤 대답이 다른 가설을 확실하게 배제했나요?"),
    ("market", "마지막 종가", "초등", "사회", "bars", "#4FDAAC",
     "합리적 선택 · 개인·모둠 · 15분", "교실 경제 뉴스가 나왔습니다. 세 가상 기업 중 한 주를 사거나 현금을 지키세요.",
     "하루마다 한 주를 사고 종가에 자동으로 팔아 가격 차이를 점수로 기록합니다. 실제 돈은 쓰지 않습니다. 모둠별로 선택 근거를 적으세요.",
     "사고 싶은 종목이 있어도 현금을 남겨 두는 편이 좋은 날이 있었나요?"),
    ("relay", "두 개의 열쇠", "초등", "수학", "quiz", "#C38BFA",
     "사칙연산 · 개인·모둠 · 15분", "두 열쇠에 감춰진 수를 알아내세요. 합과 차에서 시작해 몫과 나머지까지 단서가 달라집니다.",
     "딜러는 식을 읽고 기록자는 두 수의 관계를 적습니다. 다음 판에는 역할을 교대하고 정답을 대입해 검산하세요.",
     "두 수의 합에 차를 더하면 왜 큰 수의 두 배가 되나요?"),
    ("signal", "신호탑의 비밀", "초등", "수학", "quiz", "#EBA53B",
     "수의 성질 · 개인·모둠 · 10분", "12개의 번호 중 진짜 신호를 찾으세요. 단서를 적게 열수록 더 많은 별을 얻습니다.",
     "질문 담당과 기록 담당을 정하고, 단서를 열기 전에 지울 수 있는 후보 수를 예상해 보세요.",
     "어떤 단서가 가장 많은 수를 한 번에 지웠나요?"),
    ("press", "뒤섞인 호외", "초등", "국어", "notes", "#36BB99",
     "글의 짜임 · 개인·모둠 · 12분", "신문 편집부가 되어 뒤섞인 문장을 복원하세요. 앞 문장을 가리키는 표현이 단서입니다.",
     "한 명씩 문장 한 장을 제안하고, 연결되는 낱말을 소리 내어 읽은 뒤 순서를 정하세요.",
     "앞뒤 순서를 바꾸면 뜻이 어색해지는 표현을 두 개 찾아볼까요?"),
    ("lab", "안개섬 연구소", "중학교", "과학", "wave", "#6CB6FF",
     "밀도와 부력 · 개인·모둠 · 15분", "미지의 액체에 시료를 넣어 밀도를 추리하세요. 실험을 세 번 안에 끝내는 것이 목표입니다.",
     "질량을 부피로 나눈 값을 표로 적고, 각 실험 결과가 어떤 가설을 제외하는지 발표하세요.",
     "질량이 더 큰 물체가 오히려 뜰 수 있는 까닭은 무엇인가요?"),
    ("council", "열두 칸의 도시", "중학교", "사회", "map", "#EE916B",
     "희소성과 선택 · 3모둠 · 20분", "교통·환경·복지 위원회가 한정된 예산을 나눕니다. 세 위원회가 모두 동의할 계획을 제안하세요.",
     "세 모둠이 위원회를 하나씩 맡으세요. 사업을 포기할 때 무엇을 잃는지 서로 설명한 뒤 표결하세요.",
     "예산이 한 칸 늘면 어떤 사업을 바꾸겠어요? 그 이유는 무엇인가요?"),
    ("orbit", "궤도 설계국", "고등학교", "수학", "bars", "#AD94FA",
     "확률과 기댓값 · 개인·모둠 · 15분", "탐사선을 보낼 항로를 고르세요. 성공 확률과 보상, 연료비를 따져 기대 순이익을 극대화합니다.",
     "각자 기대 순이익을 계산하고 의견을 모으세요. 실제 한 번의 탐사 결과와 수학적으로 유리한 선택을 구분합니다.",
     "최선의 선택이 한 번의 탐사에서는 손해를 낼 수도 있을까요?"),
    ("coast", "공동 어장의 겨울", "고등학교", "사회", "pie", "#54C6D4",
     "공유 자원과 협력 · 3모둠 · 20분", "세 어촌이 다섯 계절 동안 같은 어장을 씁니다. 비공개로 어획량을 정하고 공동 생존과 마을 소득을 조율하세요.",
     "한 기기를 돌려 쓰고 다른 모둠은 선택 화면을 보지 않습니다. 두 번째 판에는 어획 협약을 맺고 결과를 비교하세요.",
     "개별 마을의 이익과 모두의 이익이 충돌할 때 어떤 약속이 효과적이었나요?"),
    ("drawer", "표본실의 비밀 서랍", "초등", "과학", "cards", "#D9A75A",
     "분류와 귀납 추리 · 개인·모둠 · 15분", "박물관 서랍에 함께 든 동물들의 공통점을 찾고, 같은 서랍에 들어갈 동물을 모두 고르세요.",
     "서랍 안 동물에게는 맞고 서랍 밖 동물에게는 맞지 않는 기준을 소리 내어 하나씩 확인하세요. 답을 고른 뒤 기준을 한 문장으로 말합니다.",
     "우리가 새로운 분류 기준을 만든다면 어떤 동물끼리 같은 서랍에 들어갈까요?"),
    ("words", "사라진 낱말 카드", "초등", "영어", "notes", "#6FBF8F",
     "기억과 어휘 · 개인·모둠 · 10분", "15초 동안 영어 낱말 카드 아홉 장의 자리를 외우고, 카드가 뒤집히면 주제에 맞는 세 장을 찾으세요.",
     "모둠에서 외울 줄을 나눠 맡으세요. 뜻이 비슷한 낱말끼리 묶어 기억하면 유리합니다. 결과가 나오면 아홉 낱말을 함께 소리 내어 읽으세요.",
     "낱말을 하나씩 외울 때와 뜻으로 묶어 외울 때 무엇이 달랐나요?"),
    ("forge", "셈 대장간", "초등", "수학", "quiz", "#E08A5F",
     "혼합 계산 · 개인·모둠 · 15분", "수 다섯 개와 기호 네 개 중에서 수 셋, 기호 둘을 골라 주문받은 수가 되는 식을 만드세요.",
     "식을 읽는 사람과 계산하는 사람을 나누세요. 곱셈과 나눗셈을 먼저 계산하는지 서로 확인한 뒤 제출합니다.",
     "같은 수와 기호를 쓰고 순서만 바꾸면 계산 결과는 언제 달라지나요?"),
    ("robot", "새벽 배달 로봇", "중학교", "정보", "map", "#74B3D6",
     "경로 탐색 알고리즘 · 개인·모둠 · 15분", "칸마다 걸리는 시간이 다른 동네에서 로봇이 가장 빨리 도착할 길을 설계하세요. 공사 중인 칸은 지날 수 없습니다.",
     "한 명은 당장 작은 수를 따라가는 방법으로, 다른 한 명은 전체 길을 비교하는 방법으로 풀어 본 뒤 결과를 견주세요.",
     "눈앞의 가장 작은 수만 고르는 방법은 왜 가장 빠른 길을 보장하지 못하나요?"),
    ("atoll", "좌표 섬 탐사대", "중학교", "수학", "map", "#62BCCB",
     "순서쌍과 좌표 · 개인·모둠 · 12분", "등대가 알려 주는 거리로 보물이 묻힌 점의 좌표를 찾으세요. 단서를 적게 볼수록 점수가 높습니다.",
     "가로와 세로로 움직인 칸 수의 합이 거리입니다. 단서마다 가능한 점을 공책에 표시하고 겹치는 점을 찾으세요.",
     "단서 하나만으로는 왜 보물의 위치가 정해지지 않나요?"),
    ("booth", "축제 거리의 빈자리", "중학교", "사회", "bars", "#E58C6C",
     "시장과 경쟁 · 3모둠 이상 · 15분", "학교 축제에서 부스 하나를 고르세요. 같은 부스를 고른 팀끼리 손님을 똑같이 나눕니다.",
     "제출 전에는 서로 협상하거나 거짓 예고를 해도 좋습니다. 결과가 공개되면 손님이 많은 부스에 팀이 몰린 까닭을 설명하세요.",
     "손님이 가장 많은 부스가 가장 좋은 선택이 아니었던 때는 언제인가요?"),
    ("marble", "안개 속 구슬", "고등학교", "수학", "pie", "#A39CE6",
     "조건부확률 · 개인·모둠 · 15분", "구슬 열두 개 중 하나를 꺼냈습니다. 알려진 조건에 맞는 구슬만 남기고 가장 그럴듯한 설명을 고르세요.",
     "조건에 맞지 않는 구슬을 먼저 지우고, 남은 구슬 가운데 각 설명에 맞는 개수를 세세요. 조건을 듣기 전의 확률과도 비교합니다.",
     "조건을 알게 된 뒤 가장 그럴듯한 설명이 바뀐 까닭은 무엇인가요?"),
    ("chain", "끝말잇기 특급", "초등", "영어", "notes", "#E2705A",
     "영어 끝말잇기 · 개인·모둠 · 15분", "앞 낱말의 마지막 글자로 시작하는 영어 낱말을 차례로 이어 기차를 늘려 가세요. 긴 낱말일수록 점수가 높습니다.",
     "차례가 아닌 모둠은 다음 글자로 시작하는 낱말을 미리 적어 두게 하세요. 사전에 없는 낱말은 선생님이 듣고 인정할 수 있습니다. 끝나면 이어진 낱말을 함께 소리 내어 읽습니다.",
     "e로 끝나는 낱말이 유난히 많았던 까닭은 무엇일까요? 상대가 잇기 어려운 글자는 무엇인가요?"),
    ("rhythm", "사라진 한 마디", "중학교", "음악", "wave", "#B07AC8",
     "리듬 듣고 재현하기 · 개인·모둠 · 15분", "리듬을 듣고 빈칸에 들어갈 박자와 이어질 마디를 손뼉으로 치세요. 마이크가 손뼉을 듣고 박자가 맞는지 알려 줍니다.",
     "모둠마다 돌아가며 한 라운드씩 도전하고, 다른 모둠은 조용히 박을 세며 듣습니다. 소리가 울리는 교실이면 마이크 가까이에서 치세요. 마이크가 없으면 손뼉 버튼으로 진행합니다.",
     "쉼표가 있는 박에서 모두 함께 쉬려면 무엇에 집중해야 할까요?"),
    ("teach", "분류기를 가르쳐라", "중학교", "정보", "cards", "#5FA8D3",
     "인공지능 학습과 데이터 · 개인·모둠 · 20분", "‘검은색이면 쓰레기’라고 배운 AI는 검은 물고기도 쓰레기로 봅니다. 명령을 구체적이고 정확하게 고쳐, 처음 보는 자료도 바르게 나누게 하세요.",
     "연습은 라운드마다 세 번뿐입니다. 모둠별로 고칠 조건을 하나씩 제안하고 까닭을 말한 뒤 명령을 정하세요. 시험이 끝나면 틀린 자료를 보고 명령의 빈틈을 찾습니다.",
     "연습에서는 모두 맞힌 명령이 처음 보는 자료에서 틀린 까닭은 무엇인가요?"),
    ("riddle", "정체를 밝혀라", "중학교", "과학", "notes", "#7FB8A4",
     "과학 추리 · 개인·모둠 · 15분", "주제 키워드만 보고 숨은 현상이나 물질을 맞히세요. 예·아니요 질문은 세 번까지 할 수 있습니다.",
     "모둠마다 후보를 가장 많이 지울 질문을 하나씩 추천하고, 진행자가 그중 하나씩 공개합니다. 대답이 나올 때마다 남은 후보를 공책에 적으세요. 교과서 연동으로 정답과 질문 수를 바꿀 수 있습니다.",
     "어떤 질문이 후보를 절반 가까이 지웠나요? 처음부터 정답 이름을 묻는 질문은 왜 손해일까요?"),
    ("choice", "그날의 선택", "중학교", "역사", "notes", "#C08A5B",
     "역할극 · 사료와 해설 · 개인·모둠 · 20분", "역사 속 인물이 되어 그날 할 행동을 고르고, 그 까닭을 당시 상황에 맞게 적으세요. AI가 그 인물이 했을 법한 행동인지, 근거가 타당한지 판정합니다.",
     "모둠별로 행동을 하나 고르고 근거를 두세 문장으로 적습니다. 판정이 나오면 교과서에 기록된 실제 전개와 비교하며, 학생이 고른 대안과 실제 사건을 구분해 이야기하세요. AI가 연결되지 않은 곳에서는 선생님이 핵심어를 보고 직접 판정합니다.",
     "그때 그 사람이 알 수 없었던 일을 근거로 들면 왜 설득력이 떨어질까요?"),
]


def pack(words):
    """알파벳순 낱말에서 바로 앞 낱말과 겹치는 앞부분을 글자 수(a=0, b=1…)로 줄여 적는다."""
    parts, before = [], ""
    for word in words:
        same = len(commonprefix([before, word]))
        parts.append(chr(97+same).upper() + word[same:])
        before = word
    return "".join(parts)


def pictures(folder):
    return {path.stem: "data:image/webp;base64," + base64.b64encode(path.read_bytes()).decode()
            for path in sorted(folder.glob("*.webp"))}


# 선생님 화면 하나로만 하는 게임. 실시간 대전방(services/arena.py)을 열 수 없다. frontend/src/arena/Games.jsx 의 screenOnly 와 같아야 한다.
SCREEN_ONLY = ("rhythm", "teach", "choice")

# 표지에 쓰는 한 줄 소개와 최소 인원. 최대 인원은 실시간 대전 정원(개인전 40명, 모둠전 12모둠)과 같다.
CARDS = {
    "vault": ("합·색·도형 조건에 맞는 카드 3장을 찾는 퍼즐", 1),
    "case": ("과학실에 웬 물웅덩이? 질문 3개로 원인 찾는 추리", 1),
    "market": ("뉴스를 읽고 오를 주식을 고르는 모의 투자", 1),
    "relay": ("합·차 같은 힌트로 숨은 수를 맞히는 계산 퀴즈", 1),
    "signal": ("홀수·짝수 같은 힌트로 숨은 번호 맞히기", 1),
    "press": ("뒤섞인 기사 문장을 순서대로 놓는 글 퍼즐", 1),
    "lab": ("물체를 띄워 보며 액체의 밀도를 맞히는 실험", 1),
    "council": ("세 팀이 예산 12칸을 나눠 도시를 짓는 협상 게임", 3),
    "orbit": ("성공 확률과 비용을 따져 항로를 고르는 확률 게임", 1),
    "coast": ("물고기가 사라지지 않게 나눠 잡는 협력 게임", 3),
    "drawer": ("같은 서랍에 든 동물들의 공통점을 찾는 분류 퀴즈", 1),
    "words": ("영어 카드 9장의 자리를 외워 찾는 기억력 게임", 1),
    "forge": ("수 3개와 기호 2개로 주문받은 수를 만드는 계산 퍼즐", 1),
    "robot": ("공사 구간을 피해 가장 빠른 배달 길을 찾는 퍼즐", 1),
    "atoll": ("등대까지의 거리로 보물의 좌표를 찾는 보물찾기", 1),
    "booth": ("손님을 혼자 차지할 축제 부스를 고르는 눈치 게임", 3),
    "marble": ("힌트 하나로 안 보이는 구슬을 추리하는 확률 게임", 1),
    "chain": ("apple → egg처럼 이어 가는 영어 끝말잇기", 2),
    "rhythm": ("빈칸 박자를 손뼉으로 채우는 리듬 게임", 1),
    "teach": ("물고기와 쓰레기를 가르는 AI 명령 고치기", 1),
    "riddle": ("주제만 보고 질문 세 번으로 숨은 물질·현상 맞히기", 1),
    "choice": ("역사 속 인물이 되어 행동과 근거를 고르는 역할극", 1),
}


def build_games():
    template = (ROOT / "board.html").read_text(encoding="utf-8")
    tools, apps = [], {}
    for key, title, level, subject, kind, color, unit, desc, guide, question in GAMES:
        game_id = f"studio-{key}"
        tools.append({
            "id": game_id, "title": title, "level": level, "subject": subject,
            "desc": f"{unit}. {desc}", "memo": f"{guide} 정리 질문 · {question}",
            "summary": CARDS[key][0], "about": DETAILS[key], "players": {"min": CARDS[key][1], "max": 40},
            "minutes": int(re.search(r"(\d+)분$", unit)[1]),
            "author": "쌤메이드", "uses": 0, "remixes": 0, "badge": "전략 게임",
            "thumb": {"kind": kind, "color": color}, "createdAt": "2026-12-22",
            "tool": "", "prompt": "",
        })
        meta = dict(title=title, level=level, subject=subject, unit=unit, desc=desc,
                    guide=guide, question=question, color=color)
        if key in thinking.TOTAL:
            script = (ROOT / "thinking.js").read_text(encoding="utf-8")
            script = script.replace("/*POOLS*/", json.dumps(thinking.pools(key), ensure_ascii=False))
            meta["key"] = key
        elif key == "chain":
            words = ROOT.parents[1] / "words"
            script = (ROOT / "chain.js").read_text(encoding="utf-8")
            script = script.replace("/*BASIC*/", json.dumps((words / "basic.txt").read_text(encoding="utf-8"), ensure_ascii=False))
            script = script.replace("/*COMMON*/", json.dumps(pack((words / "common.txt").read_text(encoding="utf-8").split())))
        elif key == "choice":
            script = (ROOT / "choice.js").read_text(encoding="utf-8")
            script = script.replace("/*ROUNDS*/", json.dumps(choice.standalone(choice.ROUNDS), ensure_ascii=False))
            meta["key"] = key
        elif key == "riddle":
            script = (ROOT / "riddle.js").read_text(encoding="utf-8")
            script = script.replace("/*ROUNDS*/", json.dumps(riddle.standalone(riddle.ROUNDS), ensure_ascii=False))
            meta["key"] = key
        elif key in COUNTS:
            script = (ROOT / "challenge.js").read_text(encoding="utf-8")
            script = script.replace("/*ROUNDS*/", json.dumps(standalone(key), ensure_ascii=False))
            # 삼색 금고의 3D 금고·열쇠 그림은 HTML 하나로 실행되도록 안에 넣는다.
            script = script.replace("/*VAULT*/", json.dumps(pictures(ROOT / key) if key == "vault" else {}))
            meta["key"] = key
        else:
            script = (ROOT / f"{key}.js").read_text(encoding="utf-8")
        # 규칙은 위 파일에, 무대(그림·배치·연출)는 scenes/<게임>.js 에 있다.
        scene = ROOT / "scenes" / f"{key}.js"
        if scene.exists():
            script = scene.read_text(encoding="utf-8") + "\n" + script
        # 화면 껍데기: 삼색 금고는 전용 스킨, 나머지 게임은 모두 같은 상태 줄·결과 줄을 쓴다.
        skin = (ROOT / "skins" / ("vault.css" if key == "vault" else "hud.css")).read_text(encoding="utf-8")
        apps[game_id] = template.replace("/*SKIN*/", skin).replace("/*META*/", json.dumps(meta, ensure_ascii=False)).replace("/*GAME*/", script)
    return tools, apps


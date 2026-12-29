"""One classroom match. Only the server holds solutions and sealed votes."""
import random
import secrets
import time

from fastapi import HTTPException

from app.strategy_games import GAMES, SCREEN_ONLY
from app.services import match_log, riddle, textbook, thinking
from app.services.challenges import COUNTS, NEWS, challenge, evidence_for, settle

NAMES = {game[0]: game for game in GAMES}
CATALOG = {key: game for key, game in NAMES.items() if key not in SCREEN_ONLY}
STORIES = [
    ["화단의 흙이 바싹 말랐다.", "그래서 빗물을 모으기로 했다.", "이를 위해 빈 통을 마당에 놓았다.", "다음 날 통에 고인 물을 화단에 주었다."],
    ["도서관에서 낡은 지도를 찾았다.", "그 지도 뒤에는 암호가 있었다.", "암호를 풀자 종탑의 위치가 나왔다.", "그곳에 가 보니 편지가 있었다."],
    ["강에 쓰레기가 늘었다.", "이를 조사하러 학생들이 강변에 갔다.", "조사 결과 가장 많은 쓰레기는 병이었다.", "이 결과를 바탕으로 병 수거함을 설치했다."],
]
PROJECTS = [
    ["마을버스",4,5,0,2], ["도시 숲",4,0,6,1], ["돌봄 교실",4,0,1,6],
    ["자전거길",3,3,3,0], ["무장애 보도",3,3,0,3], ["그늘 쉼터",3,0,3,3],
    ["공유 정류장",2,2,1,1], ["텃밭 교실",2,0,2,2],
]
ROUTES = [
    [[1,2,20,3],[3,4,16,4],[1,4,40,5]],
    [[2,3,24,6],[1,3,45,3],[5,6,18,5]],
    [[1,5,80,6],[3,5,25,4],[4,5,20,3]],
    [[3,8,48,4],[1,2,34,2],[7,8,24,7]],
]


def require(condition, message):
    if not condition:
        raise HTTPException(409, message)


class Match:
    def __init__(self, game, mode, seconds, book=None, quiz=None):
        self.book = book  # 교과서 내용으로 바꾼 문제. 없으면 기본 문제
        self.quiz = quiz or []
        self.game, self.mode, self.seconds = game, mode, seconds
        self.owner = secrets.token_urlsafe(24)
        self.touched = time.monotonic()
        self.players = {}
        self.reset()

    def reset(self):
        self.phase = "lobby"
        self.index = 0
        self.total = {"orbit": 4, "coast": 5, "riddle": len(riddle.ROUNDS), **COUNTS, **thinking.TOTAL}.get(self.game, 3)
        if self.book:
            self.total = textbook.total(self.game, self.book)
        self.total += len(self.quiz)
        self.in_quiz = False
        self.coast_result = ""
        self.problem = {}
        self.votes = {}
        self.results = {}
        self.history = {}  # 참가자별 라운드 기록. 끝난 뒤 진행자의 평가표에만 쓴다
        self.log = []      # 라운드마다 무엇을 물었고 답이 무엇이었는지. 역시 진행자에게만 준다
        self.feedback = ""
        self.deadline = 0
        self.stock = 0
        self.hints = []
        self.round = {}
        self.study_until = 0
        for p in self.players.values():
            p["points"] = 0

    def join(self, name):
        require(self.phase == "lobby", "이미 시작한 경기입니다.")
        require(len(self.players) < (12 if self.mode == "team" else 40), "참가 정원이 찼습니다.")
        require(name and all(p["name"] != name for p in self.players.values()), "다른 별명을 입력하세요.")
        token = secrets.token_urlsafe(24)
        self.players[token] = {"name": name, "points": 0}
        return token

    def begin(self):
        self.phase = "play"
        self.index += 1
        self.results, self.votes, self.feedback = {}, {}, ""
        self.deadline = time.monotonic() + self.seconds
        self.hints = []
        i = self.index - 1
        if self.index > self.total - len(self.quiz):
            self.in_quiz = True
            self.problem, self.answer = textbook.quiz_round(self.quiz[i - (self.total - len(self.quiz))])
            return
        if self.game in thinking.TOTAL:
            self.round = (textbook.make(self.game, self.book, i) if self.book else
                          thinking.make(self.game, i, len(self.players)))
            self.problem, self.answer, self.hints = self.round["problem"], self.round["answer"], self.round["hints"]
            if self.game == "words":
                self.study_until = time.monotonic() + thinking.STUDY
                self.deadline += thinking.STUDY
        elif self.game in COUNTS:
            self.problem, self.answer, self.explanation = (
                textbook.make_case(self.book, i) if self.book else challenge(self.game, i))
            if self.game == "case":
                self.evidence = textbook.answers(self.book[i]) if self.book else evidence_for(i)
        elif self.game == "riddle":
            self.problem, self.answer, self.explanation, self.evidence = riddle.make(self.book or riddle.ROUNDS, i)
        elif self.game == "signal":
            base = i * 12
            self.answer = random.randrange(12)
            n = self.answer + base + 1
            self.hints = ["홀수" if n % 2 else "짝수", f"3으로 나눈 나머지 {n % 3}",
                          f"{base+6}보다 큼" if n > base+6 else f"{base+6} 이하"]
            self.problem = {"options": list(range(base+1, base+13)), "clues": self.hints[:1]}
        elif self.game == "press":
            lines = (self.book or STORIES)[i]
            cards = random.sample(lines, len(lines))
            if cards == lines:
                cards.reverse()
            self.answer = [cards.index(line) for line in lines]
            self.problem = {"options": cards}
        elif self.game == "lab":
            self.answer = random.randrange(8)
            lo, hi = 0, 7
            for _ in range(3):
                mid = (lo + hi) // 2
                volume = random.choice([10, 20, 30])
                mass = (9 + mid*2)*volume//10
                floats = self.answer > mid
                self.hints.append(f"{mass}g, {volume}mL 시료가 " + ("뜸" if floats else "가라앉음"))
                if floats:
                    lo = mid + 1
                else:
                    hi = mid
            self.problem = {"options": [f"{(8+2*j)/10:.1f}" for j in range(8)], "clues": self.hints[:1]}
        elif self.game == "orbit":
            options = random.sample((self.book or ROUTES)[i], 3)
            self.values = [a*r/b-c for a,b,r,c in options]
            self.answer = self.values.index(max(self.values))
            self.problem = {"options": options}
        elif self.game == "council":
            self.problem = {"options": PROJECTS, "needs": [[5,5,5],[4,8,5],[5,4,8]][i]}
        else:
            count = len(self.players)
            if i == 0:
                self.stock = count * 10
            self.problem = {"options": [1,2,3,4,5], "stock": self.stock, "goal": 5*count, "growth": 3*count}

    def submit(self, token, index, picks):
        require(self.phase == "play" and index == self.index and time.monotonic() < self.deadline,
                "제출 시간이 끝났습니다.")
        require(token not in self.votes, "이미 제출했습니다.")
        n = len(self.problem["options"])
        require(picks and len(set(picks)) == len(picks) and all(0 <= x < n for x in picks), "선택을 확인하세요.")
        if self.in_quiz:
            require(len(picks) == 1, "보기 하나를 고르세요.")
        elif self.game in thinking.TOTAL:
            require(time.monotonic() >= self.study_until, "카드가 뒤집힌 뒤 선택하세요.")
            message = thinking.check(self.game, self.problem, picks)
            require(not message, message)
        elif self.game == "vault":
            require(len(picks) == 3, "블록 세 개를 고르세요.")
        elif self.game == "council":
            require(sum(PROJECTS[x][1] for x in picks) <= 12, "예산 12칸을 초과했습니다.")
        else:
            require(len(picks) == (n if self.game == "press" else 1), "선택을 완료하세요.")
        # 단서·질문을 몇 개 본 뒤에 냈는지도 남긴다.
        self.votes[token] = (picks, len(self.problem.get("opened") or self.problem.get("clues", [])))

    def reveal(self):
        self.phase = "reveal"
        if self.in_quiz:
            self.problem["correct"] = self.answer
            correct = self.problem["options"][self.answer]
            self.feedback = f"정답은 {correct}입니다. (PDF {self.problem['page']}쪽)"
            for token, (picks, _) in self.votes.items():
                gain = 10 if picks[0] == self.answer else 0
                self.players[token]["points"] += gain
                self.results[token] = {"gain": gain, "choice": self.problem["options"][picks[0]]}
            return
        if self.game in thinking.TOTAL:
            everyone = [picks for picks, _ in self.votes.values()]
            for token, (picks, used) in self.votes.items():
                gain, label = thinking.score(self.game, self.problem, self.answer, picks, used, everyone)
                self.players[token]["points"] += gain
                self.results[token] = {"gain": gain, "choice": label}
            extra, self.feedback = thinking.settle(self.game, self.round, everyone)
            self.problem = {**self.problem, **extra}
            return
        options = self.problem["options"]
        if self.game in {"lab", "signal", "orbit"}:
            self.problem["correct"] = self.answer
        if self.game == "press":
            self.problem["order"] = self.answer
        if self.game in COUNTS or self.game == "riddle":
            self.problem["solution"] = self.answer
            self.feedback = self.explanation
            if self.game == "riddle":
                self.problem["evidence"] = self.evidence  # 공개하지 않은 질문의 대답까지 보여 준다
            if self.game == "market":
                self.problem["delta"] = NEWS[self.index-1][1]+[0]
        elif self.game == "coast":
            total = sum(p[0]+1 for p,_ in self.votes.values())
            left = max(0, self.stock-total)
            count = len(self.players)
            growth = 0 if not left else (count if left < 3*count else 3*count)
            self.stock = min(count*14, left+growth)
            self.feedback = f"모두 {total}마리를 잡았고 {self.stock-left}마리가 늘어 이제 {self.stock}마리입니다."
            if not self.stock:
                self.total = self.index + len(self.quiz)
        elif self.game == "press":
            self.feedback = "원래 순서는 " + ", ".join("ABCDE"[x] for x in self.answer) + "입니다."
        elif self.game == "council":
            self.feedback = "세 목표를 모두 채운 모둠은 10점에 남긴 예산을 더하고, 모자란 모둠은 채운 목표마다 2점입니다."
        elif self.game == "orbit":
            self.feedback = "기대 순이익은 왼쪽부터 " + ", ".join(f"{v:g}" for v in self.values) + "입니다."
        else:
            self.problem["clues"] = self.hints
            self.feedback = "정답은 " + str(options[self.answer]) + (" g/mL입니다." if self.game == "lab" else "번 신호탑입니다.")
        for token, (picks, used) in self.votes.items():
            if self.game in COUNTS:
                gain = settle(self.game, self.index-1, picks, self.answer)
                label = ", ".join(str(x+1) for x in sorted(picks)) if self.game=="vault" else str(options[picks[0]]).split(" · ")[0]
                if self.game == "case":
                    label = "ABCD"[picks[0]]
            elif self.game == "riddle":
                gain = riddle.gain(picks == self.answer, used)
                label = str(options[picks[0]])
            elif self.game == "coast":
                gain = picks[0]+1 if total <= self.problem["stock"] else 0
                label = f"{picks[0]+1}마리"
            elif self.game == "council":
                cost, *stats = [sum(PROJECTS[x][j] for x in picks) for j in range(1,5)]
                hits = sum(v >= goal for v,goal in zip(stats, self.problem["needs"]))
                gain = 22-cost if hits == 3 else hits*2
                label = ", ".join(str(x+1) for x in picks)
            elif self.game == "press":
                gain = 10 if picks == self.answer else sum(a == b for a,b in zip(picks,self.answer))
                label = "".join("ABCDE"[x] for x in picks)
            elif self.game == "orbit":
                gain = 10 if picks[0] == self.answer else 0
                label = "ABC"[picks[0]]
            else:
                gain = 12-2*used if picks[0] == self.answer else 0
                label = str(options[picks[0]])
            self.players[token]["points"] += gain
            self.results[token] = {"gain":gain, "choice":label}

    def control(self, action, index, phase):
        require(self.index == index and self.phase == phase, "화면을 갱신한 뒤 다시 시도하세요.")
        if action == "start" and self.phase == "lobby":
            require(self.players, "참가자가 필요합니다.")
            self.begin()
        elif action.startswith("ask-") and self.phase == "play" and not self.in_quiz and self.game in ("case", "riddle"):
            key = action[4:]
            opened = self.problem["opened"]
            limit = self.problem.get("limit", 3)
            require(key in [str(n) for n in range(len(self.evidence))] and key not in opened and len(opened) < limit,
                    "질문을 확인하세요.")
            opened[key] = self.evidence[int(key)]
        elif action == "hint" and self.phase == "play":
            shown = len(self.problem.get("clues", []))
            require(shown < len(self.hints), "모든 단서가 공개되었습니다.")
            self.problem["clues"] = self.hints[:shown+1]
            if self.game == "atoll":
                self.problem["shown"] = self.round["extra"]["beacons"][:shown+1]
        elif action == "extend" and self.phase == "play":
            self.deadline = max(self.deadline, time.monotonic())+30
        elif action == "reveal" and self.phase == "play":
            self.reveal()
            self.log.append(match_log.describe("quiz" if self.in_quiz else self.game, self.problem, self.feedback))
            for key in self.players:
                result = self.results.get(key)
                # 단서가 여럿인 게임은 몇 개를 보고 맞혔는지도 남긴다.
                self.keep(key, {**result, "clues": self.votes[key][1]} if result and self.hints else result)
        elif action == "next" and self.phase == "reveal":
            if self.game == "coast" and self.index == self.total - len(self.quiz):
                win = self.stock >= self.problem["goal"] and all(p["points"] >= 12 for p in self.players.values())
                self.coast_result = ("공동 생존 성공" if win else "공동 목표 미달") + f", 남은 물고기 {self.stock}마리"
            if self.index == self.total:
                self.phase = "final"
                if self.game == "coast":
                    self.feedback = self.coast_result
            else:
                self.begin()
        elif action == "restart" and self.phase == "final":
            self.reset()
        else:
            raise HTTPException(409, "지금은 사용할 수 없습니다.")

    def keep(self, token, result):
        self.history.setdefault(token, []).append(result)

    def view(self, token):
        host = token == self.owner
        if not host and token not in self.players:
            raise HTTPException(403, "참가 정보를 확인하세요.")
        self.touched = time.monotonic()
        problem = self.problem
        if self.game == "words" and self.phase == "play" and not self.in_quiz:
            study = self.study_until - time.monotonic()
            # 외우는 동안에는 문제를, 뒤집힌 뒤에는 낱말을 보내지 않는다.
            problem = ({"options": problem["options"], "study": study} if study > 0 else
                       {**problem, "options": [""]*len(problem["options"])})
        players = [{**p, "submitted":key in self.votes, **self.results.get(key,{})}
                   for key,p in self.players.items()]
        if host and self.phase == "final":
            for p, key in zip(players, self.players):
                p["history"] = self.history.get(key, [])
        extra = {"log": self.log} if host and self.phase == "final" else {}
        return dict(**extra, game=self.game, book=bool(self.book or self.quiz), quiz=self.in_quiz,
                    title=NAMES[self.game][1], question=NAMES[self.game][-1],
                    phase=self.phase, mode=self.mode, index=self.index, total=self.total, host=host,
                    me=None if host else self.players[token]["name"], seconds=self.seconds,
                    remaining=max(0, self.deadline-time.monotonic()) if self.phase=="play" else 0,
                    players=sorted(players,key=lambda p:-p["points"]), problem=problem, feedback=self.feedback)


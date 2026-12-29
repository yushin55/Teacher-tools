"""기록이 남는 탐구 게임. 학생이 저마다 판단과 까닭을 글로 쓰고, 새 자료를 본 뒤 판단을 다시 살핀다.

수행평가와 생활기록부의 근거가 되도록 네 단계의 글을 학생별로 남긴다.
  1 첫 판단    자료를 보고 하나를 고르고, 쓴 자료와 까닭을 적는다
  2 새 자료    판단을 흔드는 자료를 보고 유지하거나 고친다
  3 반론       이름을 가린 다른 학생의 주장에 답한다
  4 마무리 글  사건마다 정해 둔 세 칸을 채운다
의견에는 점수를 매기지 않는다. 고른 의견을 뒷받침하는 자료를 골랐는지만 점수로 준다.
학생이 쓴 글은 외부 AI 로 보내지 않고, 진행자에게만 준다.
"""
import random
import secrets
import time

from app.services.arena import Match, require
from app.services.inquiry_cases import CASES

STAGES = ("첫 판단", "새 자료", "반론", "마무리 글")
SHORTEST, LONGEST = 15, 500


def supports(case, option, number):
    return number in case["support"][option]


def gain_of(case, option, cards):
    """의견을 뒷받침하는 자료마다 3점, 관계없는 자료마다 1점을 뺀다."""
    hits = sum(supports(case, option, c) for c in cards)
    return max(0, hits*3 - (len(cards)-hits))


def shuffled(case):
    """처음 자료의 순서를 판마다 섞는다. 쓸모없는 자료의 자리를 외우지 못하게."""
    first, count = case["first"], len(case["evidence"])
    order = random.sample(range(first), first) + list(range(first, count))
    return {**case, "evidence": [case["evidence"][i] for i in order],
            "support": [[order.index(i) for i in cards] for cards in case["support"]]}


class InquiryMatch(Match):
    def reset(self):
        super().reset()
        self.case = shuffled(CASES[self.game])
        self.total = len(STAGES) + len(self.quiz)
        self.run = secrets.token_hex(6)  # 한 판의 번호. 다시 하면 바뀌어 평가표가 덮이지 않는다
        self.notes = {}   # 참가자별 {단계: 제출한 내용}
        self.given = {}   # 3단계에서 참가자가 받은 다른 학생의 주장

    def last_pick(self, token):
        mine = self.notes.get(token, {})
        return next((mine[n]["pick"] for n in (2, 1) if n in mine), None)

    def begin(self):
        if self.index >= len(STAGES):  # 네 단계가 끝난 뒤의 교과서 확인 문제
            return super().begin()
        self.phase = "play"
        self.index += 1
        self.results, self.votes, self.feedback = {}, {}, ""
        self.deadline = time.monotonic() + self.seconds
        shown = len(self.case["evidence"]) if self.index > 1 else self.case["first"]
        self.problem = {"stage": STAGES[self.index-1], "options": self.case["options"], "role": self.case["role"],
                        "question": self.case["question"], "evidence": self.case["evidence"][:shown],
                        "fresh": list(range(self.case["first"], shown)) if self.index == 2 else [],
                        "report": self.case["report"] if self.index == 4 else []}
        if self.index == 3:
            self.deal()

    def deal(self):
        """되도록 의견이 다른 학생의 까닭을 나눠 준다. 없으면 준비한 반론을 준다."""
        pool = [(t, self.last_pick(t), (n.get(2) or n.get(1))["text"]) for t, n in self.notes.items()]
        for k, token in enumerate(self.players):
            mine = self.last_pick(token)
            others = [x for x in pool if x[0] != token and x[1] != mine]
            if others and mine is not None:
                _, pick, text = others[k % len(others)]
            else:
                pick = ((mine or 0) + 1) % len(self.case["options"])
                text = self.case["counter"][pick]
            self.given[token] = {"pick": pick, "text": text}

    def write(self, token, index, pick, cards, texts):
        require(not self.in_quiz, "보기를 골라 제출하세요.")
        require(self.phase == "play" and index == self.index and time.monotonic() < self.deadline + 3,
                "제출 시간이 끝났습니다.")
        require(token not in self.votes, "이미 제출했습니다.")
        texts = [" ".join(t.split()) for t in texts]
        require(len(texts) == (3 if index == 4 else 1), "빈칸을 확인하세요.")
        require(all(SHORTEST <= len(t) <= LONGEST for t in texts), f"{SHORTEST}자 이상 {LONGEST}자 이하로 써 주세요.")
        if index < 3:
            require(pick in range(len(self.case["options"])), "의견을 하나 고르세요.")
            require(1 <= len(cards) <= 3 and len(set(cards)) == len(cards)
                    and all(0 <= c < len(self.problem["evidence"]) for c in cards), "근거로 쓸 자료를 한 장에서 세 장까지 고르세요.")
        elif index == 3:
            require(pick in (0, 1), "받아들일지 반박할지 고르세요.")
            cards = []
        else:
            pick, cards = None, []
        self.votes[token] = (texts, 0)
        self.notes.setdefault(token, {})[index] = {"pick": pick, "cards": cards, "text": texts[0], "texts": texts}

    def submit(self, token, index, picks):
        require(self.in_quiz, "이 게임은 글을 써서 참여합니다.")
        super().submit(token, index, picks)

    def label(self, token):
        note, i = self.notes[token][self.index], self.index
        if i == 3:
            return ("일부 받아들임", "반박함")[note["pick"]]
        if i == 4:
            return "마무리 글 제출"
        name = self.case["options"][note["pick"]]
        before = self.notes[token].get(1)
        if i == 2 and before:
            return name + (" (유지)" if before["pick"] == note["pick"] else " (바꿈)")
        return name

    def reveal(self):
        if self.in_quiz:
            return super().reveal()
        self.phase = "reveal"
        case, i = self.case, self.index
        for token in self.votes:
            note = self.notes[token][i]
            gain = gain_of(case, note["pick"], note["cards"]) if i < 3 else 0
            self.players[token]["points"] += gain
            self.results[token] = {"gain": gain, "choice": self.label(token)}
        if i < 3:
            sent = [self.notes[t][i] for t in self.votes]
            self.problem["counts"] = [sum(n["pick"] == o for n in sent) for o in range(len(case["options"]))]
            self.problem["moved"] = sum(n[1]["pick"] != n[2]["pick"] for n in self.notes.values() if 1 in n and 2 in n) if i == 2 else 0
        self.feedback = case["notes"][i-1]

    def control(self, action, index, phase):
        super().control(action, index, phase)
        if action == "reveal" and not self.in_quiz:
            # 공통 기록에는 고른 것과 점수만 있다. 학생이 쓴 글을 더한다.
            for token in self.players:
                row = self.history[token][-1]
                if row:
                    # 결과(results)는 모든 참가자에게 가므로, 글은 반드시 따로 복사한 기록에만 더한다.
                    row = self.history[token][-1] = dict(row)
                    note = self.notes[token][self.index]
                    row["writing"] = note["texts"]
                    row["cards"] = [self.case["evidence"][c]["title"] for c in note["cards"]]
                    if self.index == 3:
                        row["given"] = self.given[token]["text"]

    def view(self, token):
        data = super().view(token)
        if data["host"]:
            data["run"] = self.run
            # 서버가 꺼져도 잃지 않도록 단계가 끝날 때마다 진행자 화면에 넘겨 저장하게 한다.
            if self.phase in ("reveal", "final"):
                order = {p["name"]: self.history.get(t, []) for t, p in self.players.items()}
                data["players"] = [{**p, "history": order[p["name"]]} for p in data["players"]]
                data["log"] = self.log
        else:
            data["mine"] = self.notes.get(token, {})
            data["given"] = self.given.get(token)
        return data

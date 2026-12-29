"""영어 끝말잇기. 참가자가 차례로 앞 낱말의 마지막 글자로 시작하는 낱말을 잇는다."""
import random
import re
import time
from functools import lru_cache
from pathlib import Path

from app.services.arena import Match, require

ROOT = Path(__file__).parents[1] / "words"
TOP_GAIN = 10   # 긴 낱말도 한 번에 최대 10점
SHOWN = 24      # 화면에 보내는 최근 낱말 수


@lru_cache
def basic():
    """낱말 → 뜻. 힌트와 시작 낱말은 여기서만 고른다."""
    lines = (ROOT / "basic.txt").read_text(encoding="utf-8").splitlines()
    return dict(pair.split("=") for line in lines if line and line[0] != "#" for pair in line.split(", "))


@lru_cache
def common():
    return frozenset((ROOT / "common.txt").read_text(encoding="utf-8").split())


def clean(word):
    return word.strip().lower()


def problem(word, letter, used):
    """쓸 수 없는 까닭. 괜찮으면 빈 글."""
    if re.search("[ㄱ-ㅎㅏ-ㅣ가-힣]", word):
        return "영어로 적어 주세요. 한/영 키를 확인하세요."
    if not re.fullmatch("[a-z]{3,20}", word):
        return "띄어쓰기와 기호 없이 세 글자 이상 적어 주세요."
    if word[0] != letter:
        return f"‘{letter}’로 시작하는 낱말을 적어 주세요."
    if word in used:
        return f"‘{word}’은(는) 이미 나온 낱말입니다."
    return ""


def opener(used):
    """잇기 쉬운 글자로 끝나는 시작 낱말."""
    return random.choice([w for w in basic() if 4 <= len(w) <= 6 and w[-1] in "adeghklmnprstw" and w not in used])


def clue(letter, used):
    words = [w for w in basic() if w[0] == letter and w not in used]
    if not words:
        return None
    word = random.choice(words)
    return {"mask": word[0] + "_"*(len(word)-1), "meaning": basic()[word]}


def laps(players):
    """한 판이 너무 길어지지 않게 인원에 맞춰 바퀴 수를 정한다."""
    return 10 if players == 1 else 5 if players <= 6 else 3 if players <= 12 else 2 if players <= 20 else 1


class ChainMatch(Match):
    def reset(self):
        super().reset()
        self.total = laps(len(self.players)) + len(self.quiz)
        self.links, self.used = [], set()
        self.order, self.turn, self.misses = [], 0, 0
        self.asked, self.hint = "", None

    def begin(self):
        if self.in_quiz:
            return super().begin()
        self.phase = "play"
        self.order = random.sample(list(self.players), len(self.players))
        self.total = laps(len(self.order)) + len(self.quiz)
        self.index = 1
        self.open_with(opener(self.used))
        self.next_clock()

    def open_with(self, word):
        self.links.append({"word": word, "meaning": basic().get(word, ""), "name": "", "gain": 0})
        self.used.add(word)
        self.misses = 0

    def next_clock(self):
        self.asked, self.hint = "", None
        self.deadline = time.monotonic() + self.seconds

    @property
    def letter(self):
        return self.links[-1]["word"][-1]

    @property
    def current(self):
        return self.order[self.turn % len(self.order)]

    def tick(self):
        """시간이 다 되면 차례를 넘긴다. 화면이 상태를 물을 때마다 확인한다."""
        if self.phase == "play" and not self.in_quiz and time.monotonic() >= self.deadline:
            self.miss()

    def miss(self):
        self.results[self.current] = {"gain": 0, "choice": "통과"}
        self.keep(self.current, None)
        self.misses += 1
        # 같은 글자에서 두 번 이어서 막히면 새 낱말로 시작한다.
        if self.misses >= min(2, len(self.order)) and self.turn + 1 < (self.total - len(self.quiz)) * len(self.order):
            self.open_with(opener(self.used))
        self.advance()

    def advance(self):
        self.turn += 1
        if self.turn >= (self.total - len(self.quiz)) * len(self.order):
            self.finish()
        else:
            self.index = self.turn // len(self.order) + 1
            self.next_clock()

    def finish(self):
        self.asked, self.hint = "", None
        if self.quiz:
            # 다음 문제의 기록이 모두 같은 위치에 오도록 진행 중이던 바퀴를 맞춘다.
            completed = max((len(rows) for rows in self.history.values()), default=0)
            for token in self.players:
                rows = self.history.setdefault(token, [])
                rows.extend([None] * (completed - len(rows)))
            self.log = [{"question": "영어 끝말잇기", "result": "참가자별 낱말 기록을 확인하세요."}
                        for _ in range(completed)]
            self.index = self.total - len(self.quiz)
            super().begin()
        else:
            self.phase = "final"

    def link(self, word):
        token = self.current
        gain = min(TOP_GAIN, len(word))
        if self.hint:
            gain = (gain + 1) // 2
        self.players[token]["points"] += gain
        self.results[token] = {"gain": gain, "choice": word}
        self.keep(token, {**self.results[token], "clues": 1 if self.hint else 0})
        self.links.append({"word": word, "meaning": basic().get(word, ""), "name": self.players[token]["name"], "gain": gain})
        self.used.add(word)
        self.misses = 0
        self.advance()

    def play(self, token, turn, action, word):
        self.tick()
        require(self.phase == "play" and not self.in_quiz and turn == self.turn, "차례가 넘어갔습니다.")
        require(token == self.current, "아직 내 차례가 아닙니다.")
        if action == "pass":
            self.miss()
        elif action == "hint":
            require(not self.hint, "힌트는 한 차례에 한 번만 볼 수 있습니다.")
            self.hint = clue(self.letter, self.used)
            require(self.hint, "이 글자에는 준비된 힌트가 없습니다.")
        else:
            word = clean(word)
            message = problem(word, self.letter, self.used)
            require(not message, message)
            if word not in common():
                self.asked = word
                require(False, f"‘{word}’은(는) 사전에 없습니다. 철자를 확인하세요. 맞는 낱말이면 선생님이 인정할 수 있습니다.")
            self.link(word)

    def submit(self, token, index, picks):
        if self.in_quiz:
            return super().submit(token, index, picks)
        require(False, "이 게임은 낱말을 적어서 참여합니다.")

    def control(self, action, index, phase):
        self.tick()
        if self.in_quiz:
            return super().control(action, index, phase)
        if action in ("accept", "skip", "finish", "extend") and self.phase == "play":
            require(phase == "play" and index == self.index, "화면을 갱신한 뒤 다시 시도하세요.")
            if action == "accept":
                require(self.asked, "인정할 낱말이 없습니다.")
                self.link(self.asked)
            elif action == "skip":
                self.miss()
            elif action == "finish":
                self.finish()
            else:
                self.deadline += 30
        else:
            require(action in ("start", "restart"), "지금은 사용할 수 없습니다.")
            super().control(action, index, phase)

    def view(self, token):
        self.tick()
        data = super().view(token)
        if self.in_quiz and self.phase != "final":
            return data
        words = len(self.links)
        data["problem"] = {"chain": self.links if self.phase == "final" else self.links[-SHOWN:], "count": words}
        if self.phase == "play":
            data["problem"].update(laps=self.total - len(self.quiz), letter=self.letter, turn=self.turn, hint=self.hint,
                                   now=self.players[self.current]["name"], mine=token == self.current,
                                   next=self.players[self.order[(self.turn+1) % len(self.order)]]["name"],
                                   asked=self.asked if token == self.owner else "")
        return data

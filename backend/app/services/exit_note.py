"""정리 글: 게임을 마친 뒤 학생이 저마다 세 가지를 쓴다. 교실 화면 하나로 한 게임도 학생별 기록이 남는다.

  1 정리 문제의 답과 까닭   모범 답안은 마감한 뒤에만 공개한다
  2 함께 이야기한 질문에 대한 자기 생각
  3 게임에서 헷갈렸던 것과 해결한 방법
점수는 없다. 글은 방에만 두고 진행자에게만 주며, 외부 AI 로 보내지 않는다.
"""
import time

from app.lessons import LESSONS
from app.services.arena import Match, require
from app.services.inquiry_cases import CASES
from app.strategy_games import GAMES

# 탐구 게임은 단계마다 이미 글을 쓴다
OPEN = {game[0]: game for game in GAMES if game[0] not in CASES}
SHORTEST, LONGEST = 10, 500


def prompts_for(game, own_book=False):
    """[제목, 묻는 말] 세 개. 교과서 문제로 바꾼 판에는 기본 정리 문제가 맞지 않는다."""
    first = (["오늘 배운 것", "오늘 게임에서 쓴 개념 하나를 자기 말로 설명하세요."] if own_book else
             ["정리 문제", LESSONS[game]["check"]["q"] + " 답과 까닭을 함께 쓰세요."])
    return [first, ["내 생각", OPEN[game][-1]],
            ["돌아보기", "게임에서 헷갈렸던 것은 무엇이고, 어떻게 풀었나요?"]]


class ExitNote(Match):
    def __init__(self, game, seconds, own_book=False):
        self.own_book = own_book
        super().__init__(game, "solo", seconds)

    @classmethod
    def after(cls, match, seconds=300):
        """실시간 개인전이 끝난 방에서 같은 학생들과 이어서 쓴다. 앞의 기록은 그대로 넘긴다."""
        room = cls(match.game, seconds, bool(match.book))
        room.owner, room.players, room.history, room.log = match.owner, match.players, match.history, match.log
        room.begin()
        return room

    def reset(self):
        super().reset()
        self.total = 1
        self.writing = {}

    def begin(self):
        self.phase, self.index = "play", 1
        self.deadline = time.monotonic() + self.seconds
        self.problem = {"prompts": prompts_for(self.game, self.own_book)}

    def submit(self, token, index, picks):
        require(False, "글을 써서 제출하세요.")

    def write(self, token, index, pick, cards, texts):
        require(self.phase == "play" and time.monotonic() < self.deadline + 3, "제출 시간이 끝났습니다.")
        require(token not in self.votes, "이미 제출했습니다.")
        texts = [" ".join(t.split()) for t in texts]
        require(len(texts) == 3 and all(SHORTEST <= len(t) <= LONGEST for t in texts),
                f"세 칸을 모두 {SHORTEST}자 이상 {LONGEST}자 이하로 써 주세요.")
        self.votes[token] = (texts, 0)
        self.writing[token] = texts

    def control(self, action, index, phase):
        require(self.index == index and self.phase == phase, "화면을 갱신한 뒤 다시 시도하세요.")
        if action == "start" and self.phase == "lobby":
            require(self.players, "참가자가 필요합니다.")
            self.begin()
        elif action == "extend" and self.phase == "play":
            self.deadline = max(self.deadline, time.monotonic()) + 60
        elif action == "reveal" and self.phase == "play":
            self.phase = "reveal"
            if not self.own_book:
                self.problem["answer"] = LESSONS[self.game]["check"]["a"]
        else:
            require(False, "지금은 사용할 수 없습니다.")

    def view(self, token):
        data = super().view(token)
        data["exit"] = True
        if data["host"] and self.phase == "reveal":
            by_name = {p["name"]: t for t, p in self.players.items()}
            titles = [title for title, _ in self.problem["prompts"]]
            data["log"] = self.log
            data["players"] = [{**p, "history": self.history.get(by_name[p["name"]], []),
                                "exit": {"titles": titles, "texts": self.writing.get(by_name[p["name"]])}}
                               for p in data["players"]]
        return data

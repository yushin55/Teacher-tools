"""교과서 내용으로 게임 문제를 바꾸는 API. 받은 본문은 저장하지 않는다."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.config import get_settings
from app.routers.ai import _ai_error
from app.services import textbook
from app.strategy_games import GAMES

router = APIRouter(prefix="/api/textbook", tags=["textbook"])
GAME_IDS = {game[0] for game in GAMES}


class Lesson(BaseModel):
    text: str = Field(max_length=20000)
    quiz: bool = False


def parse_or_422(game, text, quiz=False):
    try:
        if quiz:
            if game not in GAME_IDS:
                raise ValueError("교과서 내용으로 바꿀 수 없는 게임입니다.")
            return textbook.parse_quiz(text)
        return textbook.parse(game, text)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error


@router.get("")
def status():
    return {"ai": get_settings().vertex_enabled, "games": list(textbook.PARSERS)}


@router.post("/{game}")
def build(game: str, body: Lesson):
    """선생님이 확인한 글을 검사하고 교실 화면용 라운드를 돌려준다."""
    book = parse_or_422(game, body.text, body.quiz)
    if body.quiz:
        rounds = [{**problem, "answer": answer} for problem, answer in map(textbook.quiz_round, book)]
        return {"rounds": rounds, "total": len(rounds), "quiz": True}
    return {"rounds": textbook.standalone(game, book), "total": textbook.total(game, book)}


@router.post("/{game}/draft")
def draft(game: str, body: Lesson):
    """교과서 본문으로 초안을 만든다. (Vertex AI)"""
    if game not in textbook.PARSERS:
        raise HTTPException(404, "교과서 내용으로 바꿀 수 없는 게임입니다.")
    if len(body.text.strip()) < 20:
        raise HTTPException(422, "읽은 본문이 너무 짧습니다. 다른 쪽을 선택해 주세요.")
    try:
        return {"text": textbook.draft(game, body.text)}
    except Exception as exc:  # noqa: BLE001
        raise _ai_error(exc) from exc

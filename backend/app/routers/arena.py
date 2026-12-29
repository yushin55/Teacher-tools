"""Short-lived, single-process game rooms. Async handlers mutate without awaiting."""
import secrets
import time
from typing import Literal

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, Field, StrictInt

from app.routers.textbook import parse_or_422
from app.services.arena import CATALOG, Match, require
from app.services.exit_note import OPEN, ExitNote
from app.services.inquiry import CASES, InquiryMatch
from app.services.repository import Repository, get_repository
from app.services.wordchain import ChainMatch

router = APIRouter(prefix="/api/arena", tags=["classroom"])
rooms: dict[str, Match] = {}


class Setup(BaseModel):
    game: str
    mode: Literal["team", "solo"]
    seconds: int = Field(90, ge=10, le=600)
    book: str = Field("", max_length=20000)  # 교과서 내용으로 바꾼 문제 (선생님이 확인한 글)
    book_quiz: bool = False
    exit: bool = False  # 게임 없이 정리 글만 받는 방


class Join(BaseModel):
    name: str = Field(min_length=1, max_length=12)


class Session(BaseModel):
    token: str = Field(max_length=80)


class Vote(Session):
    index: int
    picks: list[StrictInt] = Field(max_length=8)


class Word(Session):
    turn: int
    action: Literal["say", "hint", "pass"] = "say"
    word: str = Field("", max_length=40)


class Note(Session):
    index: int
    pick: StrictInt | None = None
    cards: list[StrictInt] = Field(default_factory=list, max_length=3)
    texts: list[str] = Field(min_length=1, max_length=3)


class Control(Session):
    action: str
    index: int
    phase: str


def find(code):
    room = rooms.get(code)
    if not room or time.monotonic()-room.touched > 7200:
        raise HTTPException(404, "방을 찾을 수 없습니다. 참가 코드를 확인하세요.")
    return room


@router.post("")
async def create(body: Setup):
    require(body.game in (OPEN if body.exit else CATALOG), "지원하지 않는 게임입니다.")
    book = parse_or_422(body.game, body.book, body.book_quiz) if (body.book or body.book_quiz) and not body.exit else None
    for code, room in list(rooms.items()):
        if time.monotonic()-room.touched > 7200:
            del rooms[code]
    require(len(rooms) < 200, "열려 있는 방이 너무 많습니다.")
    code = str(100000 + secrets.randbelow(900000))
    while code in rooms:
        code = str(100000 + secrets.randbelow(900000))
    if body.exit:
        room = rooms[code] = ExitNote(body.game, body.seconds, bool(body.book))
        return {"code": code, "token": room.owner, "state": room.view(room.owner)}
    kind = ChainMatch if body.game == "chain" else InquiryMatch if body.game in CASES else Match
    room = rooms[code] = kind(body.game, body.mode, body.seconds,
                              book=None if body.book_quiz else book, quiz=book if body.book_quiz else None)
    return {"code":code, "token":room.owner, "state":room.view(room.owner)}


@router.post("/{code}/join")
async def join(code: str, body: Join):
    room = find(code)
    token = room.join(body.name.strip())
    return {"code":code, "token":token, "state":room.view(token)}


@router.post("/{code}/state")
async def state(code: str, body: Session):
    return find(code).view(body.token)


@router.post("/{code}/answer")
async def answer(code: str, body: Vote):
    room = find(code)
    room.view(body.token)
    require(body.token in room.players, "참가자만 답할 수 있습니다.")
    room.submit(body.token, body.index, body.picks)
    return room.view(body.token)


@router.post("/{code}/word")
async def word(code: str, body: Word):
    """영어 끝말잇기: 낱말 잇기, 힌트, 통과."""
    room = find(code)
    room.view(body.token)
    require(isinstance(room, ChainMatch), "낱말을 적는 게임이 아닙니다.")
    room.play(body.token, body.turn, body.action, body.word)
    return room.view(body.token)


@router.post("/{code}/note")
async def note(code: str, body: Note):
    """탐구 게임의 의견·자료·까닭이나 정리 글을 낸다. 글은 방에만 두고 어디에도 저장하지 않는다."""
    room = find(code)
    room.view(body.token)
    require(isinstance(room, (InquiryMatch, ExitNote)), "글을 쓰는 게임이 아닙니다.")
    require(body.token in room.players, "참가자만 답할 수 있습니다.")
    room.write(body.token, body.index, body.pick, body.cards, body.texts)
    return room.view(body.token)


@router.post("/{code}/control")
async def control(code: str, body: Control, tasks: BackgroundTasks, repo: Repository = Depends(get_repository)):
    room = find(code)
    require(body.token == room.owner, "진행자만 조작할 수 있습니다.")
    if body.action == "close":
        del rooms[code]
        return {"closed": True}
    if body.action == "write":
        require(room.phase == "final" and room.mode == "solo" and room.game in OPEN, "지금은 사용할 수 없습니다.")
        room = rooms[code] = ExitNote.after(room)
        return room.view(body.token)
    room.control(body.action, body.index, body.phase)
    if body.action == "start" and not isinstance(room, ExitNote):
        tasks.add_task(repo.increment, "studio-" + room.game, "uses")  # 실시간 대전도 플레이 수에 넣는다
    return room.view(body.token)


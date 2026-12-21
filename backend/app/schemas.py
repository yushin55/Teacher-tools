"""API 요청/응답 모델."""

from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field

Level = Literal["초등", "중학교", "고등학교"]
ThumbKind = Literal["quiz", "bars", "timer", "cards", "map", "pie", "notes", "wave"]
SortKey = Literal["popular", "latest", "remix"]


class Thumb(BaseModel):
    kind: ThumbKind = "quiz"
    color: str = "#3B6EF5"


class ToolBase(BaseModel):
    title: str = Field(..., max_length=60)
    level: Level
    subject: str
    desc: str = Field(..., max_length=200)
    tool: str = Field(..., description="제작에 쓴 AI 도구 (Claude, ChatGPT ...)")
    prompt: str
    memo: str = ""
    url: str = Field("", description="실행 링크")
    author: str = ""
    thumb: Thumb = Thumb()


class ToolCreate(ToolBase):
    """자료 올리기 요청. 공개 전 점검을 위해 status 는 pending 으로 저장됩니다."""


class Tool(ToolBase):
    id: str
    uses: int = 0
    remixes: int = 0
    badge: Optional[str] = None
    createdAt: str
    status: Literal["pending", "published"] = "published"


class Faq(BaseModel):
    id: str
    q: str
    a: str
    order: int = 0


class BetaSignup(BaseModel):
    email: EmailStr


class RemixRequest(BaseModel):
    tool_id: Optional[str] = None
    prompt: Optional[str] = Field(None, description="tool_id 대신 프롬프트를 직접 보낼 때")
    level: Optional[Level] = None
    subject: Optional[str] = None
    request: str = Field("", max_length=500, description="선생님의 추가 요청")


class RemixResponse(BaseModel):
    prompt: str


class ReviewRequest(BaseModel):
    title: str
    desc: str = ""
    prompt: str


class ReviewItem(BaseModel):
    check: str = Field(..., description="점검 항목 이름")
    passed: bool
    reason: str


class ReviewResponse(BaseModel):
    items: list[ReviewItem]
    summary: str

"""API 요청/응답 모델."""

from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

Level = Literal["초등", "중학교", "고등학교"]
ThumbKind = Literal["quiz", "bars", "timer", "cards", "map", "pie", "notes", "wave"]
SortKey = Literal["popular", "latest", "remix"]
Status = Literal["pending", "published", "rejected"]

# HTML 파일 최대 크기 (글자 수). Firestore 문서 한도(1MB) 안에 들어가도록.
MAX_HTML_LENGTH = 500_000


class Thumb(BaseModel):
    kind: ThumbKind = "quiz"
    color: str = Field("#3B6EF5", pattern=r"^#[0-9A-Fa-f]{6}$")


# ---------------- 공개 전 점검 ----------------


class ReviewItem(BaseModel):
    check: str = Field(..., description="점검 항목 이름")
    passed: bool
    reason: str


class ReviewResult(BaseModel):
    passed: bool = Field(..., description="모든 항목 통과 → 바로 공개")
    items: list[ReviewItem]
    summary: str
    ai: bool = Field(False, description="AI 점검이 함께 실행됐는지")


class AiReview(BaseModel):
    """Vertex AI 에 요청하는 JSON 형식."""

    items: list[ReviewItem]
    summary: str


# ---------------- 수업 도구 ----------------


class ToolInput(BaseModel):
    """자료 올리기 / 수정 요청. 로그인 없이 작성자 이름(별명)만 받습니다."""

    title: str = Field(..., min_length=2, max_length=60)
    level: Level
    subject: str = Field(..., min_length=1, max_length=20)
    desc: str = Field(..., min_length=5, max_length=200)
    tool: str = Field(..., min_length=1, max_length=30, description="제작에 쓴 AI 도구")
    prompt: str = Field(..., min_length=10, max_length=5000)
    memo: str = Field("", max_length=300)
    url: str = Field("", max_length=500, description="실행 링크 (url 또는 html 중 하나 필수)")
    html: str = Field("", max_length=MAX_HTML_LENGTH, description="HTML 파일 내용")
    author: str = Field(..., min_length=1, max_length=20, description="작성자 이름 또는 별명")
    thumb: Thumb = Thumb()
    remixOf: Optional[str] = Field(None, description="리믹스한 원작 도구 id")
    sourceConfirmed: bool = Field(False, description="다른 자료를 썼다면 출처를 밝혔다는 확인")

    @field_validator("title", "subject", "desc", "tool", "author", "memo", "url")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("url")
    @classmethod
    def _check_url(cls, v: str) -> str:
        if v and not v.startswith(("http://", "https://")):
            raise ValueError("링크는 http:// 또는 https:// 로 시작해야 합니다.")
        return v

    @model_validator(mode="after")
    def _need_url_or_html(self):
        if not self.url and not self.html.strip():
            raise ValueError("실행 링크나 HTML 파일 중 하나는 있어야 합니다.")
        return self


class OriginalRef(BaseModel):
    """리믹스 원작 정보 (원작이 지워져도 이름은 남도록 복사해 둡니다)."""

    id: str
    title: str
    author: str


class Tool(BaseModel):
    id: str
    title: str
    level: Level
    subject: str
    desc: str
    tool: str
    prompt: str
    memo: str = ""
    url: str = ""
    author: str = ""
    thumb: Thumb = Thumb()
    uses: int = 0
    remixes: int = 0
    badge: Optional[str] = None
    createdAt: str
    status: Status = "published"
    hasHtml: bool = False
    remixOf: Optional[str] = None
    original: Optional[OriginalRef] = None
    review: Optional[ReviewResult] = None


class ToolSaved(BaseModel):
    tool: Tool
    review: ReviewResult


class ToolCreated(ToolSaved):
    editToken: str = Field(..., description="수정·삭제용 키. 이 응답에서만 한 번 내려갑니다.")


class ToolHtml(BaseModel):
    html: str


# ---------------- 기타 ----------------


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

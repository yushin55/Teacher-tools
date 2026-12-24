"""API 요청/응답 모델."""

from typing import Annotated, Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, computed_field, field_validator, model_validator
from app.curriculum import STANDARDS

Level = Literal["초등", "중학교", "고등학교"]
Subject = Annotated[str, StringConstraints(min_length=1, max_length=20, strip_whitespace=True)]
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


class Players(BaseModel):
    """함께 할 수 있는 인원 (min~max 명)."""

    min: int = Field(..., ge=1, le=200)
    max: int = Field(..., ge=1, le=200)

    @model_validator(mode="after")
    def _ordered(self):
        if self.min > self.max:
            raise ValueError("최대 인원은 최소 인원보다 작을 수 없습니다.")
        return self


class Criterion(BaseModel):
    """평가 요소 하나와 수준별 모습. 생활기록부 초안에도 이 문장을 씁니다."""

    name: str = Field(..., min_length=1, max_length=30)
    high: str = Field(..., min_length=5, max_length=150)
    mid: str = Field("", max_length=150)
    low: str = Field("", max_length=150)

    @field_validator("name", "high", "mid", "low", mode="before")
    @classmethod
    def _strip(cls, v):
        return v.strip() if isinstance(v, str) else v


class Assessment(BaseModel):
    """평가요소: 수행평가·생활기록부에 쓸 수 있는지(O/X)와 평가 방법."""

    performance: bool = False
    record: bool = False
    method: str = Field("", max_length=300)
    criteria: list[Criterion] = Field(default_factory=list, max_length=5)

    @model_validator(mode="after")
    def _explain(self):
        self.method = self.method.strip()
        if not (self.performance or self.record):
            self.method, self.criteria = "", []
        elif len(self.method) < 5 or not self.criteria:
            raise ValueError("평가요소를 O로 표시했다면 평가 방법과 평가 요소를 하나 이상 적어 주세요.")
        return self


class ToolInput(BaseModel):
    """자료 올리기 / 수정 요청. 로그인 없이 작성자 이름(별명)만 받습니다."""

    title: str = Field(..., min_length=2, max_length=60)
    level: Level
    subject: Subject
    levels: list[Level] = Field(default_factory=list, max_length=3)
    subjects: list[Subject] = Field(default_factory=list)
    isGame: bool = False
    standardKey: str = ""
    unit: str = Field("", max_length=70)
    objective: str = Field("", max_length=180)
    players: Optional[Players] = None
    minutes: Optional[int] = Field(None, ge=1, le=300, description="걸리는 시간(분)")
    assessment: Optional[Assessment] = None
    desc: str = Field(..., min_length=5, max_length=200)
    tool: str = Field("", max_length=30, description="제작에 쓴 AI 도구")
    prompt: str = Field("", max_length=5000)
    memo: str = Field("", max_length=300)
    url: str = Field("", max_length=500, description="실행 링크 (url 또는 html 중 하나 필수)")
    html: str = Field("", max_length=MAX_HTML_LENGTH, description="HTML 파일 내용")
    image: str = Field("", max_length=1000, description="대표 이미지 주소 (링크 미리보기에서 가져오거나 직접 입력)")
    author: str = Field(..., min_length=1, max_length=20, description="작성자 이름 또는 별명")
    thumb: Thumb = Thumb()
    remixOf: Optional[str] = Field(None, description="리믹스한 원작 도구 id")
    sourceConfirmed: bool = Field(False, description="다른 자료를 썼다면 출처를 밝혔다는 확인")
    private: bool = Field(False, description="비공개: 올린 사람만 볼 수 있음")

    @field_validator("title", "subject", "desc", "tool", "author", "memo", "url", "image", "unit", "objective")
    @classmethod
    def _strip(cls, v: str) -> str:
        return v.strip()

    @field_validator("url")
    @classmethod
    def _check_url(cls, v: str) -> str:
        if v and not v.startswith(("http://", "https://")):
            raise ValueError("링크는 http:// 또는 https:// 로 시작해야 합니다.")
        return v

    @field_validator("image")
    @classmethod
    def _check_image(cls, v: str) -> str:
        if v and not v.startswith(("https://", "http://")):
            raise ValueError("대표 이미지 주소는 http:// 또는 https:// 로 시작해야 합니다.")
        return v

    @model_validator(mode="after")
    def _need_url_or_html(self):
        self.levels = list(dict.fromkeys([self.level, *self.levels]))
        self.subjects = list(dict.fromkeys([self.subject, *self.subjects]))
        if self.standardKey:
            row = STANDARDS.get(self.standardKey)
            if not row or row["level"] not in self.levels or row["subject"] not in self.subjects:
                raise ValueError("선택한 학교급과 교과에 맞는 성취기준을 선택해 주세요.")
        if not self.url and not self.html.strip():
            raise ValueError("실행 링크나 HTML 파일 중 하나는 있어야 합니다.")
        return self


class OriginalRef(BaseModel):
    """리믹스 원작 정보 (원작이 지워져도 이름은 남도록 복사해 둡니다)."""

    id: str
    title: str
    author: str


class About(BaseModel):
    """기본 게임의 자세한 설명 (app/game_details.py)."""

    story: str
    steps: list[str]
    score: str
    learn: str


class Tool(BaseModel):
    isGame: bool = False
    standardKey: str = ""
    unit: str = ""
    objective: str = ""
    summary: str = Field("", description="표지에 쓰는 한 줄 소개. 비어 있으면 desc 를 씁니다.")
    about: Optional[About] = None
    players: Optional[Players] = None
    minutes: Optional[int] = None
    assessment: Optional[Assessment] = None

    @computed_field
    @property
    def standard(self) -> Optional[dict]:
        return STANDARDS.get(self.standardKey)

    id: str
    title: str
    level: Level
    subject: str
    levels: list[Level] = Field(default_factory=list)
    subjects: list[str] = Field(default_factory=list)
    desc: str
    memo: str = ""
    url: str = ""
    image: str = Field("", description="대표 이미지 주소. 비어 있으면 thumb 그림을 씁니다.")
    author: str = ""
    thumb: Thumb = Thumb()
    uses: int = 0
    views: int = 0
    saves: int = 0
    remixes: int = 0
    badge: Optional[str] = None
    createdAt: str
    status: Status = "published"
    hasHtml: bool = False
    remixOf: Optional[str] = None
    original: Optional[OriginalRef] = None
    review: Optional[ReviewResult] = None
    ownerId: str = Field("", description="올린 사람의 프로필 id. 로그인하지 않고 올렸으면 비어 있습니다.")
    private: bool = False
    mine: bool = Field(False, description="요청한 사람이 고칠 수 있는 자료인지 (저장하지 않는 값)")

    @model_validator(mode="after")
    def _include_primary_categories(self):
        self.levels = list(dict.fromkeys([self.level, *self.levels]))
        self.subjects = list(dict.fromkeys([self.subject, *self.subjects]))
        return self


class ToolSaved(BaseModel):
    tool: Tool
    review: ReviewResult


class ToolCreated(ToolSaved):
    editToken: str = Field(..., description="수정·삭제용 키. 이 응답에서만 한 번 내려갑니다.")


class Visibility(BaseModel):
    private: bool


class Profile(BaseModel):
    """올린 사람 프로필. 이름은 자료를 올릴 때 적은 이름입니다."""

    id: str
    name: str = ""
    mine: bool = False
    hidden: int = Field(0, description="다른 사람에게 보이지 않는 자료 수 (본인에게만 알려 줌)")
    tools: list[Tool] = Field(default_factory=list)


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


class LinkPreview(BaseModel):
    """링크의 대표 이미지·제목·설명 (페이지의 og:* 메타 태그)."""

    url: str
    title: str = ""
    description: str = ""
    image: str = ""
    siteName: str = ""
    favicon: str = ""


class RoundNote(BaseModel):
    """라운드 하나의 문제와 정답."""

    question: str = Field("", max_length=2000)
    result: str = Field("", max_length=600)


class RoundRecord(BaseModel):
    model_config = ConfigDict(extra="forbid")

    choice: str = Field("", max_length=300)
    gain: float = 0
    clues: Optional[int] = Field(None, ge=0, le=10, description="답을 낼 때까지 본 단서 수")


class MatchRecord(BaseModel):
    """참가자 한 명(모둠전이면 한 모둠)의 기록. 이름 대신 번호만 받습니다."""

    # 이름 같은 다른 값이 섞여 오면 AI 로 보내지 않고 거절합니다.
    model_config = ConfigDict(extra="forbid")

    id: int = Field(..., ge=1, le=100)
    rounds: list[Optional[RoundRecord]] = Field(..., max_length=30)


class AssessRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    toolId: str = Field("", max_length=100)
    activity: str = Field("", max_length=300)
    team: bool = False
    criteria: list[Criterion] = Field(..., min_length=1, max_length=5)
    log: list[RoundNote] = Field(default_factory=list, max_length=30)
    records: list[MatchRecord] = Field(..., min_length=1, max_length=10)


class LevelAdvice(BaseModel):
    name: str
    level: Literal["high", "mid", "low", "unknown"]
    reason: str


class RecordAdvice(BaseModel):
    id: int
    items: list[LevelAdvice]


class AssessResponse(BaseModel):
    records: list[RecordAdvice]


class RemixRequest(BaseModel):
    tool_id: Optional[str] = None
    prompt: Optional[str] = Field(None, description="tool_id 대신 프롬프트를 직접 보낼 때")
    level: Optional[Level] = None
    subject: Optional[str] = None
    request: str = Field("", max_length=500, description="선생님의 추가 요청")


class RemixResponse(BaseModel):
    prompt: str

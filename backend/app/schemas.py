"""API 요청/응답 모델."""

from typing import Annotated, Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field, StringConstraints, computed_field, field_validator, model_validator
from app.curriculum import STANDARDS
from app.worksheets import WORKSHEETS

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
    isHelper: bool = False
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
        if self.isGame and self.isHelper:
            raise ValueError("게임 교실 또는 수업 도우미 중 한 곳을 선택해 주세요.")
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


class Concept(BaseModel):
    term: str
    text: str


class Check(BaseModel):
    q: str
    a: str


class Sheet(BaseModel):
    columns: list[str]
    rows: int


class InfoCard(BaseModel):
    """정보 차이 활동에서 한 팀만 보는 카드. 상대에게 물어야 하는 칸은 None."""

    title: str
    mission: str
    note: str
    columns: list[str]
    rows: list[list[str | None]]
    facts: list[list[str | None]]


class Lesson(BaseModel):
    """게임을 수업에 잇는 자료 (app/lessons.py)."""

    goal: str
    warmup: str
    concepts: list[Concept]
    check: Check
    sheet: Sheet
    report: list[dict[str, str]] | None = None
    cards: dict[str, list[InfoCard]] | None = None


class Tool(BaseModel):
    isGame: bool = False
    isHelper: bool = False
    standardKey: str = ""
    unit: str = ""
    objective: str = ""
    summary: str = Field("", description="표지에 쓰는 한 줄 소개. 비어 있으면 desc 를 씁니다.")
    about: Optional[About] = None
    lesson: Optional[Lesson] = None
    players: Optional[Players] = None
    minutes: Optional[int] = None
    assessment: Optional[Assessment] = None

    @computed_field
    @property
    def hasWorksheet(self) -> bool:
        return self.id in WORKSHEETS or self.lesson is not None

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


class WorksheetQuestion(BaseModel):
    prompt: str
    answer: str


class Worksheet(BaseModel):
    instructions: str
    questions: list[WorksheetQuestion]


class WorksheetDetail(Tool):
    worksheet: Worksheet | None = None


class ToolSaved(BaseModel):
    tool: Tool
    review: ReviewResult


class ToolCreated(ToolSaved):
    editToken: str = Field(..., description="수정·삭제용 키. 이 응답에서만 한 번 내려갑니다.")


class Visibility(BaseModel):
    private: bool


# ---------------- AI 교육 (강의 영상 · 교육 자료) ----------------


class PostInput(BaseModel):
    """글 올리기 / 수정 요청. 영상과 파일은 서버에 저장하지 않고 공개 링크로 받습니다."""

    kind: Literal["video", "doc"]
    title: str = Field(..., min_length=2, max_length=60)
    desc: str = Field(..., min_length=5, max_length=200)
    url: str = Field("", max_length=500, description="영상 또는 자료 링크. 영상은 필수, 자료는 본문만 있어도 됩니다.")
    body: str = Field("", max_length=10_000)
    tool: str = Field("", max_length=30, description="내용에서 쓰는 AI 도구")
    image: str = Field("", max_length=1000, description="대표 이미지 주소")
    author: str = Field(..., min_length=1, max_length=20)
    private: bool = False
    sourceConfirmed: bool = False

    @field_validator("title", "desc", "url", "body", "tool", "image", "author", mode="before")
    @classmethod
    def _strip(cls, v):
        return v.strip() if isinstance(v, str) else v

    @field_validator("url", "image")
    @classmethod
    def _check_link(cls, v: str) -> str:
        if v and not v.startswith(("http://", "https://")):
            raise ValueError("링크는 http:// 또는 https:// 로 시작해야 합니다.")
        return v

    @model_validator(mode="after")
    def _need_content(self):
        if self.kind == "video" and not self.url:
            raise ValueError("강의 영상은 영상 링크가 있어야 합니다.")
        if not self.url and not self.body:
            raise ValueError("자료 링크나 본문 중 하나는 있어야 합니다.")
        return self


class Lesson(BaseModel):
    """여러 강의로 된 글에서 강의 하나."""

    title: str
    level: str = Field("", description="기초, 중급, 고급")
    length: str = Field("", description="영상 길이 (1:50)")
    desc: str = ""
    url: str
    image: str = ""
    body: str = ""


class Post(BaseModel):
    id: str
    kind: Literal["video", "doc"]
    title: str
    desc: str
    url: str = ""
    body: str = ""
    tool: str = ""
    image: str = ""
    author: str = ""
    ownerId: str = ""
    createdAt: str
    status: Status = "published"
    private: bool = False
    review: Optional[ReviewResult] = None
    lessons: list[Lesson] = Field(default_factory=list, description="강의가 여럿인 글. 이때 영상은 url 대신 여기에 있습니다. 지금은 예시 글에만 씁니다.")
    mine: bool = Field(False, description="요청한 사람이 고칠 수 있는 글인지 (저장하지 않는 값)")


class PostSaved(BaseModel):
    post: Post
    review: ReviewResult


class PostCreated(PostSaved):
    editToken: str = Field(..., description="수정·삭제용 키. 이 응답에서만 한 번 내려갑니다.")


# ---------------- 게시판 ----------------


class BoardAuthor(BaseModel):
    """글쓴이 표시. 이름 대신 학교급과 과목만 받습니다. (예: 초등학교 영어)"""

    school: Literal["초등학교", "중학교", "고등학교"]
    subject: Subject


class BoardCommentInput(BoardAuthor):
    body: Annotated[str, StringConstraints(min_length=1, max_length=1000, strip_whitespace=True)]


class BoardPostInput(BoardAuthor):
    category: Literal["game", "help", "site", "ai", "other", "free", "promo", "review"] = Field(
        ..., description="게임 요청(선생님들께), 사이트 요청 · AI 교육 요청 · 기타 문의(운영진에게), 자유글(모두에게)")
    title: Annotated[str, StringConstraints(min_length=2, max_length=60, strip_whitespace=True)]
    body: Annotated[str, StringConstraints(min_length=2, max_length=5000, strip_whitespace=True)]
    secret: Literal["", "body", "all"] = Field(
        "", description="운영진에게 쓰는 글만: '' 공개, body 내용만 비공개(제목은 보임), all 제목까지 비공개")
    password: Optional[Annotated[str, StringConstraints(min_length=4, max_length=20)]] = Field(
        None, description="비공개 글의 비밀번호. 고칠 때 비워 두면 원래 비밀번호를 그대로 씁니다. 해시만 저장합니다")


# 익명 게시판이라 아래 응답에 ownerId 를 넣지 않습니다. 이름이 적힌 프로필로 이어지기 때문입니다.


class BoardPost(BaseModel):
    # 운영진 글(공지 등)은 글쓴이 입력과 모양이 달라 BoardPostInput 의 제한을 그대로 두지 않습니다.
    category: str = Field(..., description="game, help, site, ai, other, free, promo, review, 그리고 운영진만 쓰는 notice")
    title: str
    body: str
    school: str = ""
    subject: str = ""
    id: str
    createdAt: str
    views: int = 0
    comments: int = 0
    takers: int = Field(0, description="만들어 보겠다고 수락한 선생님 수")
    mine: bool = False
    official: bool = Field(False, description="운영진 글. 학교급·과목 대신 author 로 보입니다")
    author: str = ""
    pinned: bool = Field(False, description="공지. 목록 맨 위에 고정")
    hot: bool = Field(False, description="조회수·댓글 수로 고른 HOT 글. 공지 아래에 고정")
    secret: str = Field("", description="'' 공개, body 내용만 비공개, all 제목까지 비공개")
    locked: bool = Field(False, description="비공개 글이라 이 사람에게 내용(과 제목)을 가렸는지")


class BoardComment(BoardCommentInput):
    id: str
    createdAt: str
    byAuthor: bool = False
    byAdmin: bool = False
    mine: bool = False


class BoardTaker(BoardAuthor):
    createdAt: str
    mine: bool = False


class BoardDetail(BoardPost):
    commentList: list[BoardComment] = Field(default_factory=list)
    takerList: list[BoardTaker] = Field(default_factory=list)


class BoardViews(BaseModel):
    views: int


class Profile(BaseModel):
    """올린 사람 프로필. 이름은 자료를 올릴 때 적은 이름입니다."""

    id: str
    name: str = ""
    mine: bool = False
    hidden: int = Field(0, description="다른 사람에게 보이지 않는 자료 수 (본인에게만 알려 줌)")
    tools: list[Tool] = Field(default_factory=list)
    posts: list[Post] = Field(default_factory=list, description="AI 교육에 올린 글")


class ToolHtml(BaseModel):
    html: str


# ---------------- 기타 ----------------


class Faq(BaseModel):
    id: str
    q: str
    a: str
    order: int = 0


class BetaSignup(BaseModel):
    """베타 사전신청."""

    email: EmailStr
    school: Annotated[str, StringConstraints(min_length=1, max_length=80, strip_whitespace=True)]
    subject: Subject


class Inquiry(BaseModel):
    """학교 도입 문의. 답장에 필요한 것만 받는다."""

    name: str = Field(min_length=1, max_length=40)
    school: str = Field(min_length=1, max_length=80)
    email: EmailStr
    size: str = Field("", max_length=60, description="함께 쓸 학급이나 선생님 수")
    message: str = Field("", max_length=1000)

    @field_validator("name", "school", mode="before")
    @classmethod
    def _strip(cls, value):
        return value.strip() if isinstance(value, str) else value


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

"""공개 전 점검.

1) 규칙 점검 (항상): 개인정보 입력, 외부 전송, 출처 확인
2) AI 점검 (Vertex AI 키가 있을 때만): 규칙이 놓친 부분을 한 번 더

모든 항목을 통과하면 바로 공개(published), 하나라도 걸리면 운영자 확인 대기(pending).
규칙을 고치려면 이 파일의 패턴 목록만 수정하면 됩니다.
"""

import logging
import re

from app.config import get_settings
from app.schemas import PostInput, ReviewItem, ReviewResult, ToolInput

logger = logging.getLogger(__name__)

CHECK_PRIVACY = "개인정보"
CHECK_EXTERNAL = "외부 전송"
CHECK_SOURCE = "출처 표기"

# ---- 개인정보 ----
# 입력칸 속성(name, id, placeholder, aria-label, type)에 이런 단어가 있으면 개인정보를 받는 것으로 봅니다.
PRIVACY_FIELD_WORDS = [
    "실명", "연락처", "전화", "휴대폰", "핸드폰", "주소", "학번", "생년월일", "주민", "이메일", "학부모",
    "phone", "mobile", "tel", "email", "e-mail", "address", "birth", "realname", "student_id", "studentid",
]
# 프롬프트에 "이름/연락처…을 입력받아" 같은 요구가 있는지
PRIVACY_PROMPT_RE = re.compile(
    r"(학생\s*)?(실명|이름|연락처|전화\s*번호|휴대폰|주소|학번|생년월일|주민\s*번호|이메일)\s*(을|를|과|와|,|및)?\s*"
    r"(입력|적|받|수집|저장|기록)"
)
# 실제 개인정보가 들어 있는지
PHONE_RE = re.compile(r"01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}")
RRN_RE = re.compile(r"\d{6}\s?-\s?[1-4]\d{6}")
INPUT_TAG_RE = re.compile(r"<input\b[^>]*>", re.IGNORECASE)

# ---- 외부 전송 ----
EXTERNAL_PATTERNS = [
    (re.compile(r"\bfetch\s*\("), "fetch() 로 외부에 요청을 보냅니다"),
    (re.compile(r"XMLHttpRequest"), "XMLHttpRequest 로 외부에 요청을 보냅니다"),
    (re.compile(r"sendBeacon"), "sendBeacon 으로 데이터를 보냅니다"),
    (re.compile(r"new\s+WebSocket"), "WebSocket 으로 외부와 연결합니다"),
    (re.compile(r"\baxios\b|\$\.(ajax|post|get)\s*\("), "외부 요청 라이브러리를 씁니다"),
    (re.compile(r"<form\b[^>]*\baction\s*=\s*['\"]?https?:", re.IGNORECASE), "입력 내용을 외부 주소로 제출합니다"),
    (re.compile(r"firebase|supabase|firestore\.googleapis|script\.google\.com", re.IGNORECASE), "외부 저장소(DB)에 연결합니다"),
]
SCRIPT_SRC_RE = re.compile(r"<script\b[^>]*\bsrc\s*=\s*['\"](https?:)?//([^/'\"]+)", re.IGNORECASE)
# 라이브러리만 내려받는 잘 알려진 CDN 은 허용
CDN_ALLOWLIST = (
    "cdn.jsdelivr.net", "unpkg.com", "cdnjs.cloudflare.com", "cdn.tailwindcss.com",
    "code.jquery.com", "fonts.googleapis.com", "cdn.plot.ly", "esm.sh",
)


def _privacy_check(data: ToolInput) -> ReviewItem:
    problems = []
    if PRIVACY_PROMPT_RE.search(data.prompt):
        problems.append("프롬프트에 학생 정보를 입력받는 내용이 있습니다")

    for tag in INPUT_TAG_RE.findall(data.html):
        attrs = tag.lower()
        if re.search(r"type\s*=\s*['\"]?(tel|email)", attrs) or any(w in attrs for w in PRIVACY_FIELD_WORDS):
            problems.append("HTML 에 연락처·주소 같은 개인정보 입력칸이 있습니다")
            break

    content = " ".join([data.title, data.desc, data.prompt, data.memo, data.unit, data.objective, data.html,
                        data.assessment.model_dump_json() if data.assessment else ""])
    if PHONE_RE.search(content) or RRN_RE.search(content):
        problems.append("전화번호나 주민등록번호로 보이는 값이 들어 있습니다")

    if problems:
        return ReviewItem(check=CHECK_PRIVACY, passed=False, reason=" / ".join(problems))
    return ReviewItem(check=CHECK_PRIVACY, passed=True, reason="학생을 알아볼 수 있는 정보를 받지 않습니다.")


def _external_check(data: ToolInput) -> ReviewItem:
    if not data.html.strip():
        return ReviewItem(
            check=CHECK_EXTERNAL,
            passed=True,
            reason="링크로 올린 자료라 코드를 직접 확인하지 않았습니다. 학생 입력을 외부로 보내지 않는지 꼭 확인해 주세요.",
        )

    problems = [msg for pattern, msg in EXTERNAL_PATTERNS if pattern.search(data.html)]
    for _, host in SCRIPT_SRC_RE.findall(data.html):
        if not host.lower().endswith(CDN_ALLOWLIST):
            problems.append(f"알 수 없는 외부 스크립트({host})를 불러옵니다")
    if problems:
        return ReviewItem(check=CHECK_EXTERNAL, passed=False, reason=" / ".join(dict.fromkeys(problems)))
    return ReviewItem(check=CHECK_EXTERNAL, passed=True, reason="입력 내용을 외부로 보내는 코드가 없습니다.")


def _source_check(data: ToolInput | PostInput) -> ReviewItem:
    if not data.sourceConfirmed:
        return ReviewItem(check=CHECK_SOURCE, passed=False, reason="출처 표기 확인란에 체크해 주세요.")
    reason = "다른 자료를 썼다면 출처를 밝혔다고 확인했습니다."
    if getattr(data, "remixOf", None):
        reason += " 리믹스라 원작자 이름이 자동으로 함께 표시됩니다."
    return ReviewItem(check=CHECK_SOURCE, passed=True, reason=reason)


def _ai_items(data: ToolInput | PostInput) -> list[ReviewItem]:
    from app.services import ai_service

    if isinstance(data, PostInput):
        result = ai_service.review_post(data.title, data.desc, data.body, data.url)
    else:
        result = ai_service.review_tool(data.title, data.desc, data.prompt, data.html[:20_000])
    return [
        ReviewItem(check=f"AI · {item.check}", passed=item.passed, reason=item.reason) for item in result.items
    ]


def review(data: ToolInput) -> ReviewResult:
    return _finish(data, [_privacy_check(data), _external_check(data), _source_check(data)])


def review_post(data: PostInput) -> ReviewResult:
    """AI 교육 글 점검. 실행되는 코드가 없으므로 글에 적힌 개인정보와 출처를 봅니다."""
    content = " ".join([data.title, data.desc, data.body])
    found = PHONE_RE.search(content) or RRN_RE.search(content)
    privacy = ReviewItem(
        check=CHECK_PRIVACY,
        passed=not found,
        reason="전화번호나 주민등록번호로 보이는 값이 들어 있습니다" if found else "글에 연락처나 주민등록번호가 없습니다.",
    )
    return _finish(data, [privacy, _source_check(data)])


def _finish(data: ToolInput | PostInput, items: list[ReviewItem]) -> ReviewResult:
    used_ai = False
    if get_settings().vertex_enabled:
        try:
            items += _ai_items(data)
            used_ai = True
        except Exception:  # noqa: BLE001  AI 가 실패해도 규칙 점검 결과로 진행
            logger.exception("AI 점검 실패 - 규칙 점검만 사용")

    passed = all(item.passed for item in items)
    summary = (
        "점검을 모두 통과했습니다. 올리면 바로 공개됩니다."
        if passed
        else "확인이 필요한 항목이 있습니다. 고쳐서 다시 점검하거나, 그대로 올리면 운영자 확인 후 공개됩니다."
    )
    return ReviewResult(passed=passed, items=items, summary=summary, ai=used_ai)

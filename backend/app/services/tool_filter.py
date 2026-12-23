"""수업 도구 검색·필터·정렬.

Firestore 는 부분 문자열 검색을 지원하지 않으므로
목록을 가져온 뒤 서버에서 거릅니다. (자료가 수천 개를 넘으면 검색 엔진 도입 검토)
"""

from typing import Optional
from app.curriculum import STANDARDS

SORT_FIELDS = {
    "popular": "uses",
    "latest": "createdAt",
    "remix": "remixes",
}


def is_public(tool: dict) -> bool:
    """누구나 볼 수 있는 자료인지: 점검을 통과했고, 올린 사람이 비공개로 돌리지 않은 것."""
    return tool.get("status", "published") == "published" and not tool.get("private")


def filter_tools(
    tools: list[dict],
    level: Optional[list[str] | str] = None,
    subject: Optional[list[str] | str] = None,
    q: Optional[str] = None,
    sort: str = "popular",
) -> list[dict]:
    result = [t for t in tools if is_public(t)]

    if level:
        levels = {level} if isinstance(level, str) else set(level)
        result = [t for t in result if levels.intersection(t.get("levels") or [t["level"]])]
    if subject:
        subjects = {subject} if isinstance(subject, str) else set(subject)
        result = [t for t in result if subjects.intersection(t.get("subjects") or [t["subject"]])]
    if q:
        keyword = q.strip().lower()
        result = [
            t
            for t in result
            if keyword in " ".join(
                [t["title"], t["desc"], *(t.get("subjects") or [t["subject"]]),
                 *(t.get("levels") or [t["level"]]), t.get("author", ""), t.get("badge") or "",
                 t.get("unit", ""), t.get("objective", ""), *STANDARDS.get(t.get("standardKey"), {}).values()]
            ).lower()
        ]

    field = SORT_FIELDS.get(sort, "uses")
    return sorted(result, key=lambda t: t.get(field, 0), reverse=True)

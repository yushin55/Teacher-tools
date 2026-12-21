"""수업 도구 검색·필터·정렬.

Firestore 는 부분 문자열 검색을 지원하지 않으므로
목록을 가져온 뒤 서버에서 거릅니다. (자료가 수천 개를 넘으면 검색 엔진 도입 검토)
"""

from typing import Optional

SORT_FIELDS = {
    "popular": "uses",
    "latest": "createdAt",
    "remix": "remixes",
}


def filter_tools(
    tools: list[dict],
    level: Optional[str] = None,
    subject: Optional[str] = None,
    q: Optional[str] = None,
    sort: str = "popular",
) -> list[dict]:
    result = [t for t in tools if t.get("status", "published") == "published"]

    if level:
        result = [t for t in result if t["level"] == level]
    if subject:
        result = [t for t in result if t["subject"] == subject]
    if q:
        keyword = q.strip().lower()
        result = [
            t
            for t in result
            if keyword in " ".join(
                [t["title"], t["desc"], t["subject"], t["level"], t.get("prompt", "")]
            ).lower()
        ]

    field = SORT_FIELDS.get(sort, "uses")
    return sorted(result, key=lambda t: t.get(field, 0), reverse=True)

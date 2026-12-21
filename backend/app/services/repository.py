"""데이터 저장소. 읽고 쓰기만 하고, 규칙(점검·키 확인)은 tool_service.py 에 둡니다.

- Firebase 키가 있으면 FirestoreRepository (실제 DB)
- 없으면 MemoryRepository (seed_data 사용, 서버를 끄면 초기화)

Firestore 컬렉션
  tools         수업 도구 (문서 id = 도구 id). 목록을 가볍게 하려고 HTML 은 따로 저장
  tool_html     수업 도구 HTML { html }
  faqs          자주 묻는 질문
  beta_signups  베타 신청 이메일
"""

import copy
from datetime import datetime, timezone
from functools import lru_cache
from typing import Optional, Protocol

from app import seed_data
from app.firebase import get_db


class Repository(Protocol):
    def list_tools(self) -> list[dict]: ...
    def get_tool(self, tool_id: str) -> Optional[dict]: ...
    def save_tool(self, tool: dict, html: Optional[str] = None) -> None: ...
    def update_tool(self, tool_id: str, patch: dict, html: Optional[str] = None) -> None: ...
    def delete_tool(self, tool_id: str) -> None: ...
    def get_html(self, tool_id: str) -> Optional[str]: ...
    def increment(self, tool_id: str, field: str) -> Optional[dict]: ...
    def list_faqs(self) -> list[dict]: ...
    def add_beta_signup(self, email: str) -> None: ...


class MemoryRepository:
    def __init__(self) -> None:
        self._tools = {t["id"]: copy.deepcopy(t) for t in seed_data.TOOLS}
        self._html = dict(seed_data.SAMPLE_HTML)
        self._faqs = copy.deepcopy(seed_data.FAQS)
        self._beta: list[dict] = []

    def list_tools(self) -> list[dict]:
        return list(self._tools.values())

    def get_tool(self, tool_id: str) -> Optional[dict]:
        return self._tools.get(tool_id)

    def save_tool(self, tool: dict, html: Optional[str] = None) -> None:
        self._tools[tool["id"]] = tool
        if html:
            self._html[tool["id"]] = html

    def update_tool(self, tool_id: str, patch: dict, html: Optional[str] = None) -> None:
        self._tools[tool_id].update(patch)
        if html is not None:
            if html:
                self._html[tool_id] = html
            else:
                self._html.pop(tool_id, None)

    def delete_tool(self, tool_id: str) -> None:
        self._tools.pop(tool_id, None)
        self._html.pop(tool_id, None)

    def get_html(self, tool_id: str) -> Optional[str]:
        return self._html.get(tool_id)

    def increment(self, tool_id: str, field: str) -> Optional[dict]:
        tool = self._tools.get(tool_id)
        if tool is None:
            return None
        tool[field] = tool.get(field, 0) + 1
        return tool

    def list_faqs(self) -> list[dict]:
        return sorted(self._faqs, key=lambda f: f.get("order", 0))

    def add_beta_signup(self, email: str) -> None:
        self._beta.append({"email": email, "createdAt": datetime.now(timezone.utc).isoformat()})


class FirestoreRepository:
    def __init__(self, db) -> None:
        self.db = db

    def _tools(self):
        return self.db.collection("tools")

    def _html_ref(self, tool_id: str):
        return self.db.collection("tool_html").document(tool_id)

    def list_tools(self) -> list[dict]:
        return [{**doc.to_dict(), "id": doc.id} for doc in self._tools().stream()]

    def get_tool(self, tool_id: str) -> Optional[dict]:
        doc = self._tools().document(tool_id).get()
        return {**doc.to_dict(), "id": doc.id} if doc.exists else None

    def save_tool(self, tool: dict, html: Optional[str] = None) -> None:
        data = {k: v for k, v in tool.items() if k != "id"}
        self._tools().document(tool["id"]).set(data)
        if html:
            self._html_ref(tool["id"]).set({"html": html})

    def update_tool(self, tool_id: str, patch: dict, html: Optional[str] = None) -> None:
        self._tools().document(tool_id).update(patch)
        if html is not None:
            if html:
                self._html_ref(tool_id).set({"html": html})
            else:
                self._html_ref(tool_id).delete()

    def delete_tool(self, tool_id: str) -> None:
        self._tools().document(tool_id).delete()
        self._html_ref(tool_id).delete()

    def get_html(self, tool_id: str) -> Optional[str]:
        doc = self._html_ref(tool_id).get()
        return doc.to_dict().get("html") if doc.exists else None

    def increment(self, tool_id: str, field: str) -> Optional[dict]:
        from firebase_admin import firestore

        ref = self._tools().document(tool_id)
        if not ref.get().exists:
            return None
        ref.update({field: firestore.Increment(1)})
        return self.get_tool(tool_id)

    def list_faqs(self) -> list[dict]:
        docs = self.db.collection("faqs").order_by("order").stream()
        return [{**doc.to_dict(), "id": doc.id} for doc in docs]

    def add_beta_signup(self, email: str) -> None:
        from firebase_admin import firestore

        # 같은 이메일은 한 문서로 (중복 신청 방지)
        self.db.collection("beta_signups").document(email.lower()).set(
            {"email": email, "createdAt": firestore.SERVER_TIMESTAMP}
        )


@lru_cache
def get_repository() -> Repository:
    db = get_db()
    return FirestoreRepository(db) if db is not None else MemoryRepository()

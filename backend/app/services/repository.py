"""데이터 저장소.

- Firebase 키가 있으면 FirestoreRepository (실제 DB)
- 없으면 MemoryRepository (seed_data 사용, 서버를 끄면 초기화)

라우터는 get_repository() 만 사용하므로 저장소를 바꿔도 라우터는 그대로입니다.

Firestore 컬렉션
  tools         수업 도구 (문서 id = 도구 id)
  faqs          자주 묻는 질문
  beta_signups  베타 신청 이메일
"""

import copy
import uuid
from datetime import date, datetime, timezone
from functools import lru_cache
from typing import Optional, Protocol

from app import seed_data
from app.firebase import get_db


class Repository(Protocol):
    def list_tools(self) -> list[dict]: ...
    def get_tool(self, tool_id: str) -> Optional[dict]: ...
    def create_tool(self, data: dict) -> dict: ...
    def increment(self, tool_id: str, field: str) -> Optional[dict]: ...
    def list_faqs(self) -> list[dict]: ...
    def add_beta_signup(self, email: str) -> None: ...


def _new_tool(data: dict) -> dict:
    return {
        **data,
        "id": uuid.uuid4().hex[:12],
        "uses": 0,
        "remixes": 0,
        "badge": "NEW",
        "createdAt": date.today().isoformat(),
        "status": "pending",  # 공개 전 점검 후 published 로 변경
    }


class MemoryRepository:
    def __init__(self) -> None:
        self._tools = {t["id"]: {**copy.deepcopy(t), "status": "published"} for t in seed_data.TOOLS}
        self._faqs = copy.deepcopy(seed_data.FAQS)
        self._beta: list[dict] = []

    def list_tools(self) -> list[dict]:
        return list(self._tools.values())

    def get_tool(self, tool_id: str) -> Optional[dict]:
        return self._tools.get(tool_id)

    def create_tool(self, data: dict) -> dict:
        tool = _new_tool(data)
        self._tools[tool["id"]] = tool
        return tool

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

    def list_tools(self) -> list[dict]:
        return [{**doc.to_dict(), "id": doc.id} for doc in self.db.collection("tools").stream()]

    def get_tool(self, tool_id: str) -> Optional[dict]:
        doc = self.db.collection("tools").document(tool_id).get()
        return {**doc.to_dict(), "id": doc.id} if doc.exists else None

    def create_tool(self, data: dict) -> dict:
        tool = _new_tool(data)
        self.db.collection("tools").document(tool["id"]).set(tool)
        return tool

    def increment(self, tool_id: str, field: str) -> Optional[dict]:
        from firebase_admin import firestore

        ref = self.db.collection("tools").document(tool_id)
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

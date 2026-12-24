"""데이터 저장소. 읽고 쓰기만 하고, 규칙(점검·키 확인)은 tool_service.py 에 둡니다.

- Firebase 키가 있으면 FirestoreRepository (실제 DB)
- 없으면 LocalRepository (개인 업로드와 조회·저장·플레이 수는 SQLite, 베타 신청은 메모리)

Firestore 컬렉션
  tools         수업 도구 (문서 id = 도구 id). 목록을 가볍게 하려고 HTML 은 따로 저장
  tool_html     수업 도구 HTML { html }
  faqs          자주 묻는 질문
  beta_signups  베타 신청 이메일
"""

import copy
import json
import sqlite3
from pathlib import Path
from contextlib import closing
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
    def increment(self, tool_id: str, field: str, by: int = 1) -> Optional[dict]: ...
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

    def increment(self, tool_id: str, field: str, by: int = 1) -> Optional[dict]:
        tool = self._tools.get(tool_id)
        if tool is None:
            return None
        tool[field] = max(0, tool.get(field, 0) + by)
        return tool

    def list_faqs(self) -> list[dict]:
        return sorted(self._faqs, key=lambda f: f.get("order", 0))

    def add_beta_signup(self, email: str) -> None:
        self._beta.append({"email": email, "createdAt": datetime.now(timezone.utc).isoformat()})


class LocalRepository(MemoryRepository):
    """기본 게임은 코드에서 읽고, 사용자가 올린 자료와 기본 게임의 조회·저장·플레이 수만 별도 저장한다."""

    def __init__(self, path: Path):
        super().__init__()
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with closing(sqlite3.connect(path)) as db:
            db.execute("CREATE TABLE IF NOT EXISTS uploads (id TEXT PRIMARY KEY, doc TEXT, html TEXT)")
            db.execute("CREATE TABLE IF NOT EXISTS counts (id TEXT, field TEXT, n INTEGER, PRIMARY KEY (id, field))")
            for tool_id, field, n in db.execute("SELECT id,field,n FROM counts"):
                if tool_id in self._tools:
                    self._tools[tool_id][field] = n

    def list_tools(self):
        with closing(sqlite3.connect(self.path)) as db:
            return super().list_tools() + [json.loads(row[0]) for row in db.execute("SELECT doc FROM uploads")]

    def _read(self, tool_id):
        with closing(sqlite3.connect(self.path)) as db:
            return db.execute("SELECT doc,html FROM uploads WHERE id=?", (tool_id,)).fetchone()

    def get_tool(self, tool_id):
        if tool_id in self._tools:
            return super().get_tool(tool_id)
        row = self._read(tool_id)
        return json.loads(row[0]) if row else None

    def get_html(self, tool_id):
        if tool_id in self._tools:
            return super().get_html(tool_id)
        row = self._read(tool_id)
        return row[1] if row else None

    def save_tool(self, tool, html=None):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("INSERT INTO uploads VALUES (?,?,?)", (tool["id"], json.dumps(tool), html))

    def _change(self, tool_id, patch, html=None, counter=None, by=1):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            row = db.execute("SELECT doc FROM uploads WHERE id=?", (tool_id,)).fetchone()
            if not row:
                return None
            doc = json.loads(row[0])
            doc.update(patch)
            if counter:
                doc[counter] = max(0, doc.get(counter, 0) + by)
            db.execute("UPDATE uploads SET doc=?, html=coalesce(?,html) WHERE id=?",
                       (json.dumps(doc), html, tool_id))
            return doc

    def update_tool(self, tool_id, patch, html=None):
        if tool_id in self._tools:
            return super().update_tool(tool_id, patch, html)
        self._change(tool_id, patch, html)

    def increment(self, tool_id, field, by=1):
        if tool_id not in self._tools:
            return self._change(tool_id, {}, counter=field, by=by)
        start = self._tools[tool_id].get(field, 0)
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("INSERT INTO counts VALUES (?,?,?) ON CONFLICT (id,field) DO UPDATE SET n=max(0,n+?)",
                       (tool_id, field, max(0, start + by), by))
            n = db.execute("SELECT n FROM counts WHERE id=? AND field=?", (tool_id, field)).fetchone()[0]
        self._tools[tool_id][field] = n
        return self._tools[tool_id]

    def delete_tool(self, tool_id):
        if tool_id in self._tools:
            return super().delete_tool(tool_id)
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("DELETE FROM uploads WHERE id=?", (tool_id,))


# 기본 게임의 소개 글은 HTML 처럼 코드가 원본입니다. DB 에 올려 둔 예전 글이 나오지 않게 덮어씁니다.
# 조회·저장·플레이 수와 공개 상태는 DB 값을 그대로 둡니다.
_BUILTIN_TEXT = {
    t["id"]: {k: t[k] for k in ("title", "desc", "memo", "summary", "about", "players", "minutes") if k in t}
    for t in seed_data.TOOLS if t["id"] in seed_data.SAMPLE_HTML
}


class FirestoreRepository:
    def __init__(self, db) -> None:
        self.db = db

    @staticmethod
    def _doc(doc) -> dict:
        return {**doc.to_dict(), **_BUILTIN_TEXT.get(doc.id, {}), "id": doc.id}

    def _tools(self):
        return self.db.collection("tools")

    def _html_ref(self, tool_id: str):
        return self.db.collection("tool_html").document(tool_id)

    def list_tools(self) -> list[dict]:
        return [self._doc(doc) for doc in self._tools().stream()]

    def get_tool(self, tool_id: str) -> Optional[dict]:
        doc = self._tools().document(tool_id).get()
        return self._doc(doc) if doc.exists else None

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
        # 기본 게임은 코드에서 읽습니다. DB 에 올려 둔 예전 HTML 이 나오지 않게 합니다.
        if tool_id in seed_data.SAMPLE_HTML:
            return seed_data.SAMPLE_HTML[tool_id]
        doc = self._html_ref(tool_id).get()
        return doc.to_dict().get("html") if doc.exists else None

    def increment(self, tool_id: str, field: str, by: int = 1) -> Optional[dict]:
        from firebase_admin import firestore

        ref = self._tools().document(tool_id)
        doc = ref.get()
        if not doc.exists:
            return None
        if by > 0 or doc.to_dict().get(field, 0) > 0:
            ref.update({field: firestore.Increment(by)})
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
    return FirestoreRepository(db) if db is not None else LocalRepository(
        Path(__file__).resolve().parents[2] / "data" / "games.sqlite3")

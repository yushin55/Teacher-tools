"""데이터 저장소. 읽고 쓰기만 하고, 규칙(점검·키 확인)은 tool_service.py 에 둡니다.

- Firebase 키가 있으면 FirestoreRepository (실제 DB)
- 없으면 LocalRepository (개인 업로드와 조회·저장·플레이 수, 베타 신청과 도입 문의까지 SQLite)

Firestore 컬렉션
  tools         수업 도구 (문서 id = 도구 id). 목록을 가볍게 하려고 HTML 은 따로 저장
  tool_html     수업 도구 HTML { html }
  faqs          자주 묻는 질문
  beta_signups  베타 사전신청 (이메일, 학교, 과목, 약속한 무료 다운로드 횟수)
  inquiries     학교 도입 문의
  posts         AI 교육 글 (강의 영상 · 교육 자료). 예시 글은 app/sample_posts.py 에 있고 DB 에 넣지 않습니다
  board         게시판 글. comments, takers, views 는 개수
  board_replies 게시판 댓글과 제작 수락 { postId, kind: comments | takers }
"""

import copy
import json
import sqlite3
import threading
from pathlib import Path
from contextlib import closing
from datetime import datetime, timezone
from functools import lru_cache
from typing import Optional, Protocol
from uuid import uuid4

from app import seed_data
from app.board_seed import BOARD_POSTS
from app.firebase import get_db
from app.sample_posts import SAMPLE_POSTS


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# 게시판 운영진 글도 내용은 코드가 원본입니다. 조회수·댓글 수는 저장된 값을 씁니다.
_OFFICIAL_TEXT = {p["id"]: {k: p[k] for k in ("title", "body", "category", "author", "pinned")} for p in BOARD_POSTS}


class Repository(Protocol):
    def list_tools(self) -> list[dict]: ...
    def get_tool(self, tool_id: str) -> Optional[dict]: ...
    def save_tool(self, tool: dict, html: Optional[str] = None) -> None: ...
    def update_tool(self, tool_id: str, patch: dict, html: Optional[str] = None) -> None: ...
    def delete_tool(self, tool_id: str) -> None: ...
    def get_html(self, tool_id: str) -> Optional[str]: ...
    def increment(self, tool_id: str, field: str, by: int = 1) -> Optional[dict]: ...
    def list_faqs(self) -> list[dict]: ...
    def add_beta_signup(self, doc: dict) -> None: ...
    def add_inquiry(self, doc: dict) -> None: ...
    def list_contacts(self) -> dict: ...
    def list_posts(self) -> list[dict]: ...
    def get_post(self, post_id: str) -> Optional[dict]: ...
    def save_post(self, post: dict) -> None: ...
    def delete_post(self, post_id: str) -> None: ...
    def list_board(self) -> list[dict]: ...
    def get_board_post(self, post_id: str) -> Optional[dict]: ...
    def add_board_post(self, post: dict) -> None: ...
    def update_board_post(self, post_id: str, patch: dict) -> None: ...
    def delete_board_post(self, post_id: str) -> None: ...
    def count_board_view(self, post_id: str) -> Optional[int]: ...
    def list_board_replies(self, post_id: str) -> list[dict]: ...
    def add_board_reply(self, reply: dict) -> None: ...
    def delete_board_reply(self, reply: dict) -> None: ...


class MemoryRepository:
    def __init__(self) -> None:
        self._tools = {t["id"]: copy.deepcopy(t) for t in seed_data.TOOLS}
        self._html = dict(seed_data.SAMPLE_HTML)
        self._faqs = copy.deepcopy(seed_data.FAQS)
        self._beta: list[dict] = []
        self._inquiries: list[dict] = []
        self._posts: dict[str, dict] = {}
        # 운영진 글(공지·예시)은 처음부터 있습니다. 지워도 서버를 다시 켜면 돌아옵니다.
        self._board: dict[str, dict] = {"board": {p["id"]: copy.deepcopy(p) for p in BOARD_POSTS}, "board_replies": {}}
        self._board_lock = threading.RLock()  # 여러 명이 동시에 수락하거나 댓글을 써도 개수가 어긋나지 않게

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

    def add_beta_signup(self, doc: dict) -> None:
        self._beta.append({**doc, "createdAt": _now()})

    def add_inquiry(self, doc: dict) -> None:
        self._inquiries.append({**doc, "createdAt": _now()})

    def list_contacts(self) -> dict:
        return {"inquiries": self._inquiries[::-1], "beta": self._beta[::-1]}

    def list_posts(self) -> list[dict]:
        return [*SAMPLE_POSTS.values(), *self._posts.values()]

    def get_post(self, post_id: str) -> Optional[dict]:
        return SAMPLE_POSTS.get(post_id) or self._posts.get(post_id)

    def save_post(self, post: dict) -> None:
        self._posts[post["id"]] = post

    def delete_post(self, post_id: str) -> None:
        self._posts.pop(post_id, None)

    # ---- 게시판 ----

    def _keep(self, table: str, doc_id: str, doc: Optional[dict]) -> None:
        """게시판 문서 하나를 저장. doc 이 None 이면 삭제."""
        if doc is None:
            self._board[table].pop(doc_id, None)
        else:
            self._board[table][doc_id] = doc

    def list_board(self) -> list[dict]:
        return list(self._board["board"].values())

    def get_board_post(self, post_id: str) -> Optional[dict]:
        return self._board["board"].get(post_id)

    def add_board_post(self, post: dict) -> None:
        with self._board_lock:
            self._keep("board", post["id"], post)

    def update_board_post(self, post_id: str, patch: dict) -> None:
        with self._board_lock:
            post = self.get_board_post(post_id)
            if post:
                self._keep("board", post_id, {**post, **patch})

    def delete_board_post(self, post_id: str) -> None:
        with self._board_lock:
            self._keep("board", post_id, None)
            for reply in self.list_board_replies(post_id):
                self._keep("board_replies", reply["id"], None)

    def _board_count(self, post_id: str, field: str, by: int) -> Optional[int]:
        post = self.get_board_post(post_id)
        if post is None:
            return None
        self._keep("board", post_id, {**post, field: max(0, post.get(field, 0) + by)})
        return self.get_board_post(post_id)[field]

    def count_board_view(self, post_id: str) -> Optional[int]:
        with self._board_lock:
            return self._board_count(post_id, "views", 1)

    def list_board_replies(self, post_id: str) -> list[dict]:
        with self._board_lock:
            return [r for r in self._board["board_replies"].values() if r["postId"] == post_id]

    def add_board_reply(self, reply: dict) -> None:
        """이미 있는 id 거나 글이 지워졌으면 아무것도 하지 않습니다."""
        with self._board_lock:
            if reply["id"] not in self._board["board_replies"] and self.get_board_post(reply["postId"]):
                self._keep("board_replies", reply["id"], reply)
                self._board_count(reply["postId"], reply["kind"], 1)

    def delete_board_reply(self, reply: dict) -> None:
        with self._board_lock:
            if reply["id"] in self._board["board_replies"]:
                self._keep("board_replies", reply["id"], None)
                self._board_count(reply["postId"], reply["kind"], -1)


class LocalRepository(MemoryRepository):
    """기본 게임은 코드에서 읽고, 사용자가 올린 자료와 기본 게임의 조회·저장·플레이 수만 별도 저장한다."""

    def __init__(self, path: Path):
        super().__init__()
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with closing(sqlite3.connect(path)) as db:
            db.execute("CREATE TABLE IF NOT EXISTS uploads (id TEXT PRIMARY KEY, doc TEXT, html TEXT)")
            db.execute("CREATE TABLE IF NOT EXISTS counts (id TEXT, field TEXT, n INTEGER, PRIMARY KEY (id, field))")
            db.execute("CREATE TABLE IF NOT EXISTS contacts (kind TEXT, key TEXT, doc TEXT, PRIMARY KEY (kind, key))")
            db.execute("CREATE TABLE IF NOT EXISTS posts (id TEXT PRIMARY KEY, doc TEXT)")
            self._posts = {post_id: json.loads(doc) for post_id, doc in db.execute("SELECT id,doc FROM posts")}
            for table, docs in self._board.items():
                db.execute(f"CREATE TABLE IF NOT EXISTS {table} (id TEXT PRIMARY KEY, doc TEXT)")
                docs.update({doc_id: {**json.loads(doc), **_OFFICIAL_TEXT.get(doc_id, {})} for doc_id, doc in db.execute(f"SELECT id,doc FROM {table}")})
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

    def save_post(self, post):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("INSERT OR REPLACE INTO posts VALUES (?,?)", (post["id"], json.dumps(post)))
        super().save_post(post)

    def delete_post(self, post_id):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("DELETE FROM posts WHERE id=?", (post_id,))
        super().delete_post(post_id)

    def _keep(self, table, doc_id, doc):
        with closing(sqlite3.connect(self.path)) as db, db:
            if doc is None:
                db.execute(f"DELETE FROM {table} WHERE id=?", (doc_id,))
            else:
                db.execute(f"INSERT OR REPLACE INTO {table} VALUES (?,?)", (doc_id, json.dumps(doc)))
        super()._keep(table, doc_id, doc)

    def _contact(self, kind, key, doc):
        with closing(sqlite3.connect(self.path)) as db, db:
            db.execute("INSERT OR REPLACE INTO contacts VALUES (?,?,?)", (kind, key, json.dumps({**doc, "createdAt": _now()})))

    def add_beta_signup(self, doc):
        self._contact("beta", doc["email"].lower(), doc)

    def add_inquiry(self, doc):
        self._contact("inquiries", uuid4().hex, doc)

    def list_contacts(self):
        with closing(sqlite3.connect(self.path)) as db:
            rows = [(kind, json.loads(doc)) for kind, doc in db.execute("SELECT kind,doc FROM contacts")]
        rows.sort(key=lambda row: row[1]["createdAt"], reverse=True)
        return {name: [doc for kind, doc in rows if kind == name] for name in ("inquiries", "beta")}


# 기본 게임의 소개 글은 HTML 처럼 코드가 원본입니다. DB 에 올려 둔 예전 글이 나오지 않게 덮어씁니다.
# 조회·저장·플레이 수와 공개 상태는 DB 값을 그대로 둡니다.
_BUILTIN_TEXT = {
    t["id"]: {k: t[k] for k in ("title", "desc", "memo", "summary", "about", "lesson", "standardKey", "players", "minutes") if k in t}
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

    def add_beta_signup(self, doc: dict) -> None:
        from firebase_admin import firestore

        # 같은 이메일은 한 문서로 (중복 신청 방지)
        self.db.collection("beta_signups").document(doc["email"].lower()).set(
            {**doc, "createdAt": firestore.SERVER_TIMESTAMP}
        )

    def add_inquiry(self, doc: dict) -> None:
        from firebase_admin import firestore

        self.db.collection("inquiries").add({**doc, "createdAt": firestore.SERVER_TIMESTAMP})

    def list_contacts(self) -> dict:
        def rows(name):
            docs = self.db.collection(name).order_by("createdAt", direction="DESCENDING").limit(200).stream()
            return [{**d, "createdAt": d["createdAt"].isoformat() if d.get("createdAt") else ""} for d in (doc.to_dict() for doc in docs)]
        return {"inquiries": rows("inquiries"), "beta": rows("beta_signups")}

    def list_posts(self) -> list[dict]:
        return [*SAMPLE_POSTS.values(), *({**doc.to_dict(), "id": doc.id} for doc in self.db.collection("posts").stream())]

    def get_post(self, post_id: str) -> Optional[dict]:
        if post_id in SAMPLE_POSTS:
            return SAMPLE_POSTS[post_id]
        doc = self.db.collection("posts").document(post_id).get()
        return {**doc.to_dict(), "id": doc.id} if doc.exists else None

    def save_post(self, post: dict) -> None:
        self.db.collection("posts").document(post["id"]).set({k: v for k, v in post.items() if k != "id"})

    def delete_post(self, post_id: str) -> None:
        self.db.collection("posts").document(post_id).delete()

    # ---- 게시판. 댓글·수락과 개수는 batch 로 함께 바꿔 동시에 눌러도 어긋나지 않습니다 ----

    @staticmethod
    def _board_doc(doc) -> dict:
        return {**doc.to_dict(), **_OFFICIAL_TEXT.get(doc.id, {}), "id": doc.id}

    def _board_ref(self, post_id: str):
        return self.db.collection("board").document(post_id)

    def list_board(self) -> list[dict]:
        return [self._board_doc(doc) for doc in self.db.collection("board").stream()]

    def get_board_post(self, post_id: str) -> Optional[dict]:
        doc = self._board_ref(post_id).get()
        return self._board_doc(doc) if doc.exists else None

    def add_board_post(self, post: dict) -> None:
        self._board_ref(post["id"]).set({k: v for k, v in post.items() if k != "id"})

    def update_board_post(self, post_id: str, patch: dict) -> None:
        self._board_ref(post_id).update(patch)

    def _board_replies(self, post_id: str):
        from google.cloud.firestore_v1.base_query import FieldFilter

        return self.db.collection("board_replies").where(filter=FieldFilter("postId", "==", post_id)).stream()

    def delete_board_post(self, post_id: str) -> None:
        self._board_ref(post_id).delete()
        for doc in self._board_replies(post_id):
            doc.reference.delete()

    def count_board_view(self, post_id: str) -> Optional[int]:
        from firebase_admin import firestore
        from google.api_core.exceptions import NotFound

        try:
            self._board_ref(post_id).update({"views": firestore.Increment(1)})
        except NotFound:
            return None
        post = self.get_board_post(post_id)
        return post["views"] if post else None

    def list_board_replies(self, post_id: str) -> list[dict]:
        return [{**doc.to_dict(), "id": doc.id} for doc in self._board_replies(post_id)]

    def _board_reply_batch(self, reply: dict, by: int):
        from firebase_admin import firestore

        batch = self.db.batch()
        batch.update(self._board_ref(reply["postId"]), {reply["kind"]: firestore.Increment(by)})
        return batch, self.db.collection("board_replies").document(reply["id"])

    def add_board_reply(self, reply: dict) -> None:
        from google.api_core.exceptions import Conflict, NotFound

        batch, ref = self._board_reply_batch(reply, 1)
        batch.create(ref, {k: v for k, v in reply.items() if k != "id"})
        try:
            batch.commit()
        except (Conflict, NotFound):  # 이미 있는 id 거나 그사이 글이 지워짐
            pass

    def delete_board_reply(self, reply: dict) -> None:
        from google.api_core.exceptions import FailedPrecondition, NotFound

        batch, ref = self._board_reply_batch(reply, -1)
        batch.delete(ref, option=self.db.write_option(exists=True))
        try:
            batch.commit()
        except (FailedPrecondition, NotFound):  # 이미 지워짐
            pass


@lru_cache
def get_repository() -> Repository:
    db = get_db()
    return FirestoreRepository(db) if db is not None else LocalRepository(
        Path(__file__).resolve().parents[2] / "data" / "games.sqlite3")

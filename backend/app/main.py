"""쌤메이드 API 서버 진입점.

실행: (backend 폴더에서)  uvicorn app.main:app --reload --port 8000
문서: http://localhost:8000/docs
"""

import logging

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import admin, ai, arena, beta, board, faqs, inquiries, links, posts, textbook, tools, users
from app.services.repository import FirestoreRepository, Repository, get_repository

logging.basicConfig(level=logging.INFO)

settings = get_settings()

app = FastAPI(
    title="쌤메이드 API",
    description="선생님이 만든 수업 도구 공유 커뮤니티 백엔드",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tools.router)
app.include_router(arena.router)
app.include_router(faqs.router)
app.include_router(beta.router)
app.include_router(inquiries.router)
app.include_router(ai.router)
app.include_router(admin.router)
app.include_router(links.router)
app.include_router(posts.router)
app.include_router(board.router)
app.include_router(textbook.router)
app.include_router(users.router)


@app.get("/api/health", tags=["health"])
def health(repo: Repository = Depends(get_repository)):
    """서버 상태와 외부 서비스 연결 여부."""
    return {
        "ok": True,
        "env": settings.app_env,
        "storage": "firestore" if isinstance(repo, FirestoreRepository) else "sqlite",
        "vertex": settings.vertex_enabled,
        "admin": bool(settings.admin_key),
    }

"""Firebase Admin SDK 초기화.

서비스 계정 키가 설정되지 않았으면 None 을 돌려주고,
저장소(repository)는 메모리 데이터로 대신 동작합니다.
"""

import json
import logging
from pathlib import Path

import firebase_admin
from firebase_admin import credentials, firestore

from app.config import get_settings

logger = logging.getLogger(__name__)

_db = None


def get_db():
    """Firestore 클라이언트를 돌려줍니다. 설정이 없으면 None."""
    global _db
    if _db is not None:
        return _db

    settings = get_settings()
    if not settings.firebase_enabled:
        return None

    if settings.firebase_credentials_json:
        cred = credentials.Certificate(json.loads(settings.firebase_credentials_json))
    elif Path(settings.firebase_credentials_path).is_file():
        cred = credentials.Certificate(settings.firebase_credentials_path)
    else:
        logger.warning(
            "Firebase 키 파일이 없습니다: %s → 메모리 데이터로 실행합니다.",
            settings.firebase_credentials_path,
        )
        return None

    if not firebase_admin._apps:
        options = {"projectId": settings.firebase_project_id} if settings.firebase_project_id else None
        firebase_admin.initialize_app(cred, options)

    _db = firestore.client()
    logger.info("Firestore 연결 완료")
    return _db

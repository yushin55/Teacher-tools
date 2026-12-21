"""테스트는 .env 에 실제 키가 있어도 Firestore·Vertex AI 를 건드리지 않습니다."""

import pytest
from fastapi.testclient import TestClient

from app import vertex
from app.config import get_settings
from app.main import app
from app.services.repository import MemoryRepository, get_repository

ADMIN_KEY = "test-admin-key"


@pytest.fixture(autouse=True)
def _isolate(monkeypatch):
    repo = MemoryRepository()  # 테스트마다 새 예시 데이터
    app.dependency_overrides[get_repository] = lambda: repo

    def _no_vertex():
        raise vertex.VertexNotConfigured("테스트에서는 Vertex AI 를 호출하지 않습니다.")

    monkeypatch.setattr(vertex, "_client", _no_vertex)
    monkeypatch.setattr(get_settings(), "admin_key", ADMIN_KEY)
    yield
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    return TestClient(app)

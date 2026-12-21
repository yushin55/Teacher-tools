"""테스트는 .env 에 실제 키가 있어도 Firestore·Vertex AI 를 건드리지 않습니다."""

import pytest

from app import vertex
from app.main import app
from app.services.repository import MemoryRepository, get_repository

_memory_repo = MemoryRepository()


@pytest.fixture(autouse=True)
def _isolate(monkeypatch):
    app.dependency_overrides[get_repository] = lambda: _memory_repo

    def _no_vertex():
        raise vertex.VertexNotConfigured("테스트에서는 Vertex AI 를 호출하지 않습니다.")

    monkeypatch.setattr(vertex, "_client", _no_vertex)
    yield
    app.dependency_overrides.clear()

"""Gemini 호출.

GEMINI_API_KEY 가 있으면 Gemini API(Google AI Studio 키)로,
없고 VERTEX_API_KEY 가 있으면 Vertex AI API 키 방식(express mode)으로,
둘 다 없으면 GOOGLE_CLOUD_PROJECT + 서비스 계정(ADC) 방식으로 연결합니다.
"""

import os
from functools import lru_cache
from typing import TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel

from app.config import get_settings

T = TypeVar("T", bound=BaseModel)

# 구글 서버가 붐벼 잠시 거절하면(503 등) 1초, 2초, 4초… 쉬었다가 다시 보냅니다. 사용량 초과(429)는 다시 보내도 소용없어 뺍니다.
RETRY = types.HttpOptions(retry_options=types.HttpRetryOptions(
    attempts=5, initial_delay=1, max_delay=8, http_status_codes=[500, 502, 503, 504]))


class VertexNotConfigured(RuntimeError):
    """Vertex AI 키가 설정되지 않았을 때."""


@lru_cache
def _client() -> genai.Client:
    settings = get_settings()
    if settings.gemini_api_key:
        return genai.Client(api_key=settings.gemini_api_key, http_options=RETRY)
    if settings.vertex_api_key:
        return genai.Client(vertexai=True, api_key=settings.vertex_api_key, http_options=RETRY)
    if settings.google_cloud_project:
        # .env 값은 os.environ 에 자동으로 들어가지 않으므로 google-auth 가 읽을 수 있게 넣어 줍니다.
        if settings.google_application_credentials and os.path.isfile(settings.google_application_credentials):
            os.environ.setdefault("GOOGLE_APPLICATION_CREDENTIALS", settings.google_application_credentials)
        return genai.Client(
            vertexai=True,
            project=settings.google_cloud_project,
            location=settings.google_cloud_location,
            http_options=RETRY,
        )
    raise VertexNotConfigured("GEMINI_API_KEY, VERTEX_API_KEY, GOOGLE_CLOUD_PROJECT 중 하나를 설정하세요.")


def generate_text(prompt: str, system: str, temperature: float = 0.7) -> str:
    """일반 텍스트 응답."""
    settings = get_settings()
    client = _client()  # 응답을 받을 때까지 잡아 두지 않으면 동시에 처음 부를 때 연결이 닫힐 수 있습니다
    response = client.models.generate_content(
        model=settings.vertex_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system,
            temperature=temperature,
        ),
    )
    return (response.text or "").strip()


def generate_json(prompt: str, system: str, schema: type[T]) -> T:
    """pydantic 모델 형태의 JSON 응답."""
    settings = get_settings()
    client = _client()  # 응답을 받을 때까지 잡아 두지 않으면 동시에 처음 부를 때 연결이 닫힐 수 있습니다
    response = client.models.generate_content(
        model=settings.vertex_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system,
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=schema,
        ),
    )
    if isinstance(response.parsed, schema):
        return response.parsed
    return schema.model_validate_json(response.text or "{}")

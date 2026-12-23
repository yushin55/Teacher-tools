"""환경 변수 설정.

backend/.env 파일(또는 시스템 환경 변수)에서 값을 읽습니다.
.env.example 을 복사해 .env 를 만든 뒤 값을 채워 주세요.
"""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ---- 서버 ----
    app_env: str = "development"
    # 쉼표로 구분한 허용 출처 목록
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # 운영자 페이지(/admin)와 /api/admin 에 쓰는 비밀 키. 비우면 운영자 기능 꺼짐
    admin_key: str = ""

    # ---- Firebase (Firestore) ----
    firebase_project_id: str = ""
    # 서비스 계정 키 JSON 파일 경로 (로컬 개발용)
    firebase_credentials_path: str = ""
    # 서비스 계정 키 JSON 내용을 한 줄 문자열로 (배포 환경용, 경로보다 우선)
    firebase_credentials_json: str = ""

    # ---- Gemini ----
    # 방법 0: Gemini API 키 (Google AI Studio 발급, AIza 로 시작). 있으면 가장 먼저 사용
    gemini_api_key: str = ""
    # 방법 1: Vertex AI API 키 (express mode)
    vertex_api_key: str = ""
    # 방법 2: GCP 프로젝트 + 서비스 계정 (GOOGLE_APPLICATION_CREDENTIALS)
    google_cloud_project: str = ""
    google_cloud_location: str = "global"
    # 방법 2에서 쓸 서비스 계정 키 경로 (비우면 gcloud 로그인 정보 사용)
    google_application_credentials: str = ""
    vertex_model: str = "gemini-3.5-flash"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def firebase_enabled(self) -> bool:
        return bool(self.firebase_credentials_json or self.firebase_credentials_path)

    @property
    def vertex_enabled(self) -> bool:
        return bool(self.gemini_api_key or self.vertex_api_key or self.google_cloud_project)


@lru_cache
def get_settings() -> Settings:
    return Settings()

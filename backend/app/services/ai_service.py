"""Vertex AI 를 쓰는 기능 모음.

- remix_prompt: 원래 프롬프트를 우리 반(학교급·교과·요청)에 맞게 고쳐 줍니다.
- review_tool : 공개 전 점검 (개인정보·외부 전송·출처 표기) 초안을 만듭니다.
프롬프트 문구를 고칠 때는 이 파일만 수정하면 됩니다.
"""

from typing import Optional

from app import vertex
from app.schemas import AiReview

REMIX_SYSTEM = (
    "너는 한국 초·중·고 교사를 돕는 수업 도구 설계 도우미야. "
    "다른 선생님이 바이브코딩(AI로 웹앱 만들기)에 쓴 프롬프트를 받아, "
    "요청한 학교급·교과·조건에 맞게 고친 새 프롬프트만 출력해. "
    "원래 프롬프트처럼 첫 줄에 무엇을 만들지 쓰고, 이어서 '- '로 시작하는 요구사항 목록을 써. "
    "학생 개인정보(이름, 연락처 등)를 입력받거나 외부로 보내는 기능은 넣지 마. "
    "설명이나 인사말 없이 프롬프트 본문만 출력해."
)

REVIEW_SYSTEM = (
    "너는 교사 커뮤니티의 '공개 전 점검' 담당자야. "
    "올라온 수업 도구의 제목, 설명, 제작 프롬프트, HTML 코드(있으면)를 보고 다음 세 항목을 점검해. "
    "1) 개인정보: 학생을 알아볼 수 있는 정보를 입력받는지 "
    "2) 외부 전송: 입력한 내용을 외부 서버나 서비스로 보내는지 "
    "3) 출처 표기: 다른 자료나 저작물을 쓴다면 출처를 밝혔는지 "
    "(작성자가 출처 확인란에 이미 체크했으므로, 출처 없이 남의 저작물을 그대로 옮긴 흔적이 뚜렷할 때만 false). "
    "판단 근거는 한국어로 한두 문장씩 쓰고, summary 에 공개 가능 여부를 한 문장으로 정리해. "
    "확실하지 않으면 passed 를 false 로 두고 확인이 필요한 점을 적어."
)


def remix_prompt(
    original: str,
    level: Optional[str],
    subject: Optional[str],
    request: str,
) -> str:
    conditions = []
    if level:
        conditions.append(f"학교급: {level}")
    if subject:
        conditions.append(f"교과: {subject}")
    if request.strip():
        conditions.append(f"추가 요청: {request.strip()}")
    condition_text = "\n".join(conditions) or "조건 없음 (더 다듬기만 해 줘)"

    prompt = f"[원래 프롬프트]\n{original}\n\n[바꿀 조건]\n{condition_text}"
    return vertex.generate_text(prompt, system=REMIX_SYSTEM)


def review_tool(title: str, desc: str, prompt: str, html: str = "") -> AiReview:
    content = f"[제목]\n{title}\n\n[설명]\n{desc}\n\n[제작 프롬프트]\n{prompt}"
    if html:
        content += f"\n\n[HTML 코드 (앞부분)]\n{html}"
    return vertex.generate_json(content, system=REVIEW_SYSTEM, schema=AiReview)

"""링크 미리보기 API. 자료를 링크로 올릴 때 대표 이미지·제목·설명을 미리 가져옵니다."""

from fastapi import APIRouter, HTTPException, Query
from fastapi.concurrency import run_in_threadpool

from app.schemas import LinkPreview
from app.services import link_preview

router = APIRouter(prefix="/api/link-preview", tags=["links"])


@router.get("", response_model=LinkPreview)
async def preview(url: str = Query(..., max_length=500, description="미리 볼 http(s) 주소")):
    try:
        return await run_in_threadpool(link_preview.fetch_preview, url)
    except link_preview.PreviewError as err:
        raise HTTPException(err.status, err.message) from err

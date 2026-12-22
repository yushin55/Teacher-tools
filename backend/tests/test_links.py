"""링크 미리보기 · 대표 이미지 테스트. 네트워크는 쓰지 않습니다."""

import pytest

from app.services import link_preview
from tests.test_upload import make_body

PAGE = """<!doctype html><html><head>
<meta charset="utf-8">
<title>whose side? — 역할 추리형 토론 수업</title>
<meta name="description" content="역할 추리형 토론 수업 게임">
<meta property="og:image" content="/og.png">
<link rel="icon" href="/favicon.svg">
</head><body><meta property="og:title" content="본문에 있는 건 무시"></body></html>"""


def test_parse_preview_falls_back_and_resolves_relative_urls():
    info = link_preview.parse_preview(PAGE, "https://debate.example.com/play")
    assert info["title"] == "whose side? — 역할 추리형 토론 수업"
    assert info["description"] == "역할 추리형 토론 수업 게임"
    assert info["image"] == "https://debate.example.com/og.png"
    assert info["favicon"] == "https://debate.example.com/favicon.svg"
    assert info["siteName"] == "debate.example.com"


def test_parse_preview_prefers_open_graph():
    html = (
        '<head><title>T</title><meta property="og:title" content="OG 제목">'
        '<meta property="og:description" content="OG 설명">'
        '<meta name="twitter:image" content="https://cdn.example.com/a.jpg"></head>'
    )
    info = link_preview.parse_preview(html, "https://example.com/")
    assert (info["title"], info["description"], info["image"]) == ("OG 제목", "OG 설명", "https://cdn.example.com/a.jpg")


def test_parse_preview_drops_non_http_image():
    html = '<head><meta property="og:image" content="javascript:alert(1)"></head>'
    assert link_preview.parse_preview(html, "https://example.com/")["image"] == ""


@pytest.mark.parametrize(
    "url",
    ["http://127.0.0.1/", "http://localhost:8000/admin", "http://10.0.0.5/", "http://169.254.169.254/latest", "ftp://x.com"],
)
def test_internal_or_non_http_urls_are_blocked(url):
    with pytest.raises(link_preview.PreviewError) as err:
        link_preview.check_public_url(url)
    assert err.value.status == 400


def test_non_html_is_rejected(monkeypatch):
    monkeypatch.setattr(link_preview, "check_public_url", lambda url: None)
    fetcher = lambda url: (url, "application/pdf", b"%PDF")  # noqa: E731
    with pytest.raises(link_preview.PreviewError) as err:
        link_preview.fetch_preview("https://example.com/a.pdf", fetcher=fetcher)
    assert err.value.status == 422


def test_preview_endpoint(client, monkeypatch):
    monkeypatch.setattr(link_preview, "check_public_url", lambda url: None)
    monkeypatch.setattr(
        link_preview, "_download", lambda url: (url, "text/html; charset=utf-8", PAGE.encode("utf-8"))
    )
    res = client.get("/api/link-preview", params={"url": "https://debate.example.com/"})
    assert res.status_code == 200
    assert res.json()["image"] == "https://debate.example.com/og.png"


def test_preview_endpoint_blocks_localhost(client):
    res = client.get("/api/link-preview", params={"url": "http://127.0.0.1:8000/api/health"})
    assert res.status_code == 400


def test_link_tool_keeps_cover_image(client):
    body = make_body(html="", url="https://debate.example.com/", image="https://debate.example.com/og.png")
    tool = client.post("/api/tools", json=body).json()["tool"]
    assert tool["image"] == "https://debate.example.com/og.png"
    assert client.get(f"/api/tools/{tool['id']}").json()["image"] == "https://debate.example.com/og.png"


def test_cover_image_must_be_http(client):
    res = client.post("/api/tools/check", json=make_body(image="javascript:alert(1)"))
    assert res.status_code == 422


def test_debate_tool_is_listed_with_link_and_cover(client):
    tool = client.get("/api/tools/whose-side").json()
    assert tool["url"] == "https://yunan-henna.vercel.app/"
    assert tool["image"] == "/covers/whose-side.png"
    assert tool["hasHtml"] is False

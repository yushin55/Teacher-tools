"""링크 미리보기: 주소를 넣으면 그 페이지의 대표 이미지·제목·설명을 읽어 옵니다.

자료를 '링크로 올리기'로 등록할 때, 폼에 대표 이미지와 설명을 자동으로 채우는 데 씁니다.
페이지의 Open Graph(og:*) / twitter:* / <title> / <meta name="description"> 순서로 찾습니다.

보안 (서버가 대신 요청을 보내므로):
- http(s) 만 허용하고, 사설·루프백·링크 로컬 등 내부 주소로 가는 요청은 막습니다.
  (리디렉션으로 옮겨 가는 주소도 매번 다시 확인합니다)
- 응답은 HTML 만, 앞부분 MAX_BYTES 까지만 읽고, TIMEOUT 초가 지나면 포기합니다.
"""

import ipaddress
import socket
import urllib.error
import urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin, urlparse

TIMEOUT = 5
MAX_BYTES = 512_000
MAX_REDIRECTS = 4
USER_AGENT = "Mozilla/5.0 (compatible; SsammadeLinkPreview/1.0)"


class PreviewError(Exception):
    def __init__(self, status: int, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.message = message


# ---------------- 주소 확인 ----------------


def _is_public_ip(ip: str) -> bool:
    addr = ipaddress.ip_address(ip)
    return not (
        addr.is_private
        or addr.is_loopback
        or addr.is_link_local
        or addr.is_multicast
        or addr.is_reserved
        or addr.is_unspecified
    )


def check_public_url(url: str) -> None:
    """http(s) 이고, 호스트가 공개 인터넷 주소로만 풀리는지 확인합니다."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise PreviewError(400, "링크는 http:// 또는 https:// 로 시작해야 합니다.")
    try:
        infos = socket.getaddrinfo(parsed.hostname, parsed.port or None, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, UnicodeError) as err:
        raise PreviewError(400, "주소를 찾을 수 없습니다. 링크를 다시 확인해 주세요.") from err
    if not infos or not all(_is_public_ip(info[4][0]) for info in infos):
        raise PreviewError(400, "공개된 인터넷 주소만 미리 볼 수 있습니다.")


class _SafeRedirect(urllib.request.HTTPRedirectHandler):
    max_redirections = MAX_REDIRECTS

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        check_public_url(newurl)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


_opener = urllib.request.build_opener(_SafeRedirect)


# ---------------- HTML 읽기 ----------------


class _MetaParser(HTMLParser):
    """<head> 안의 meta / title / link[rel=icon] 만 모읍니다."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.meta: dict[str, str] = {}
        self.title = ""
        self.icon = ""
        self._in_title = False
        self.done = False

    def handle_starttag(self, tag, attrs):
        if self.done:  # <head> 가 끝난 뒤의 태그는 무시
            return
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "meta":
            key = (a.get("property") or a.get("name") or "").strip().lower()
            if key and "content" in a and key not in self.meta:
                self.meta[key] = a["content"].strip()
        elif tag == "title":
            self._in_title = True
        elif tag == "link" and not self.icon:
            rel = a.get("rel", "").lower().split()
            if "icon" in rel and a.get("href"):
                self.icon = a["href"].strip()
        elif tag == "body":
            self.done = True

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "head":
            self.done = True

    def handle_data(self, data):
        if self._in_title and not self.title:
            self.title = data.strip()


def parse_preview(html: str, base_url: str) -> dict:
    """HTML 에서 미리보기 정보를 꺼냅니다. (네트워크 없이 테스트할 수 있도록 분리)"""
    parser = _MetaParser()
    try:
        parser.feed(html)
    except Exception:  # 깨진 HTML 이어도 읽은 데까지는 씁니다.
        pass
    m = parser.meta

    def first(*keys: str) -> str:
        return next((m[k] for k in keys if m.get(k)), "")

    def absolute(link: str) -> str:
        if not link:
            return ""
        full = urljoin(base_url, link)
        return full if full.startswith(("http://", "https://")) else ""

    host = urlparse(base_url).hostname or ""
    return {
        "url": base_url,
        "title": first("og:title", "twitter:title") or parser.title,
        "description": first("og:description", "twitter:description", "description"),
        "image": absolute(first("og:image", "og:image:url", "og:image:secure_url", "twitter:image", "twitter:image:src")),
        "siteName": first("og:site_name") or host,
        "favicon": absolute(parser.icon or "/favicon.ico"),
    }


def _decode(raw: bytes, content_type: str) -> str:
    charset = "utf-8"
    for part in content_type.split(";"):
        part = part.strip().lower()
        if part.startswith("charset="):
            charset = part.split("=", 1)[1].strip("\"' ") or charset
    try:
        return raw.decode(charset, errors="replace")
    except LookupError:
        return raw.decode("utf-8", errors="replace")


def fetch_preview(url: str, fetcher=None) -> dict:
    """링크의 대표 이미지·제목·설명. fetcher 는 테스트에서 네트워크 대신 쓰는 함수입니다."""
    url = url.strip()
    check_public_url(url)
    if fetcher is not None:
        final_url, content_type, raw = fetcher(url)
    else:
        final_url, content_type, raw = _download(url)
    if "html" not in content_type.lower():
        raise PreviewError(422, "웹 페이지 주소가 아닙니다. 수업 도구가 열리는 주소를 넣어 주세요.")
    return parse_preview(_decode(raw, content_type), final_url)


def _download(url: str) -> tuple[str, str, bytes]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/html,*/*;q=0.5"})
    try:
        with _opener.open(req, timeout=TIMEOUT) as res:
            return res.geturl(), res.headers.get("Content-Type", ""), res.read(MAX_BYTES)
    except PreviewError:
        raise
    except urllib.error.HTTPError as err:
        raise PreviewError(422, f"페이지를 열 수 없습니다. (응답 코드 {err.code})") from err
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        raise PreviewError(422, "페이지를 열 수 없습니다. 링크가 공개돼 있는지 확인해 주세요.") from err


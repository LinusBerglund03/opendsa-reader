#!/usr/bin/env python3
"""
OpenDSA Reader - a reverse proxy that serves the TDDD86 OpenDSA book with a
reading-mode theme, and keeps you logged in.

Path-for-path mirror of the upstream site (http://<host>:8086/opendsa/... ->
https://www.ida.liu.se/opendsa/...), so images, code tabs, JSAV
visualisations and exercises keep working. Only top-level book pages
(".../Books/<book>/html/*.html") get the theme.

Login: OpenDSA's LiU SSO can only land on www.ida.liu.se, so the session is
captured there once (bookmarklet or paste) and stored on the server in
DATA_DIR/session.json. The proxy then
  * pre-fills the OpenDSA session (localStorage) in every page it serves,
  * puts the stored key into score-server requests and adds the stored
    cookies (if any) to upstream requests,
  * swallows OpenDSA's /logout/ call so the stored session is not killed,
  * checks the session with the score server every CHECK_MINUTES.

Stdlib only. Env vars:
    PORT             listen port (default 8086)
    BIND             listen address (default 127.0.0.1; 0.0.0.0 in Docker)
    UPSTREAM         upstream origin (default https://www.ida.liu.se)
    BOOK_PATH        start page (default /opendsa/Books/TDDD86F26/html/index.html)
    DATA_DIR         where session.json is kept (default ./data)
    READER_USER      optional HTTP basic-auth user   (both must be set
    READER_PASSWORD  optional HTTP basic-auth password to enable auth)
    CHECK_MINUTES    session check interval (default 30)
"""

import base64
import gzip
import hmac
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import urllib.error
import urllib.request
import zlib
from pathlib import Path
from urllib.parse import urlsplit

PORT = int(os.environ.get("PORT", "8086"))
BIND = os.environ.get("BIND", "127.0.0.1")
UPSTREAM = os.environ.get("UPSTREAM", "https://www.ida.liu.se").rstrip("/")
BOOK_PATH = os.environ.get("BOOK_PATH", "/opendsa/Books/TDDD86F26/html/index.html")
BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DATA_DIR = Path(os.environ.get("DATA_DIR", BASE_DIR / "data"))
SESSION_FILE = DATA_DIR / "session.json"
AUTH_USER = os.environ.get("READER_USER", "")
AUTH_PASS = os.environ.get("READER_PASSWORD", "")
CHECK_MINUTES = float(os.environ.get("CHECK_MINUTES", "30"))
SCORE_PREFIX = "/opendsa/server/"
CHECK_LOGIN = "/opendsa/server/score/check_login/"

UPSTREAM_HOST = urlsplit(UPSTREAM).netloc
THEMED_PAGE = re.compile(r"/Books/[^/]+/html/[^/]+\.html$")
ABS_UPSTREAM = re.compile(
    r"https?://(?:www\.)?" + re.escape(UPSTREAM_HOST.removeprefix("www.")), re.I)
HOP_BY_HOP = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
    "te", "trailers", "transfer-encoding", "upgrade", "content-length",
    "content-encoding",
}


# --------------------------------------------------------------------------
# Session store
# --------------------------------------------------------------------------
class SessionStore:
    """Thread-safe store for the captured OpenDSA session, persisted as JSON."""

    def __init__(self, file: Path):
        self.file = file
        self.lock = threading.Lock()
        self.data = {}
        try:
            self.data = json.loads(file.read_text("utf-8"))
        except (OSError, ValueError):
            pass

    def get(self) -> dict:
        with self.lock:
            return dict(self.data)

    def save(self, **fields):
        """Update fields and write the file (mode 600: it holds a login token)."""
        with self.lock:
            self.data.update(fields)
            self.file.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.file.with_suffix(".tmp")
            tmp.write_text(json.dumps(self.data, indent=2), "utf-8")
            os.chmod(tmp, 0o600)
            tmp.replace(self.file)

    def clear(self):
        with self.lock:
            self.data = {}
            try:
                self.file.unlink()
            except OSError:
                pass

    def public(self) -> dict:
        """Status without secrets, for the status page."""
        d = self.get()
        return {
            "username": d.get("username"),
            "has_key": bool(d.get("key")),
            "has_cookie": bool(d.get("cookie")),
            "imported_at": d.get("imported_at"),
            "valid": d.get("valid"),
            "checked_at": d.get("checked_at"),
            "check_detail": d.get("check_detail"),
        }


STORE = SessionStore(SESSION_FILE)

# KA exercises prepend their server base to an already-relative URL, giving
# /opendsa/server/score/opendsa/server/score/... -> collapse the repetition.
DOUBLED_PREFIX = re.compile(r"^(/opendsa/server/\w+)(?:/opendsa/server/\w+)+(?=/)")
# Names of cookies the upstream itself has set; only these are forwarded, so
# cookies of other apps on the same host (e.g. Immich) never leave the server.
UPSTREAM_COOKIES = set()

# Last score-server calls, for the diagnostics list on the login page.
CALL_LOG = []
CALL_LOG_LOCK = threading.Lock()


def log_call(entry: dict):
    """Remember a score-server call (keeps the last 40)."""
    with CALL_LOG_LOCK:
        CALL_LOG.append(entry)
        del CALL_LOG[:-40]


class NoRedirect(urllib.request.HTTPRedirectHandler):
    """Return 3xx responses to the browser instead of following them."""

    def redirect_request(self, *args, **kwargs):
        return None


OPENER = urllib.request.build_opener(NoRedirect)


def check_session() -> bool:
    """Ask the score server whether the stored key is still valid; store the result."""
    d = STORE.get()
    if not d.get("key"):
        return False
    headers = {"Content-Type": "application/json; charset=utf-8",
               "Origin": UPSTREAM, "Referer": UPSTREAM + BOOK_PATH}
    if d.get("cookie"):
        headers["Cookie"] = d["cookie"]
    req = urllib.request.Request(UPSTREAM + CHECK_LOGIN, method="POST", headers=headers,
                                 data=json.dumps({"key": d["key"]}).encode())
    try:
        with OPENER.open(req, timeout=20) as r:
            valid, detail = 200 <= r.status < 300, f"HTTP {r.status}"
    except urllib.error.HTTPError as e:
        valid, detail = False, f"HTTP {e.code}: {e.read()[:200].decode('utf-8', 'replace')}"
    except Exception as e:  # network problem: keep the last verdict
        STORE.save(checked_at=int(time.time()), check_detail=f"network error: {e}")
        return bool(d.get("valid"))
    STORE.save(valid=valid, checked_at=int(time.time()), check_detail=detail)
    return valid


def checker_loop():
    """Background thread: re-check the session periodically."""
    while True:
        time.sleep(max(60, CHECK_MINUTES * 60))
        try:
            check_session()
        except Exception as e:
            sys.stderr.write(f"[reader] session check failed: {e}\n")


def decode_body(raw: bytes, encoding: str) -> bytes:
    """Undo gzip/deflate content-encoding if the upstream used it anyway."""
    encoding = (encoding or "").lower()
    if encoding == "gzip":
        return gzip.decompress(raw)
    if encoding == "deflate":
        return zlib.decompress(raw)
    return raw


def inject_tags() -> str:
    """Head snippet for themed pages: stored session + theme assets."""
    d = STORE.get()
    sess = {"u": d.get("username"), "k": d.get("key"), "valid": d.get("valid")} if d.get("key") else None
    # Escape "<" so the JSON cannot close the script tag.
    js = json.dumps(sess).replace("<", "\\u003c")
    return ('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">'
            '<meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
            '<meta name="apple-mobile-web-app-title" content="OpenDSA">'
            '<meta name="theme-color" content="#1c1c1e">'
            '<link rel="apple-touch-icon" href="/__reader/icon-180.png">'
            '<link rel="icon" type="image/png" href="/__reader/icon-192.png">'
            '<link rel="manifest" href="/__reader/manifest.json">'
            f"<script>window.__RD_SESSION={js};</script>"
            '<link rel="stylesheet" href="/__reader/reader.css">'
            '<script src="/__reader/reader.js"></script>')


# --------------------------------------------------------------------------
# HTTP handler
# --------------------------------------------------------------------------
class Handler(http.server.BaseHTTPRequestHandler):
    """Serves reader assets/API and forwards everything else to UPSTREAM."""

    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        sys.stderr.write("[reader] " + (fmt % args) + "\n")

    def do_GET(self):
        self.handle_any()

    do_POST = do_PUT = do_DELETE = do_PATCH = do_HEAD = do_OPTIONS = do_GET

    # ---- helpers ----------------------------------------------------------
    def authorized(self) -> bool:
        """Optional HTTP basic auth (the proxy holds a login token)."""
        if not (AUTH_USER and AUTH_PASS):
            return True
        want = "Basic " + base64.b64encode(f"{AUTH_USER}:{AUTH_PASS}".encode()).decode()
        if hmac.compare_digest(self.headers.get("Authorization", ""), want):
            return True
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Basic realm="OpenDSA Reader"')
        self.send_header("Content-Length", "0")
        self.end_headers()
        return False

    def send_bytes(self, status: int, data: bytes, ctype: str, extra=None):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def send_json(self, obj, status=200):
        self.send_bytes(status, json.dumps(obj).encode(), "application/json; charset=utf-8")

    def read_body(self) -> bytes:
        length = int(self.headers.get("Content-Length") or 0)
        return self.rfile.read(length) if length else b""

    # ---- routing ----------------------------------------------------------
    def handle_any(self):
        if not self.authorized():
            return
        path = self.path
        route = urlsplit(path).path
        if route in ("/", ""):
            return self.send_bytes(302, b"", "text/plain", {"Location": BOOK_PATH})
        if route == "/__reader/api/session":
            return self.session_api()
        if route == "/__reader/api/log":
            with CALL_LOG_LOCK:
                return self.send_json(list(reversed(CALL_LOG)))
        if route.startswith("/__reader/tts/"):
            return self.serve_tts(route[len("/__reader/tts/"):])
        if route.startswith("/__reader/"):
            return self.serve_static(route[len("/__reader/"):])
        self.proxy(path)

    def session_api(self):
        """GET status, POST {username,key,cookie?} to store, DELETE to clear."""
        if self.command == "GET":
            if "check=1" in (urlsplit(self.path).query or ""):
                check_session()
            return self.send_json(STORE.public())
        if self.command == "DELETE":
            STORE.clear()
            return self.send_json(STORE.public())
        if self.command == "POST":
            # Simple CSRF guard: only same-origin JS (fetch) can set this header.
            if self.headers.get("X-Reader") != "1":
                return self.send_json({"error": "missing X-Reader header"}, 403)
            try:
                d = json.loads(self.read_body() or b"{}")
            except ValueError:
                return self.send_json({"error": "bad json"}, 400)
            key = str(d.get("key") or "").strip()
            if d.get("keep_key"):
                # Cookie-only update: keep the stored username and key.
                cookie = str(d.get("cookie") or "").strip()
                if not STORE.get().get("key"):
                    return self.send_json({"error": "no stored session"}, 400)
                STORE.save(cookie=cookie)
                check_session()
                return self.send_json(STORE.public())
            if not key:
                return self.send_json({"error": "key missing"}, 400)
            fields = {"username": str(d.get("username") or "").strip() or "?",
                      "key": key, "imported_at": int(time.time())}
            cookie = str(d.get("cookie") or "").strip()
            if cookie:
                fields["cookie"] = cookie
            elif d.get("clear_cookie"):
                fields["cookie"] = ""
            STORE.save(**fields)
            check_session()
            return self.send_json(STORE.public())
        self.send_json({"error": "method"}, 405)

    def serve_static(self, name: str):
        """Serve reader.css / reader.js / login.html from the static folder."""
        file = (STATIC_DIR / name).resolve()
        if STATIC_DIR not in file.parents or not file.is_file():
            return self.send_bytes(404, b"not found", "text/plain")
        ctype = {".css": "text/css", ".js": "application/javascript",
                 ".html": "text/html", ".png": "image/png",
                 ".json": "application/manifest+json", ".md": "text/markdown"}.get(file.suffix, "application/octet-stream")
        if ctype.startswith("text/") or ctype.endswith(("javascript", "json")):
            ctype += "; charset=utf-8"
        self.send_bytes(200, file.read_bytes(), ctype)

    def serve_tts(self, name: str):
        """Read-aloud audio made by tools/tts.py, kept in DATA_DIR/tts.

        Files are named by a hash of their sentence, so they never change and
        may be cached for good. Safari plays audio only with Range support."""
        base = (DATA_DIR / "tts").resolve()
        file = (base / name).resolve()
        if base not in file.parents or not file.is_file() or file.suffix not in (".mp3", ".json"):
            return self.send_bytes(404, b"not found", "text/plain")
        if file.suffix == ".json":
            return self.send_bytes(200, file.read_bytes(), "application/json; charset=utf-8")
        data = file.read_bytes()
        extra = {"Accept-Ranges": "bytes", "Cache-Control": "public, max-age=31536000, immutable"}
        m = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", "").strip())
        if m and (m.group(1) or m.group(2)):
            size = len(data)
            if m.group(1):
                start = int(m.group(1))
                end = min(int(m.group(2)), size - 1) if m.group(2) else size - 1
            else:   # last N bytes
                start, end = max(0, size - int(m.group(2))), size - 1
            if start >= size or start > end:
                return self.send_bytes(416, b"", "text/plain", {"Content-Range": f"bytes */{size}"})
            extra["Content-Range"] = f"bytes {start}-{end}/{size}"
            return self.send_cached(206, data[start:end + 1], "audio/mpeg", extra)
        self.send_cached(200, data, "audio/mpeg", extra)

    def send_cached(self, status: int, data: bytes, ctype: str, extra: dict):
        """Like send_bytes, but with the caller's Cache-Control."""
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        for k, v in extra.items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    # ---- proxy ------------------------------------------------------------
    def proxy(self, path: str):
        """Forward to upstream with the stored session; theme book pages."""
        body = self.read_body() or None
        path = DOUBLED_PREFIX.sub(r"\1", path)
        # Some slideshows ask for code at /SourceCode/... (404 upstream); it lives under /opendsa/.
        if path.startswith("/SourceCode/"):
            path = "/opendsa" + path
        route = urlsplit(path).path
        sess = STORE.get()

        if route.startswith(SCORE_PREFIX):
            if route.rstrip("/").endswith("/logout"):
                # Keep the stored session alive.
                return self.send_json({"success": True})
            if body and sess.get("key"):
                body = self.with_stored_key(body, sess["key"])
            if body and route.rstrip("/").endswith("/login_redirect"):
                # SSO can only return to the original site.
                body = re.sub(rb'https?://[^/"]+', UPSTREAM.encode(), body, count=0) \
                    if b"current_url" in body else body

        headers = {}
        for k, v in self.headers.items():
            lk = k.lower()
            if lk in HOP_BY_HOP or lk in ("host", "accept-encoding", "authorization"):
                continue
            if lk in ("origin", "referer"):
                v = re.sub(r"^https?://[^/]+", UPSTREAM, v)
            headers[k] = v
        headers["Accept-Encoding"] = "identity"
        # Forward only cookies that came from the upstream (plus the stored one).
        browser = [c.strip() for c in headers.pop("Cookie", "").split(";") if "=" in c]
        own = "; ".join(c for c in browser if c.split("=", 1)[0] in UPSTREAM_COOKIES)
        merged = "; ".join(c for c in (sess.get("cookie", ""), own) if c)
        if merged:
            headers["Cookie"] = merged

        req = urllib.request.Request(UPSTREAM + path, data=body, headers=headers,
                                     method=self.command)
        try:
            resp = OPENER.open(req, timeout=30)
        except urllib.error.HTTPError as e:
            resp = e
        except Exception as e:
            return self.send_bytes(502, f"Upstream error: {e}".encode(), "text/plain")

        status = getattr(resp, "status", None) or resp.code
        raw = decode_body(resp.read(), resp.headers.get("Content-Encoding"))
        ctype = resp.headers.get("Content-Type", "")

        if route.startswith(SCORE_PREFIX):
            sent = headers.get("Cookie", "")
            log_call({
                "t": int(time.time()), "method": self.command, "path": path[:160],
                "status": status,
                "cookies_sent": [c.split("=")[0].strip() for c in sent.split(";") if "=" in c],
                "set_cookie": [c.split("=")[0] for c in resp.headers.get_all("Set-Cookie") or []],
                "response": raw[:300].decode("utf-8", "replace"),
            })

        if "text/html" in ctype or "javascript" in ctype or "text/css" in ctype:
            text = raw.decode("utf-8", errors="replace")
            text = ABS_UPSTREAM.sub("", text)
            if "text/html" in ctype and THEMED_PAGE.search(route):
                # Our viewport/icon tags replace the page's own.
                text = re.sub(r'<meta[^>]+name=["\']viewport["\'][^>]*>', "", text, flags=re.I)
                text = re.sub(r'<link[^>]+rel=["\'](?:shortcut )?icon["\'][^>]*>', "", text, flags=re.I)
                text = re.sub(r"<head([^>]*)>", lambda m: m.group(0) + inject_tags(),
                              text, count=1, flags=re.I)
            raw = text.encode("utf-8")

        self.send_response(status)
        for k, v in resp.headers.items():
            lk = k.lower()
            if lk in HOP_BY_HOP or lk in ("content-security-policy", "strict-transport-security"):
                continue
            if lk == "location":
                v = ABS_UPSTREAM.sub("", v)
            elif lk == "set-cookie":
                UPSTREAM_COOKIES.add(v.split("=", 1)[0].strip())
                v = re.sub(r";\s*domain=[^;]*", "", v, flags=re.I)
                v = re.sub(r";\s*secure", "", v, flags=re.I)
                v = re.sub(r";\s*samesite=none", "; SameSite=Lax", v, flags=re.I)
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(raw)

    @staticmethod
    def with_stored_key(body: bytes, key: str) -> bytes:
        """Replace the session key in a JSON (or form) body with the stored one."""
        try:
            d = json.loads(body)
            if isinstance(d, dict) and "key" in d:
                d["key"] = key
                return json.dumps(d).encode()
            return body
        except ValueError:
            return re.sub(rb"(^|&)key=[^&]*", lambda m: m.group(1) + b"key=" + key.encode(), body)


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main():
    """Start the proxy and the session checker."""
    if STORE.get().get("key"):
        threading.Thread(target=check_session, daemon=True).start()
    threading.Thread(target=checker_loop, daemon=True).start()
    srv = Server((BIND, PORT), Handler)
    host = "localhost" if BIND in ("127.0.0.1", "0.0.0.0") else BIND
    auth = "on" if AUTH_USER and AUTH_PASS else "off"
    print(f"OpenDSA Reader: http://{host}:{PORT}  (upstream {UPSTREAM}, basic auth {auth}, data {DATA_DIR})")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()

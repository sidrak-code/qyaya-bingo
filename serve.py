#!/usr/bin/env python3
"""Qyaya Bingo v1.8 — Local LAN & Cloud (Render/Railway) Server (stdlib only)."""
from functools import partial
import http.server
import json
import os
import socket
import threading
import time
from urllib.parse import parse_qs, urlparse
import webbrowser

BASE_PORT = 8765
MAX_PORT_TRIES = 11
HALL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "hall")
IS_CLOUD = bool(os.environ.get("PORT") or os.environ.get("RENDER") or os.environ.get("RAILWAY_ENVIRONMENT"))
HALL_PIN = os.environ.get("HALL_PIN", "").strip()

TV_LOCK = threading.Lock()
TV_STATE = {"ts": 0, "raw": b""}
SELLER_LOCK = threading.Lock()
SELLER_ACTIONS = []
SELLER_SEQ = 0
SERVER_INFO = {"lanIp": "127.0.0.1", "port": BASE_PORT}


def get_lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format, *args):
        if args and ("/api/tv-state" in str(args[0]) or "/api/seller-actions" in str(args[0])):
            return
        super().log_message(format, *args)

    def check_pin(self, qs=None):
        if not HALL_PIN:
            return True
        hdr = (self.headers.get("X-Hall-Pin") or "").strip()
        qpin = (qs.get("pin", [""])[0] if qs else "").strip()
        if hdr == HALL_PIN or qpin == HALL_PIN:
            return True
        self.send_response(401)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        body = b'{"error":"Invalid or missing Hall PIN"}'
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
        return False

    def do_GET(self):
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)

        if parsed.path == "/api/info":
            host = self.headers.get("Host") or f"{SERVER_INFO['lanIp']}:{SERVER_INFO['port']}"
            proto = self.headers.get("X-Forwarded-Proto") or ("https" if IS_CLOUD else "http")
            base = f"{proto}://{host}" if IS_CLOUD else f"http://{SERVER_INFO['lanIp']}:{SERVER_INFO['port']}"
            body = json.dumps({
                "lanIp": SERVER_INFO["lanIp"],
                "port": SERVER_INFO["port"],
                "cloud": IS_CLOUD,
                "pinRequired": bool(HALL_PIN),
                "tvUrl": f"{base}/tv.html",
                "mobileUrl": f"{base}/mobile.html",
            }).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path == "/api/seller-actions":
            if not self.check_pin(qs):
                return
            try:
                since = int(qs.get("since", ["0"])[0])
            except ValueError:
                since = 0
            with SELLER_LOCK:
                items = [a for a in SELLER_ACTIONS if a["seq"] > since]
            if not items:
                self.send_response(204)
                self.end_headers()
                return
            body = json.dumps(items).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path == "/api/tv-state":
            try:
                since = int(qs.get("since", ["0"])[0])
            except ValueError:
                since = 0
            with TV_LOCK:
                ts = TV_STATE["ts"]
                raw = TV_STATE["raw"]
            if not raw or ts <= since:
                self.send_response(204)
                self.end_headers()
                return
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
            return

        super().do_GET()

    def do_POST(self):
        global SELLER_SEQ
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)
        if not self.check_pin(qs):
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length <= 0 or length > 262144:
            self.send_error(400)
            return
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception:
            self.send_error(400)
            return

        if parsed.path == "/api/tv-state":
            ts = int(data.get("ts") or int(time.time() * 1000))
            with TV_LOCK:
                TV_STATE["ts"] = ts
                TV_STATE["raw"] = raw
            self.send_response(204)
            self.end_headers()
            return

        if parsed.path == "/api/seller-action":
            with SELLER_LOCK:
                SELLER_SEQ += 1
                data["seq"] = SELLER_SEQ
                SELLER_ACTIONS.append(data)
                if len(SELLER_ACTIONS) > 200:
                    del SELLER_ACTIONS[:-200]
            self.send_response(204)
            self.end_headers()
            return

        self.send_error(404)


class ReusableThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def main():
    handler = partial(QuietHandler, directory=HALL_DIR)
    httpd = None
    env_port = os.environ.get("PORT")
    if env_port:
        port = int(env_port)
        httpd = ReusableThreadingHTTPServer(("0.0.0.0", port), handler)
    else:
        port = BASE_PORT
        for offset in range(MAX_PORT_TRIES):
            candidate = BASE_PORT + offset
            try:
                httpd = ReusableThreadingHTTPServer(("0.0.0.0", candidate), handler)
                port = candidate
                break
            except OSError:
                continue
    if httpd is None:
        raise RuntimeError(f"No free port found in {BASE_PORT}-{BASE_PORT + MAX_PORT_TRIES - 1}")

    lan_ip = "0.0.0.0" if IS_CLOUD else get_lan_ip()
    SERVER_INFO["lanIp"] = lan_ip
    SERVER_INFO["port"] = port

    if IS_CLOUD:
        print(f"Qyaya Bingo Cloud Server running on port {port} (HALL_PIN={'set' if HALL_PIN else 'off'})")
    else:
        url = f"http://127.0.0.1:{port}/index.html"
        print(f"Qyaya Bingo Hall Console (v1.8) running at {url}")
        print(f"TV Browser LAN Link: http://{lan_ip}:{port}/tv.html")
        print(f"Mobile Cashier Link: http://{lan_ip}:{port}/mobile.html")
        webbrowser.open(url)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()

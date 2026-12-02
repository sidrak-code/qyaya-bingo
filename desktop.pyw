#!/usr/bin/env python3
"""Qyaya Bingo v1.8 — Windowed Desktop App Launcher (no console)."""
from functools import partial
import http.server
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
from urllib.parse import parse_qs, urlparse
import webbrowser

BASE_PORT = 8765
MAX_PORT_TRIES = 11

if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
    BASE_DIR = sys._MEIPASS
else:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))

HALL_DIR = os.path.join(BASE_DIR, "hall")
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
        return

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/info":
            body = json.dumps({
                "lanIp": SERVER_INFO["lanIp"],
                "port": SERVER_INFO["port"],
                "tvUrl": f"http://{SERVER_INFO['lanIp']}:{SERVER_INFO['port']}/tv.html",
                "mobileUrl": f"http://{SERVER_INFO['lanIp']}:{SERVER_INFO['port']}/mobile.html",
            }).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if parsed.path == "/api/seller-actions":
            qs = parse_qs(parsed.query)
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
            qs = parse_qs(parsed.query)
            try:
                since = int(qs.get("since", ["0"])[0])
            except ValueError:
                since = 0
            with TV_LOCK:
                ts, raw = TV_STATE["ts"], TV_STATE["raw"]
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


def find_browser_exe():
    candidates = [
        os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Microsoft", "Edge", "Application", "msedge.exe"),
        os.path.join(os.environ.get("ProgramFiles", ""), "Microsoft", "Edge", "Application", "msedge.exe"),
        os.path.join(os.environ.get("ProgramFiles", ""), "Google", "Chrome", "Application", "chrome.exe"),
        os.path.join(os.environ.get("ProgramFiles(x86)", ""), "Google", "Chrome", "Application", "chrome.exe"),
        os.path.join(os.environ.get("LocalAppData", ""), "Google", "Chrome", "Application", "chrome.exe"),
    ]
    for path in candidates:
        if path and os.path.isfile(path):
            return path
    return shutil.which("msedge") or shutil.which("chrome")


def main():
    handler = partial(QuietHandler, directory=HALL_DIR)
    httpd = None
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
        return

    SERVER_INFO["lanIp"] = get_lan_ip()
    SERVER_INFO["port"] = port

    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()

    app_url = f"http://127.0.0.1:{port}/index.html"
    browser = find_browser_exe()
    profile_dir = os.path.join(tempfile.gettempdir(), "qyaya_bingo_desktop_profile")

    if browser:
        try:
            proc = subprocess.Popen([
                browser,
                f"--app={app_url}",
                "--new-window",
                f"--user-data-dir={profile_dir}",
            ])
            proc.wait()
        except Exception:
            webbrowser.open(app_url)
            srv_thread.join()
    else:
        webbrowser.open(app_url)
        try:
            while True:
                time.sleep(1)
        except KeyboardInterrupt:
            pass

    httpd.shutdown()
    httpd.server_close()


if __name__ == "__main__":
    main()

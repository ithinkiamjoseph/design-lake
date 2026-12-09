#!/usr/bin/env python3
"""Lake Design server: serves public/, hosts Lake Links as the Inspiration section,
and lists Google Fonts for the type brainstorm.

/inspiration/... is passed through to the Lake Links server (127.0.0.1:8768 by
default, LAKE_LINKS_ORIGIN to change it), so the Inspiration section is Lake
Links itself: same sidebar, same previews, same Lake rows. Its config.js is
answered here instead, adding scope 'design' (only design links, lists and
spaces, and new ones marked so) and Lake Design's sign-in, so one sign-in
covers both.

GET /api/fonts lists every Google Font as [family, category, weights,
variable-weight range or null, popularity], from fonts.google.com's public
metadata, kept for a week in ~/.local/share/lake-design/fonts.json.

Usage: server.py [port]   (default 8773, binds 127.0.0.1)
"""

import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(ROOT, 'public')
DATA = os.path.expanduser('~/.local/share/lake-design')
FONTS = os.path.join(DATA, 'fonts.json')
LINKS = os.environ.get('LAKE_LINKS_ORIGIN', 'http://127.0.0.1:8768').rstrip('/')
WEEK = 7 * 86400

# Request headers passed on to Lake Links, and response headers passed back.
FORWARD = ('Authorization', 'Content-Type', 'Accept', 'If-None-Match', 'If-Modified-Since')
BACK = ('Content-Type', 'Cache-Control', 'ETag', 'Last-Modified', 'X-Accel-Buffering')


def inspiration_config():
    text = open(os.path.join(PUBLIC, 'config.js'), encoding='utf-8').read()
    url = re.search(r"url:\s*'([^']+)'", text).group(1)
    key = re.search(r"key:\s*'([^']+)'", text).group(1)
    return ('// Lake Links, hosted by Lake Design: only design inspiration, signed in as Lake Design.\n'
            f'window.LAKE = {json.dumps({"url": url, "key": key, "scope": "design", "source": "lake_design", "sessionKey": "lake-design.session", "embed": True, "brainstorms": True})};\n')


def font_list():
    if os.path.exists(FONTS) and time.time() - os.path.getmtime(FONTS) < WEEK:
        with open(FONTS, encoding='utf-8') as f:
            return f.read()
    req = urllib.request.Request('https://fonts.google.com/metadata/fonts', headers={'User-Agent': 'lake-design'})
    with urllib.request.urlopen(req, timeout=30) as res:
        text = res.read().decode('utf-8')
    data = json.loads(text[text.index('{'):])
    out = []
    for fam in data['familyMetadataList']:
        weights = sorted({int(k) for k in fam.get('fonts', {}) if k.isdigit()})
        axis = next((a for a in fam.get('axes', []) if a.get('tag') == 'wght'), None)
        rng = [int(axis['min']), int(axis['max'])] if axis else None
        out.append([fam['family'], fam.get('category', ''), weights, rng, fam.get('popularity', 9999)])
    out.sort(key=lambda r: r[4])
    body = json.dumps(out, separators=(',', ':'))
    os.makedirs(DATA, exist_ok=True)
    with open(FONTS + '.tmp', 'w', encoding='utf-8') as f:
        f.write(body)
    os.replace(FONTS + '.tmp', FONTS)
    return body


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC, **kwargs)

    def log_message(self, fmt, *args):
        pass

    def end_headers(self):
        if not self.path.startswith('/inspiration/'):
            self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def send_body(self, status, ctype, body):
        data = body.encode('utf-8') if isinstance(body, str) else body
        self.send_response(status)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        path = urllib.parse.urlsplit(self.path).path
        if path == '/inspiration':
            self.send_response(301)
            self.send_header('Location', '/inspiration/')
            return self.end_headers()
        if path == '/inspiration/config.js':
            return self.send_body(200, 'text/javascript; charset=utf-8', inspiration_config())
        if path.startswith('/inspiration/'):
            return self.relay('GET')
        if path == '/api/fonts':
            try:
                return self.send_body(200, 'application/json', font_list())
            except Exception as e:  # noqa: BLE001
                return self.send_body(502, 'application/json', json.dumps({'error': f'Could not reach Google Fonts: {e}'}))
        return super().do_GET()

    def do_POST(self):
        if urllib.parse.urlsplit(self.path).path.startswith('/inspiration/'):
            return self.relay('POST')
        self.send_error(404)

    def relay(self, method):
        """Pass a request under /inspiration/ on to Lake Links, streaming the answer back."""
        target = LINKS + self.path[len('/inspiration'):]
        length = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(length) if length else None
        headers = {h: self.headers[h] for h in FORWARD if self.headers.get(h)}
        req = urllib.request.Request(target, data=body, method=method, headers=headers)
        try:
            res = urllib.request.urlopen(req, timeout=300)
        except urllib.error.HTTPError as e:
            res = e
        except (urllib.error.URLError, OSError):
            return self.send_body(502, 'application/json', json.dumps({'error': 'Lake Links isn’t running.'}))
        with res:
            self.send_response(res.status)
            for h in BACK:
                if res.headers.get(h):
                    self.send_header(h, res.headers[h])
            if res.headers.get('Content-Length'):
                self.send_header('Content-Length', res.headers['Content-Length'])
            else:
                self.send_header('Connection', 'close')
                self.close_connection = True
            self.end_headers()
            try:
                while True:
                    chunk = res.read1(65536) if hasattr(res, 'read1') else res.read(65536)
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    self.wfile.flush()
            except (BrokenPipeError, ConnectionResetError):
                pass


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8773
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print(f'Lake Design on http://127.0.0.1:{port}', flush=True)
    server.serve_forever()


if __name__ == '__main__':
    main()

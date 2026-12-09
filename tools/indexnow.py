"""IndexNow ping — tells Bing, Yandex, Seznam, Naver and Yep that pages changed.

    python3 tools/indexnow.py                      # every URL in sitemap.xml
    python3 tools/indexnow.py headboards/ wall-panels/   # only these paths

Run after a deploy has gone live (the key file must already be served at
https://artilier.co/<KEY>.txt). Standard library only. Added 9 Dec 2026.
"""
import json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = 'artilier.co'
KEY = 'c226252ab91ef92f72c05c0ffc8db396'

def urls(args):
    if args:
        return [f'https://{HOST}/{a.lstrip("/")}' for a in args]
    return re.findall(r'<loc>(https://artilier\.co/[^<]*)</loc>', (ROOT / 'sitemap.xml').read_text())

def main():
    if not (ROOT / f'{KEY}.txt').exists():
        sys.exit(f'key file {KEY}.txt missing at repo root')
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt',
                       'urlList': urls(sys.argv[1:])}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(r.status, 'submitted', len(json.loads(body)['urlList']), 'URLs')   # 200 or 202 = accepted

if __name__ == '__main__':
    main()

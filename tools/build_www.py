#!/usr/bin/env python3
"""2027 다꾸 저축 퍼즐 — Capacitor 안드로이드 앱이 담을 www/ 를 만든다.

저장소 루트의 정적 PWA 파일(index.html · manifest.webmanifest · sw.js · privacy.html · icons/)을
www/ 로 그대로 복사하고, 앱이 실제로 참조하는 파일이 모두 있는지 확인한다.
(서버 주소 없음 — 로컬 번들. 오프라인에서도 그대로 동작한다.)
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.path.join(ROOT, 'www')

FILES = ['index.html', 'manifest.webmanifest', 'sw.js', 'privacy.html']
DIRS = ['icons']
REQUIRED = [
    'index.html', 'manifest.webmanifest', 'sw.js', 'privacy.html',
    'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
]


def main():
    if os.path.isdir(WWW):
        shutil.rmtree(WWW)
    os.makedirs(WWW)

    missing = []
    for name in FILES:
        src = os.path.join(ROOT, name)
        if os.path.isfile(src):
            shutil.copy2(src, os.path.join(WWW, name))
        else:
            missing.append(name)
    for name in DIRS:
        src = os.path.join(ROOT, name)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(WWW, name))
        else:
            missing.append(name + '/')

    if missing:
        print('필수 파일 누락: ' + ', '.join(missing), file=sys.stderr)
        return 1

    html = open(os.path.join(WWW, 'index.html'), encoding='utf-8').read()
    for needle in ('./manifest.webmanifest', './icons/icon-192.png', './sw.js', './privacy.html'):
        if needle not in html:
            print('index.html 에서 참조를 찾지 못했습니다: ' + needle, file=sys.stderr)
            return 1
    if 'io.github.kuring_a.savingspuzzle' in html:
        print('index.html 에 앱 ID 문자열이 들어 있습니다 — 확인하세요.', file=sys.stderr)
        return 1
    ext = re.findall(r'https?://[^\s"\'<>)]+', html)
    if ext:
        print('주의: index.html 에 외부 URL 이 있습니다: ' + ', '.join(ext[:5]))
    if 'capacitor' in html.lower() and 'localhost' in html:
        print('주의: Capacitor localhost 흔적이 있습니다.')

    count = 0
    total = 0
    for base, _dirs, files in os.walk(WWW):
        for name in files:
            count += 1
            total += os.path.getsize(os.path.join(base, name))
    print('www/ 구성 파일 %d개 · %.1f KB' % (count, total / 1024))
    print('필수 파일 확인 OK: ' + ', '.join(REQUIRED))
    return 0


if __name__ == '__main__':
    sys.exit(main())

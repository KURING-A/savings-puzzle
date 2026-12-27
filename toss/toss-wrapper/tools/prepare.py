#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""toss-wrapper 빌드 준비 — ../index.html(토스용)을 래퍼 루트로 복사하고
SDK 3.x 브리지(src/main.ts) 를 모듈 스크립트로 붙인다. privacy.html 은 public/ 으로 복사.

사용: (toss-wrapper 안에서) python3 tools/prepare.py
"""
from __future__ import annotations

import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]      # .../savings-10m-toss/toss-wrapper
PKG = HERE.parent                               # .../savings-10m-toss

MODULE_TAG = '<script type="module" src="/src/main.ts"></script>\n'


def main() -> int:
    src_html = PKG / "index.html"
    if not src_html.exists():
        print("missing:", src_html, file=sys.stderr)
        return 1
    html = src_html.read_text(encoding="utf-8")
    if "src/main.ts" not in html:
        if "</body>" not in html:
            print("no </body> in index.html", file=sys.stderr)
            return 1
        html = html.replace("</body>", MODULE_TAG + "</body>", 1)
    (HERE / "index.html").write_text(html, encoding="utf-8")

    pub = HERE / "public"
    pub.mkdir(exist_ok=True)
    shutil.copyfile(PKG / "privacy.html", pub / "privacy.html")
    if (PKG / "icon-512.png").exists():
        shutil.copyfile(PKG / "icon-512.png", pub / "icon-512.png")
    print("prepared: index.html (bridge tag), public/privacy.html")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Install the phone's event-aware ETA into a decoded, existing signed APK.

Use only on decoded APK source; after patching, rebuild and sign with the
*original* phone signing key before attempting an in-place Android update.
Example:
    python3 phone/patch-resource-event-eta.py /path/to/apktool-decoded
"""
from pathlib import Path
import sys

TAG = '<script type="text/javascript" src="phone/resource-event-eta.js"></script>'

def patch(decoded, repo_root):
    public = Path(decoded) / "assets" / "public"
    if not public.is_dir():
        raise SystemExit("Expected decoded APK assets/public directory")
    source = repo_root / "phone" / "resource-event-eta.js"
    if not source.is_file():
        raise SystemExit("Missing tracked event-ETA JavaScript source")
    target = public / "phone" / "resource-event-eta.js"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(source.read_bytes())

    for name in ["index.html", "index-mobile.html"]:
        html = public / name
        text = html.read_text(encoding="utf-8")
        if TAG not in text:
            preferred = '<script type="text/javascript" src="phone/duodecimal-phone.js"></script>'
            if text.count(preferred) == 1:
                text = text.replace(preferred, preferred + "\n    " + TAG, 1)
            elif text.count("</head>") == 1:
                text = text.replace("</head>", "    " + TAG + "\n</head>", 1)
            else:
                raise SystemExit("Cannot locate insertion anchor in " + name)
            html.write_text(text, encoding="utf-8")
        if text.count(TAG) != 1:
            raise SystemExit("Incorrect script tag count in " + name)
    print("Installed native-style event ETA into both phone HTML entry points.")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: patch-resource-event-eta.py <decoded apk dir>")
    patch(sys.argv[1], Path(__file__).resolve().parent.parent)

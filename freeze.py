"""Build a read-only static copy of the site for GitHub Pages.

Run: python freeze.py [out_dir] [base_path]   e.g. python freeze.py _site /Critique
Sign up / log in run in the browser (static/demo-auth.js, localStorage). Posting reviews, bookmarks
and reactions need the Flask server, so they are hidden in this build.
"""
import os
import shutil
import sys
from pathlib import Path

os.environ["STATIC_SITE"] = "1"  # must be set before app is imported

from app import SECTIONS, SORTS, app  # noqa: E402
import db  # noqa: E402

out = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
base = "/" + (sys.argv[2] if len(sys.argv) > 2 else "").strip("/")
base = base.rstrip("/")  # "" for a site served at the domain root

client = app.test_client()


def save(path, target):
    """Render `path` and write it to out/target."""
    resp = client.get(path, base_url="http://localhost" + base)
    if resp.status_code != 200:
        raise SystemExit(f"{path} returned {resp.status_code}")
    file = out / target
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_bytes(resp.data)


shutil.rmtree(out, ignore_errors=True)
shutil.copytree(app.static_folder, out / "static")
save("/", "index.html")
save("/login", "login/index.html")
save("/signup", "signup/index.html")
for section, item_type in SECTIONS.items():
    for sort in SORTS:
        save(f"/{section}?sort={sort}", f"{section}/index.html" if sort == "rating" else f"{section}/{sort}/index.html")
    for item in db.list_items(item_type):
        save(f"/{section}/{item['id']}", f"{section}/{item['id']}/index.html")
(out / ".nojekyll").touch()
print(f"built {sum(1 for _ in out.rglob('*.html'))} pages in {out}/ (base path '{base or '/'}')")

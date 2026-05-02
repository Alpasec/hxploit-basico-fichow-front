import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"

def load_env(path):
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))

def get_config():
    return {
        "appName": os.getenv("FICHOW_APP_NAME") or os.getenv("VITE_APP_NAME") or "Fichow",
        "apiBaseUrl": os.getenv("FICHOW_API_BASE_URL") or os.getenv("VITE_API_BASE_URL") or "http://localhost:8000/api/v1",
    }

def write_env(target_root):
    target = target_root / "src" / "js" / "env.js"
    target.write_text(f"window.FICHOW_ENV = {json.dumps(get_config(), ensure_ascii=False, indent=2)};\n", encoding="utf-8")

load_env(ROOT / ".env")

if DIST.exists():
    shutil.rmtree(DIST)
DIST.mkdir()

for html_file in ROOT.glob("*.html"):
    shutil.copy2(html_file, DIST / html_file.name)

shutil.copytree(ROOT / "src", DIST / "src")
write_env(DIST)
print(f"Built {DIST}")

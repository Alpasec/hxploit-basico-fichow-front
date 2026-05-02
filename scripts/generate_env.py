import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def load_env(path):
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))

load_env(ROOT / ".env")

config = {
    "appName": os.getenv("FICHOW_APP_NAME") or os.getenv("VITE_APP_NAME") or "Fichow",
    "apiBaseUrl": os.getenv("FICHOW_API_BASE_URL") or os.getenv("VITE_API_BASE_URL") or "http://localhost:8000/api/v1",
}

target = ROOT / "src" / "js" / "env.js"
target.write_text(f"window.FICHOW_ENV = {json.dumps(config, ensure_ascii=False, indent=2)};\n", encoding="utf-8")
print(f"Generated {target}")

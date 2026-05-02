import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from scripts.generate_env import load_env, ROOT

load_env(ROOT / ".env")

host = os.getenv("FRONTEND_HOST", "0.0.0.0")
port = int(os.getenv("FRONTEND_PORT", "5173"))

handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).resolve().parent))
server = ThreadingHTTPServer((host, port), handler)

print(f"Fichow frontend running at http://localhost:{port}")
server.serve_forever()

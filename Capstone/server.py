import json
import math
import os
import tempfile
import webbrowser
from functools import partial
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "Assets" / "Buildata.json"


class BuildHandler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if urlsplit(self.path).path != "/api/builds":
            self.send_error(404)
            return

        port = self.server.server_address[1]
        allowed_origins = {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
        if self.headers.get("Origin") not in allowed_origins:
            self.send_error(403, "Invalid origin")
            return
        if self.headers.get_content_type() != "application/json":
            self.send_error(415, "Expected application/json")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 65536:
                raise ValueError("Invalid request length")
            build = json.loads(self.rfile.read(length))
            if not isinstance(build, dict):
                raise ValueError("Expected a build object")
            for field in ("build", "parts", "model"):
                if not isinstance(build.get(field), str) or not build[field].strip():
                    raise ValueError(f"Invalid {field}")
            price = build.get("price")
            if isinstance(price, bool) or not isinstance(price, (int, float)):
                raise ValueError("Invalid price")
            if not math.isfinite(price) or price < 0:
                raise ValueError("Invalid price")
        except (OverflowError, ValueError, UnicodeDecodeError) as error:
            self.send_error(400, str(error))
            return

        try:
            with DATA_FILE.open(encoding="utf-8") as file:
                builds = json.load(file)
            if not isinstance(builds, list):
                raise ValueError("Build data must be an array")
            builds.append({
                "build": build["build"].strip(),
                "parts": build["parts"].strip(),
                "model": build["model"].strip(),
                "price": price,
            })
            temporary_path = None
            try:
                with tempfile.NamedTemporaryFile(
                    mode="w", encoding="utf-8", dir=DATA_FILE.parent, delete=False
                ) as file:
                    temporary_path = Path(file.name)
                    json.dump(builds, file, indent=4, ensure_ascii=False)
                    file.write("\n")
                os.replace(temporary_path, DATA_FILE)
            finally:
                if temporary_path is not None:
                    temporary_path.unlink(missing_ok=True)
        except (OSError, ValueError) as error:
            self.log_error("Could not save builds: %s", error)
            self.send_error(500, "Could not save builds")
            return

        response = json.dumps(builds, ensure_ascii=False).encode("utf-8")
        self.send_response(201)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)


if __name__ == "__main__":
    handler = partial(BuildHandler, directory=str(ROOT))
    server = HTTPServer(("127.0.0.1", 8000), handler)
    home_url = "http://127.0.0.1:8000/HomePage/HomePage.html"
    print(f"Open {home_url}", flush=True)
    try:
        if not webbrowser.open(home_url):
            print("Could not open a browser; open the link above manually.", flush=True)
    except webbrowser.Error as error:
        print(f"Could not open a browser: {error}. Open the link above manually.", flush=True)
    server.serve_forever()

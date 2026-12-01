import json
import math
import os
import tempfile
import webbrowser
from functools import partial
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlsplit


# All project files and saved build data are located relative to this server file.
ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "Assets" / "Buildata.json"


class BuildHandler(SimpleHTTPRequestHandler):
    def _authorize_api_request(self, requires_json):
        # Restrict data changes to requests made by this local project page.
        port = self.server.server_address[1]
        allowed_origins = {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
        if self.headers.get("Origin") not in allowed_origins:
            self.send_error(403, "Invalid origin")
            return False
        if requires_json and self.headers.get_content_type() != "application/json":
            self.send_error(415, "Expected application/json")
            return False
        return True

    def _read_json_object(self):
        # Read a bounded JSON object and report malformed input as a client error.
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 65536:
                raise ValueError("Invalid request length")
            value = json.loads(self.rfile.read(length))
            if not isinstance(value, dict):
                raise ValueError("Expected a JSON object")
        except (OverflowError, ValueError, UnicodeDecodeError) as error:
            self.send_error(400, str(error))
            return None
        return value

    def _load_builds(self):
        with DATA_FILE.open(encoding="utf-8") as file:
            builds = json.load(file)
        if not isinstance(builds, list):
            raise ValueError("Build data must be an array")
        return builds

    def _save_builds(self, builds):
        # Replace the JSON file atomically so a failed write preserves the old data.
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

    def _save_and_respond(self, builds):
        try:
            self._save_builds(builds)
        except (OSError, ValueError) as error:
            self.log_error("Could not save builds: %s", error)
            self.send_error(500, "Could not save builds")
            return

        response = json.dumps(builds, ensure_ascii=False).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)

    # Handle requests that add a custom PC build to the saved build data.
    def do_POST(self):
        # Reject requests unless they are sent to the builds API endpoint.
        if urlsplit(self.path).path != "/api/builds":
            self.send_error(404)
            return

        # Allow browser requests only from this local server's two common host names.
        port = self.server.server_address[1]
        allowed_origins = {f"http://127.0.0.1:{port}", f"http://localhost:{port}"}
        if self.headers.get("Origin") not in allowed_origins:
            self.send_error(403, "Invalid origin")
            return
        # The client must send JSON so json.loads() can parse the request body.
        if self.headers.get_content_type() != "application/json":
            self.send_error(415, "Expected application/json")
            return

        try:
            # Limit the request size and read the JSON payload from the client.
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 65536:
                raise ValueError("Invalid request length")
            build = json.loads(self.rfile.read(length))
            if not isinstance(build, dict):
                raise ValueError("Expected a build object")

            # Verify that the required text fields contain non-empty strings.
            for field in ("build", "parts", "model"):
                if not isinstance(build.get(field), str) or not build[field].strip():
                    raise ValueError(f"Invalid {field}")

            # Verify that price is a finite, non-negative number rather than text or a boolean.
            price = build.get("price")
            if isinstance(price, bool) or not isinstance(price, (int, float)):
                raise ValueError("Invalid price")
            if not math.isfinite(price) or price < 0:
                raise ValueError("Invalid price")
        except (OverflowError, ValueError, UnicodeDecodeError) as error:
            # Report malformed or invalid input to the browser as a bad request.
            self.send_error(400, str(error))
            return

        try:
            # Load the existing array of saved builds before adding the new one.
            with DATA_FILE.open(encoding="utf-8") as file:
                builds = json.load(file)
            if not isinstance(builds, list):
                raise ValueError("Build data must be an array")

            # Store only the validated and trimmed values from the request.
            builds.append({
                "build": build["build"].strip(),
                "parts": build["parts"].strip(),
                "model": build["model"].strip(),
                "price": price,
            })

            # Write to a temporary file first so the existing data is replaced safely.
            temporary_path = None
            try:
                with tempfile.NamedTemporaryFile(
                    mode="w", encoding="utf-8", dir=DATA_FILE.parent, delete=False
                ) as file:
                    temporary_path = Path(file.name)
                    json.dump(builds, file, indent=4, ensure_ascii=False)
                    file.write("\n")
                # os.replace atomically replaces the old JSON file after the write succeeds.
                os.replace(temporary_path, DATA_FILE)
            finally:
                # Clean up the temporary file if it was not replaced successfully.
                if temporary_path is not None:
                    temporary_path.unlink(missing_ok=True)
        except (OSError, ValueError) as error:
            # Log server-side file errors and return a generic response to the client.
            self.log_error("Could not save builds: %s", error)
            self.send_error(500, "Could not save builds")
            return

        # Return the complete updated build list and confirm that a build was added.
        response = json.dumps(builds, ensure_ascii=False).encode("utf-8")
        self.send_response(201)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)

    def do_PUT(self):
        # Rename a build by changing the name on each of its part records.
        if urlsplit(self.path).path != "/api/builds":
            self.send_error(404)
            return
        if not self._authorize_api_request(requires_json=True):
            return

        request = self._read_json_object()
        if request is None:
            return
        old_name = request.get("oldName")
        new_name = request.get("newName")
        if (
            not isinstance(old_name, str)
            or not old_name.strip()
            or not isinstance(new_name, str)
            or not new_name.strip()
        ):
            self.send_error(400, "Invalid build name")
            return
        old_name = old_name.strip()
        new_name = new_name.strip()

        try:
            builds = self._load_builds()
        except (OSError, ValueError) as error:
            self.log_error("Could not load builds: %s", error)
            self.send_error(500, "Could not load builds")
            return

        matching_builds = [
            build for build in builds
            if isinstance(build, dict) and build.get("build") == old_name
        ]
        if not matching_builds:
            self.send_error(404, "Build not found")
            return
        if new_name != old_name and any(
            isinstance(build, dict) and build.get("build") == new_name
            for build in builds
        ):
            self.send_error(409, "A build with that name already exists")
            return

        for build in matching_builds:
            build["build"] = new_name
        self._save_and_respond(builds)

    def do_DELETE(self):
        # Delete either one part by its array index or every part in a named build.
        if urlsplit(self.path).path != "/api/builds":
            self.send_error(404)
            return
        if not self._authorize_api_request(requires_json=False):
            return

        query = parse_qs(urlsplit(self.path).query, keep_blank_values=True)
        if len(query) != 1 or len(next(iter(query.values()), [])) != 1:
            self.send_error(400, "Provide one build name or part index")
            return

        try:
            builds = self._load_builds()
        except (OSError, ValueError) as error:
            self.log_error("Could not load builds: %s", error)
            self.send_error(500, "Could not load builds")
            return

        if "index" in query:
            index_text = query["index"][0]
            if not index_text.isdecimal():
                self.send_error(400, "Invalid part index")
                return
            index = int(index_text)
            if index >= len(builds):
                self.send_error(404, "Part not found")
                return
            del builds[index]
        elif "name" in query:
            name = query["name"][0].strip()
            if not name:
                self.send_error(400, "Invalid build name")
                return
            updated_builds = [
                build for build in builds
                if not (isinstance(build, dict) and build.get("build") == name)
            ]
            if len(updated_builds) == len(builds):
                self.send_error(404, "Build not found")
                return
            builds = updated_builds
        else:
            self.send_error(400, "Provide one build name or part index")
            return

        self._save_and_respond(builds)


if __name__ == "__main__":
    # Serve project files from the Capstone folder and add the custom POST behavior.
    handler = partial(BuildHandler, directory=str(ROOT))
    # Bind only to the local machine and use port 8000.
    server = HTTPServer(("127.0.0.1", 8000), handler)
    # Open the project's home page when the server starts.
    home_url = "http://127.0.0.1:8000/HomePage/HomePage.html"
    print(f"Open {home_url}", flush=True)
    try:
        if not webbrowser.open(home_url):
            print("Could not open a browser; open the link above manually.", flush=True)
    except webbrowser.Error as error:
        print(f"Could not open a browser: {error}. Open the link above manually.", flush=True)
    server.serve_forever()

#!/usr/bin/env python3
"""Serveur de prévisualisation pour l'export statique Expo Router.

Expo export génère des fichiers comme apple-of-fortune.html, alors que le
navigateur et le manifeste de routes utilisent /apple-of-fortune. Le serveur
traduit ces chemins sans extension vers les fichiers exportés correspondants.
"""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import os
import sys


class ExpoStaticHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        parsed = urlsplit(path)
        request_path = unquote(parsed.path)
        root = Path(self.directory or os.getcwd()).resolve()

        # Les assets et fichiers réels restent servis par le handler standard.
        candidate = root / request_path.lstrip("/")
        if candidate.is_file():
            return str(candidate)

        # Les routes Expo exportées correspondent à des fichiers .html.
        route = request_path.rstrip("/") or "/"
        html_name = "index.html" if route == "/" else f"{route.lstrip('/')}.html"
        html_candidate = root / html_name
        if html_candidate.is_file():
            return str(html_candidate)

        return str(candidate)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def main() -> None:
    directory = Path(sys.argv[1] if len(sys.argv) > 1 else "dist/client").resolve()
    port = int(os.environ.get("PORT", sys.argv[2] if len(sys.argv) > 2 else "3000"))
    if not directory.is_dir():
        raise SystemExit(f"Répertoire introuvable: {directory}")

    handler = lambda *args, **kwargs: ExpoStaticHandler(*args, directory=str(directory), **kwargs)
    server = ThreadingHTTPServer(("0.0.0.0", port), handler)
    print(f"Expo static preview serving {directory} on port {port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()

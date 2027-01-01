#!/usr/bin/env python3
"""Generates control/ui.av embedding all compiled Alumna Frontend assets from ui/build/.

Handles both SPA (`alumna build`) and SSG+hydration (`alumna build --ssg`) outputs:
- Emits empty 200 OK `.css` sidecars for every compiled component `.js` without a `.css`
  sibling so Alumna's runtime never stalls on uncacheable 404 `.css` probes.
- Injects `<link rel="modulepreload" href="..." integrity="...">` hints (matching the
  importmap SRI hashes so Chromium never double-fetches vendor chunks) into HTML shells.
- Computes strict SHA-256 CSP hashes for every inline `<script>` block in each HTML shell.
- Pre-compresses `.js` and `.css` assets >= 512 bytes with deterministic gzip (`mtime=0`).
"""

import base64
import gzip
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / "ui" / "build"
OUT = ROOT / "control" / "ui.av"

MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
}

SPA_PRELOAD_PREFIXES = (
    "_alumna/app.js",
    "_alumna/config.js",
    "_alumna/match.js",
    "_alumna/vendor/",
    "middlewares/auth.js",
    "components/store.js",
    "components/layouts/Dash.js",
    "components/Sidebar.js",
    "components/ui/Place.js",
)

LOGIN_PRELOAD_PREFIXES = (
    "_alumna/app.js",
    "_alumna/config.js",
    "_alumna/match.js",
    "_alumna/vendor/",
    "middlewares/guest.js",
    "components/store.js",
    "components/Login.js",
)


def matches_prefixes(rel: str, prefixes) -> bool:
    if not rel.endswith(".js"):
        return False
    return any(rel == p or (p.endswith("/") and rel.startswith(p)) for p in prefixes)


def inject_preloads_and_compute_csp(html_path: Path, all_rels: list[str], prefixes) -> str:
    html = html_path.read_text(encoding="utf-8")
    html = re.sub(r'\n?\s*<link rel="modulepreload" href="[^"]+"(?:\s+integrity="[^"]+")?>', "", html)

    # Extract importmap integrity map so modulepreload tags match SRI and never double-fetch.
    integrity = {}
    im = re.search(r'<script\s+type="importmap">(.*?)</script>', html, re.S)
    if im:
        try:
            integrity = json.loads(im.group(1)).get("integrity", {})
        except Exception:
            integrity = {}

    preloads = []
    for r in all_rels:
        if matches_prefixes(r, prefixes):
            url = "/" + r
            sri = integrity.get(url)
            if sri:
                preloads.append(f'  <link rel="modulepreload" href="{url}" integrity="{sri}">')
            else:
                preloads.append(f'  <link rel="modulepreload" href="{url}">')

    if preloads and "</head>" in html:
        html = html.replace("</head>", "\n".join(preloads) + "\n</head>", 1)
        html_path.write_text(html, encoding="utf-8")

    hashes = []
    for m in re.finditer(r"<script([^>]*)>(.*?)</script>", html, re.S):
        attrs, inner = m.group(1), m.group(2)
        if re.search(r"\bsrc\s*=", attrs):
            continue
        if inner:
            digest = base64.b64encode(hashlib.sha256(inner.encode("utf-8")).digest()).decode("ascii")
            hashes.append(f"'sha256-{digest}'")
    script_src = " ".join(["'self'"] + hashes)
    return f"default-src 'self'; script-src {script_src}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'"


def main():
    spa_path = BUILD / "_alumna" / "spa.html"
    if not spa_path.is_file():
        spa_path = BUILD / "index.html"
    if not spa_path.is_file():
        raise SystemExit("error: ui/build/_alumna/spa.html or ui/build/index.html not found; run `alumna build` in ui/ first")

    login_html_path = BUILD / "login" / "index.html"

    # Remove stale .gz files before scanning.
    for old_gz in BUILD.rglob("*.gz"):
        old_gz.unlink()

    # Emit empty 200 OK `.css` sidecar for every compiled component `.js` that has no `.css`
    # sibling so Alumna's runtime never stalls on uncacheable 404 `.css` probes.
    comp_dir = BUILD / "components"
    if comp_dir.is_dir():
        for js_file in sorted(comp_dir.rglob("*.js")):
            css_file = js_file.with_suffix(".css")
            if not css_file.is_file():
                css_file.write_text("", encoding="utf-8")

    all_rels = []
    for path in sorted(BUILD.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(BUILD).as_posix()
        if rel == "alumna-manifest.json":
            continue
        all_rels.append(rel)

    spa_csp = inject_preloads_and_compute_csp(spa_path, all_rels, SPA_PRELOAD_PREFIXES)
    login_csp = spa_csp
    if login_html_path.is_file():
        login_csp = inject_preloads_and_compute_csp(login_html_path, all_rels, LOGIN_PRELOAD_PREFIXES)

    spa_rel = spa_path.relative_to(BUILD).as_posix()
    login_rel = login_html_path.relative_to(BUILD).as_posix() if login_html_path.is_file() else spa_rel

    assets = []
    spa_ident = ""
    login_ident = ""
    for rel in all_rels:
        path = BUILD / rel
        url = "/" + rel
        ext = path.suffix.lower()
        mime = MIME.get(ext, "application/octet-stream")
        if rel.startswith("_alumna/vendor/"):
            cc = "public, max-age=31536000, immutable"
        elif rel.startswith("css/") or rel.startswith("_alumna/") or rel.startswith("components/") or rel.startswith("middlewares/"):
            cc = "public, max-age=3600"
        else:
            cc = "no-store"
        ident = "asset_" + re.sub(r"[^a-zA-Z0-9]+", "_", rel).strip("_").lower()
        if rel == spa_rel:
            spa_ident = ident
        if rel == login_rel:
            login_ident = ident
        gz_ident = ""
        gz_emb = ""
        if ext in (".js", ".css") and path.stat().st_size >= 512:
            raw = path.read_bytes()
            gz = gzip.compress(raw, compresslevel=9, mtime=0)
            if len(gz) < len(raw):
                gz_path = BUILD / (rel + ".gz")
                gz_path.write_bytes(gz)
                gz_ident = ident + "_gz"
                gz_emb = f"../ui/build/{rel}.gz"
        assets.append((ident, url, f"../ui/build/{rel}", mime, cc, gz_ident, gz_emb))

    lines = [
        "// Embedded Alumna Frontend (Svelte 5 + Alumna ShadCN) Web UI assets.",
        "// Generated by tools/embed-ui.py from ui/build/.",
        "",
        "pub struct UiAsset {",
        "  pub content_type: String",
        "  pub cache_control: String",
        "  pub body: String",
        "  pub gzip_body: Bytes",
        "}",
        "",
    ]
    for ident, _url, emb, _mime, _cc, gz_ident, gz_emb in assets:
        lines.append(f'const {ident} = embed_string("{emb}")')
        if gz_ident:
            lines.append(f'const {gz_ident} = embed_bytes("{gz_emb}")')

    lines += [
        "",
        "pub fn ui_csp_header: String {",
        f'  "{spa_csp}"',
        "}",
        "",
        "pub fn ui_login_csp_header: String {",
        f'  "{login_csp}"',
        "}",
        "",
        "pub fn render_dashboard_html: String {",
        f"  {spa_ident}",
        "}",
        "",
        "pub fn render_login_html: String {",
        f"  {login_ident}",
        "}",
        "",
        "pub fn lookup_ui_asset(path: String): UiAsset? {",
    ]
    for ident, url, _emb, mime, cc, gz_ident, _gz_emb in assets:
        # Never expose raw .html shells via lookup_ui_asset(); HTML must only be served
        # through render_dashboard_html() / render_login_html() with strict CSP & X-Frame-Options.
        if url.endswith(".html"):
            continue
        gz_expr = gz_ident if gz_ident else '"".bytes'
        lines.append(f'  if path == "{url}" {{')
        lines.append(f'    return UiAsset {{ content_type: "{mime}", cache_control: "{cc}", body: {ident}, gzip_body: {gz_expr} }}')
        lines.append("  }")
    lines += [
        "  nil",
        "}",
        "",
    ]

    OUT.write_text("\n".join(lines), encoding="utf-8")
    gz_count = sum(1 for a in assets if a[5])
    print(f"Generated {OUT} with {len(assets)} embedded assets ({gz_count} pre-gzipped, SSG login={'yes' if login_html_path.is_file() else 'no'}).")


if __name__ == "__main__":
    main()

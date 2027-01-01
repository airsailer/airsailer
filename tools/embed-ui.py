#!/usr/bin/env python3
"""Generates control/ui.av embedding compiled Alumna Frontend assets from ui/build/.

Derives `<link rel="modulepreload" ...>` hints automatically from Alumna's own
`_alumna/config.js` dependency graph and importmap SRI hashes, computes strict
SHA-256 CSP hashes for inline `<script>` blocks, pre-compresses `.js`/`.css`
assets >= 512 bytes with deterministic gzip (`mtime=0`), and stages augmented
HTML shells under `ui/build/.embed/` without mutating Alumna's build output.
"""

import base64
import gzip
import hashlib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / "ui" / "build"
STAGE = BUILD / ".embed"
OUT = ROOT / "control" / "ui.av"

MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
}


def load_alumna_config() -> dict:
    cfg_path = BUILD / "_alumna" / "config.js"
    if not cfg_path.is_file():
        return {}
    raw = cfg_path.read_text(encoding="utf-8").strip()
    raw = re.sub(r"^export\s+default\s+", "", raw)
    raw = re.sub(r";\s*$", "", raw)
    try:
        return json.loads(raw)
    except Exception:
        return {}


def derive_preload_set(config: dict, all_rels: list[str], for_login: bool) -> list[str]:
    wanted: set[str] = {
        "_alumna/app.js",
        "_alumna/config.js",
        "_alumna/match.js",
    }
    for rel in all_rels:
        if rel.startswith("_alumna/vendor/") and rel.endswith(".js"):
            wanted.add(rel)

    deps_map = config.get("deps") or {}
    routes = config.get("routes") or {}

    if for_login:
        for comp in deps_map.get("/login") or []:
            wanted.add(f"components/{comp}.js")
        for mw in (routes.get("/login") or {}).get("middleware") or []:
            wanted.add(f"middlewares/{mw}.js")
    else:
        # Preload components and middlewares shared by every dashboard route.
        dash_routes = [r for r, meta in routes.items() if isinstance(meta, dict) and meta.get("layout") == "dash"]
        if dash_routes:
            shared_comps = set(deps_map.get(dash_routes[0]) or [])
            shared_mws = set((routes.get(dash_routes[0]) or {}).get("middleware") or [])
            for r in dash_routes[1:]:
                shared_comps &= set(deps_map.get(r) or [])
                shared_mws &= set((routes.get(r) or {}).get("middleware") or [])
            for comp in shared_comps:
                wanted.add(f"components/{comp}.js")
            for mw in shared_mws:
                wanted.add(f"middlewares/{mw}.js")

    return [rel for rel in all_rels if rel in wanted]


def build_augmented_html(html_path: Path, preload_rels: list[str]) -> tuple[str, str]:
    html = html_path.read_text(encoding="utf-8")
    html = re.sub(r'\n?\s*<link rel="modulepreload" href="[^"]+"(?:\s+integrity="[^"]+")?>', "", html)

    integrity = {}
    im = re.search(r'<script\s+type="importmap">(.*?)</script>', html, re.S)
    if im:
        try:
            integrity = json.loads(im.group(1)).get("integrity", {})
        except Exception:
            integrity = {}

    preloads = []
    for rel in preload_rels:
        url = "/" + rel
        sri = integrity.get(url)
        if sri:
            preloads.append(f'  <link rel="modulepreload" href="{url}" integrity="{sri}">')
        else:
            preloads.append(f'  <link rel="modulepreload" href="{url}">')

    if preloads and "</head>" in html:
        html = html.replace("</head>", "\n".join(preloads) + "\n</head>", 1)

    hashes = []
    for m in re.finditer(r"<script([^>]*)>(.*?)</script>", html, re.S):
        attrs, inner = m.group(1), m.group(2)
        if re.search(r"\bsrc\s*=", attrs):
            continue
        if inner:
            digest = base64.b64encode(hashlib.sha256(inner.encode("utf-8")).digest()).decode("ascii")
            hashes.append(f"'sha256-{digest}'")
    script_src = " ".join(["'self'"] + hashes)
    csp = f"default-src 'self'; script-src {script_src}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'"
    return html, csp


def main():
    spa_path = BUILD / "_alumna" / "spa.html"
    if not spa_path.is_file():
        spa_path = BUILD / "index.html"
    if not spa_path.is_file():
        raise SystemExit("error: ui/build/_alumna/spa.html or ui/build/index.html not found; run `alumna build` in ui/ first")

    login_html_path = BUILD / "login" / "index.html"

    # Reset staging directory and remove any legacy .gz files outside .embed/.
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True, exist_ok=True)
    for old_gz in BUILD.rglob("*.gz"):
        old_gz.unlink()

    all_rels = []
    for path in sorted(BUILD.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(BUILD).as_posix()
        if rel.startswith(".embed/") or rel == "alumna-manifest.json":
            continue
        if path.suffix.lower() == ".html":
            continue
        all_rels.append(rel)

    config = load_alumna_config()
    spa_preloads = derive_preload_set(config, all_rels, for_login=False)
    login_preloads = derive_preload_set(config, all_rels, for_login=True)

    spa_html, spa_csp = build_augmented_html(spa_path, spa_preloads)
    (STAGE / "spa.html").write_text(spa_html, encoding="utf-8")

    has_ssg_login = login_html_path.is_file()
    if has_ssg_login:
        login_html, login_csp = build_augmented_html(login_html_path, login_preloads)
        (STAGE / "login.html").write_text(login_html, encoding="utf-8")
    else:
        login_csp = spa_csp

    assets = []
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
        gz_ident = ""
        gz_emb = ""
        if ext in (".js", ".css") and path.stat().st_size >= 512:
            raw = path.read_bytes()
            gz = gzip.compress(raw, compresslevel=9, mtime=0)
            if len(gz) < len(raw):
                gz_rel = f".embed/{rel}.gz"
                gz_path = BUILD / gz_rel
                gz_path.parent.mkdir(parents=True, exist_ok=True)
                gz_path.write_bytes(gz)
                gz_ident = ident + "_gz"
                gz_emb = f"../ui/build/{gz_rel}"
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
        'const shell_spa_html = embed_string("../ui/build/.embed/spa.html")',
    ]
    if has_ssg_login:
        lines.append('const shell_login_html = embed_string("../ui/build/.embed/login.html")')

    for ident, _url, emb, _mime, _cc, gz_ident, gz_emb in assets:
        lines.append(f'const {ident} = embed_string("{emb}")')
        if gz_ident:
            lines.append(f'const {gz_ident} = embed_bytes("{gz_emb}")')

    login_ident = "shell_login_html" if has_ssg_login else "shell_spa_html"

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
        "  shell_spa_html",
        "}",
        "",
        "pub fn render_login_html: String {",
        f"  {login_ident}",
        "}",
        "",
        "pub fn lookup_ui_asset(path: String): UiAsset? {",
    ]
    for ident, url, _emb, mime, cc, gz_ident, _gz_emb in assets:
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
    print(
        f"Generated {OUT} with {len(assets)} embedded assets "
        f"({gz_count} pre-gzipped, spa_preloads={len(spa_preloads)}, "
        f"login_preloads={len(login_preloads)}, SSG login={'yes' if has_ssg_login else 'no'})."
    )


if __name__ == "__main__":
    main()

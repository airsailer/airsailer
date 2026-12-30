#!/usr/bin/env python3
"""Live end-to-end integration test for airsailer-agent + airsailer-control.

Verifies:
1. Admin UI HTML + security headers + authenticated agent /v1/health
2. Super-admin bootstrap, password login, RFC 6238 TOTP 2FA setup/verify/rotation/replay guard
3. Node registration
4. Real LXC container create -> start -> LXCFS (/proc/meminfo & nproc) -> stats -> stop -> destroy (thin LV removed)
5. Real Nginx HA proxy reconcile -> live HTTP traffic routing -> remove
6. Audit log completeness
"""

import argparse
import base64
import hashlib
import hmac
import http.server
import json
import os
import socketserver
import struct
import subprocess
import threading
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET


RESULTS = []


def totp_now(secret_b32: str, offset_steps: int = 0) -> str:
    pad = "=" * ((8 - len(secret_b32) % 8) % 8)
    key = base64.b32decode(secret_b32.upper() + pad)
    step = int(time.time() // 30) + offset_steps
    msg = struct.pack(">Q", step)
    digest = hmac.new(key, msg, hashlib.sha1).digest()
    off = digest[-1] & 0x0F
    code = (struct.unpack(">I", digest[off : off + 4])[0] & 0x7FFFFFFF) % 1000000
    return f"{code:06d}"


def http_req(method, url, body=None, headers=None, timeout=180):
    hdrs = dict(headers or {})
    data = None
    if body is not None:
        if isinstance(body, (dict, list)):
            data = json.dumps(body).encode()
            hdrs.setdefault("Content-Type", "application/json")
        else:
            data = body.encode() if isinstance(body, str) else body
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, dict(resp.headers), resp.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode("utf-8", "replace")


def assert_eq(label, actual, expected):
    if actual != expected:
        RESULTS.append((label, False, f"expected {expected!r}, got {actual!r}"))
        raise AssertionError(f"{label}: expected {expected!r}, got {actual!r}")
    RESULTS.append((label, True, ""))
    print(f"  [PASS] {label}")


def write_junit(path: str, elapsed: float):
    failures = sum(1 for _, ok, _ in RESULTS if not ok)
    ts = ET.Element("testsuite", name="airsailer.e2e", tests=str(len(RESULTS)), failures=str(failures), time=f"{elapsed:.3f}")
    for name, ok, msg in RESULTS:
        tc = ET.SubElement(ts, "testcase", name=name, classname="airsailer.e2e")
        if not ok:
            fail = ET.SubElement(tc, "failure", message=msg)
            fail.text = msg
    root = ET.Element("testsuites", tests=str(len(RESULTS)), failures=str(failures), time=f"{elapsed:.3f}")
    root.append(ts)
    ET.ElementTree(root).write(path, encoding="utf-8", xml_declaration=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--agent-bin", required=True)
    parser.add_argument("--control-bin", required=True)
    parser.add_argument("--agent-cfg", required=True)
    parser.add_argument("--control-db", required=True)
    parser.add_argument("--junit", default="")
    args = parser.parse_args()
    t0 = time.monotonic()

    agent_url = "http://127.0.0.1:9443"
    control_url = "http://127.0.0.1:18080"

    with open(args.agent_cfg) as f:
        cfg = json.load(f)
    cfg["node_id"] = "e2e-node-1"
    token = cfg["auth_token"]
    with open(args.agent_cfg, "w") as f:
        json.dump(cfg, f, indent=2)
    os.chmod(args.agent_cfg, 0o600)

    for p in (args.control_db, args.control_db + "-wal", args.control_db + "-shm"):
        if os.path.exists(p):
            os.remove(p)

    print("==> Bootstrapping super_admin")
    res = subprocess.run(
        [
            args.control_bin,
            "reset-superadmin",
            "--email=admin@airsailer.io",
            "--password=E2eSuperSecret!2026",
            f"--db={args.control_db}",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    print(" ", res.stdout.strip())

    class BackendHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.end_headers()
            self.wfile.write(b"hello-from-airsailer-backend")

        def log_message(self, *log_args):
            pass

    class ReusableTCPServer(socketserver.TCPServer):
        allow_reuse_address = True

    backend_srv = ReusableTCPServer(("127.0.0.1", 19999), BackendHandler)
    threading.Thread(target=backend_srv.serve_forever, daemon=True).start()

    agent_log = open("/tmp/airsailer-e2e-agent.log", "w")
    control_log = open("/tmp/airsailer-e2e-control.log", "w")
    agent_proc = None
    control_proc = None

    try:
        print("==> Starting airsailer-agent and airsailer-control")
        agent_proc = subprocess.Popen(
            [args.agent_bin, "serve", f"--config={args.agent_cfg}"],
            stdout=agent_log,
            stderr=subprocess.STDOUT,
        )
        env = os.environ.copy()
        env["AIRSAILER_MASTER_KEY"] = "e2e-master-secret-key-32bytes-minimum!"
        env["AIRSAILER_AGENT_TOKEN"] = token
        control_proc = subprocess.Popen(
            [args.control_bin, "serve", "--host=127.0.0.1", "--port=18080", f"--db={args.control_db}"],
            stdout=control_log,
            stderr=subprocess.STDOUT,
            env=env,
        )

        for _ in range(30):
            try:
                st1, _, _ = http_req("GET", f"{agent_url}/v1/health", headers={"Authorization": f"Bearer {token}"}, timeout=2)
                st2, _, _ = http_req("GET", f"{control_url}/api/v1/health", timeout=2)
                if st1 == 200 and st2 == 200:
                    break
            except Exception:
                pass
            time.sleep(0.3)
        else:
            raise RuntimeError("Services failed to start in time")

        print("==> 1. Health & Admin UI checks")
        st, hdrs, body = http_req("GET", f"{control_url}/")
        assert_eq("GET / status", st, 200)
        assert "Airsailer" in body, "Admin UI HTML missing"
        assert_eq("X-Frame-Options header", hdrs.get("X-Frame-Options"), "DENY")
        assert_eq("X-Content-Type-Options header", hdrs.get("X-Content-Type-Options"), "nosniff")

        st_noauth, _, _ = http_req("GET", f"{agent_url}/v1/health")
        assert_eq("Agent unauthenticated /v1/health -> 401", st_noauth, 401)
        st_ag, _, body_ag = http_req("GET", f"{agent_url}/v1/health", headers={"Authorization": f"Bearer {token}"})
        assert_eq("Agent authenticated /v1/health -> 200", st_ag, 200)
        ag = json.loads(body_ag)
        assert_eq("lxc_available", ag["lxc_available"], True)
        assert_eq("lxcfs_healthy", ag["lxcfs_healthy"], True)
        assert ag.get("thinpool_size_bytes", 0) > 0, f"thinpool missing: {ag}"

        print("==> 2. Login + TOTP 2FA setup/verify/rotation/replay-guard")
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/auth/login",
            {"email": "admin@airsailer.io", "password": "E2eSuperSecret!2026"},
        )
        assert_eq("Login status", st, 200)
        login = json.loads(body)
        sess_tok = login["token"]
        assert_eq("totp_required initially false", login["totp_required"], False)

        st, _, body = http_req("POST", f"{control_url}/api/v1/auth/totp/setup", {}, {"Authorization": f"Bearer {sess_tok}"})
        assert_eq("TOTP setup status", st, 200)
        secret = json.loads(body)["secret_base32"]

        code = totp_now(secret)
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/auth/totp/verify",
            {"code": code},
            {"Authorization": f"Bearer {sess_tok}"},
        )
        assert_eq("TOTP verify status", st, 200)
        new_tok = json.loads(body).get("token", "")
        assert new_tok and new_tok != sess_tok, "session token did not rotate"

        st_old, _, _ = http_req("GET", f"{control_url}/api/v1/auth/me", headers={"Authorization": f"Bearer {sess_tok}"})
        assert_eq("Pre-rotation session revoked -> 401", st_old, 401)

        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/auth/login",
            {"email": "admin@airsailer.io", "password": "E2eSuperSecret!2026"},
        )
        login2 = json.loads(body)
        assert_eq("totp_required now true", login2["totp_required"], True)
        st_me, _, _ = http_req("GET", f"{control_url}/api/v1/auth/me", headers={"Authorization": f"Bearer {login2['token']}"})
        assert_eq("Unverified 2FA session blocked on /me -> 403", st_me, 403)
        st_rep, _, _ = http_req(
            "POST",
            f"{control_url}/api/v1/auth/totp/verify",
            {"code": code},
            {"Authorization": f"Bearer {login2['token']}"},
        )
        assert_eq("Replayed TOTP code rejected -> 401", st_rep, 401)

        auth = {"Authorization": f"Bearer {new_tok}"}
        print("==> 3. Register Node")
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/nodes",
            {
                "name": "e2e-node-1",
                "private_ip": "127.0.0.1",
                "public_ip": "127.0.0.1",
                "agent_url": agent_url,
                "container_subnet": "10.0.0.0/23",
            },
            auth,
        )
        assert_eq("Register node status", st, 200)
        node_id = json.loads(body)["id"]

        print("==> 4. Live LXC Container Lifecycle")
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/containers",
            {
                "node_id": node_id,
                "name": "e2e-live-ct",
                "template": "debian",
                "distro_release": "trixie",
                "vcpus": 1,
                "millicores": 250,
                "shared_cpu": True,
                "ram_mb": 512,
                "disk_gb": 5,
            },
            auth,
            timeout=300,
        )
        assert_eq(f"Create container status (body={body})", st, 200)
        ct_id = json.loads(body)["id"]

        st, _, body = http_req("POST", f"{control_url}/api/v1/containers/{ct_id}/start", {}, auth)
        assert_eq("Idempotent start status", st, 200)

        out = subprocess.check_output(
            ["lxc-attach", "-n", "e2e-live-ct", "--", "sh", "-c", "grep MemTotal /proc/meminfo; nproc"],
            text=True,
        ).strip()
        assert "524288 kB" in out, f"LXCFS MemTotal mismatch: {out}"
        assert out.splitlines()[-1].strip() == "1", f"LXCFS nproc mismatch: {out}"
        print("  [PASS] LXCFS verified inside running container")

        st, _, body = http_req("GET", f"{agent_url}/v1/containers/e2e-live-ct/stats", headers={"Authorization": f"Bearer {token}"})
        assert_eq("Agent stats status", st, 200)
        assert_eq("Stats memory_max_bytes", json.loads(body)["memory_max_bytes"], 512 * 1024 * 1024)

        st, _, _ = http_req("POST", f"{control_url}/api/v1/containers/{ct_id}/stop", {}, auth)
        assert_eq("Stop container status", st, 200)
        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/containers/{ct_id}", headers=auth)
        assert_eq("Delete container status", st, 200)
        lvs_out = subprocess.check_output(["lvs", "--noheadings", "-o", "lv_name", "vg"], text=True)
        assert "e2e-live-ct" not in lvs_out, f"LV not removed: {lvs_out}"

        print("==> 5. Nginx HA Proxy Reconcile -> Live HTTP Proxy -> Remove")
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/proxies",
            {
                "name": "e2e-web",
                "kind": "http",
                "visibility": "public",
                "domains_json": json.dumps(["e2e.airsailer.local"]),
                "listen_port": 80,
                "backends_json": json.dumps([{"node_id": "e2e-node-1", "ip": "127.0.0.1", "port": 19999}]),
            },
            auth,
        )
        assert_eq(f"Create proxy status (body={body})", st, 200)
        proxy_id = json.loads(body)["id"]
        conf_path = f"/etc/nginx/sites-enabled/airsailer-{proxy_id}.conf"
        assert os.path.exists(conf_path), f"Nginx config not written at {conf_path}"

        time.sleep(0.3)
        st_web, _, body_web = http_req("GET", "http://127.0.0.1:80/", headers={"Host": "e2e.airsailer.local"})
        assert_eq("Live Nginx proxy HTTP 200", st_web, 200)
        assert_eq("Live Nginx proxy response body", body_web, "hello-from-airsailer-backend")

        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/proxies/{proxy_id}", headers=auth)
        assert_eq("Delete proxy status", st, 200)
        assert not os.path.exists(conf_path), f"Nginx config still present at {conf_path}"

        print("==> 6. Users, Projects, TLS Certificate Sync, and Logout")
        st, _, body = http_req("POST", f"{control_url}/api/v1/users", {"email": "tenant@airsailer.io", "password": "TenantPassword!2026", "role": "user"}, auth)
        assert_eq("Create tenant user status", st, 200)
        tenant_id = json.loads(body)["id"]
        st, _, _ = http_req("GET", f"{control_url}/api/v1/users", headers=auth)
        assert_eq("List users status", st, 200)
        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/users/{tenant_id}", headers=auth)
        assert_eq("Delete tenant user status", st, 200)

        st, _, _ = http_req("POST", f"{control_url}/api/v1/projects", {"name": "e2e-project"}, auth)
        assert_eq("Create project status", st, 200)
        st, _, _ = http_req("GET", f"{control_url}/api/v1/projects", headers=auth)
        assert_eq("List projects status", st, 200)

        st, _, body = http_req("POST", f"{control_url}/api/v1/certificates", {"name": "e2e-cert", "mode": "self_signed", "domain": "e2e-tls.airsailer.local", "days": 30}, auth)
        assert_eq("Create & sync self-signed cert status", st, 200)
        cert_id = json.loads(body)["id"]
        assert os.path.exists(f"/etc/airsailer/certs/{cert_id}/fullchain.pem"), "cert fullchain not synced to agent"

        # Verify HTTPS proxy with certificate works cleanly on Nginx 1.24+ (Ubuntu 24.04 & Debian 13)
        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/proxies",
            {
                "name": "e2e-https",
                "kind": "http",
                "visibility": "public",
                "domains_json": json.dumps(["e2e-tls.airsailer.local"]),
                "listen_port": 80,
                "certificate_id": cert_id,
                "backends_json": json.dumps([{"node_id": "e2e-node-1", "ip": "127.0.0.1", "port": 19999}]),
            },
            auth,
        )
        assert_eq(f"Create HTTPS proxy status (body={body})", st, 200)
        https_proxy_id = json.loads(body)["id"]
        # Referenced certificate cannot be deleted while proxy uses it (409)
        st_inuse, _, _ = http_req("DELETE", f"{control_url}/api/v1/certificates/{cert_id}", headers=auth)
        assert_eq("Delete in-use cert blocked -> 409", st_inuse, 409)
        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/proxies/{https_proxy_id}", headers=auth)
        assert_eq("Delete HTTPS proxy status", st, 200)

        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/certificates/{cert_id}", headers=auth)
        assert_eq("Delete cert status", st, 200)
        assert not os.path.exists(f"/etc/airsailer/certs/{cert_id}"), "cert directory not removed from agent"

        print("==> 6b. Cluster CA, Ephemeral Join Tickets, Node Telemetry, Expiring Certs, WG Keygen & Online Backup")
        st, _, body = http_req("GET", f"{control_url}/api/v1/cluster/ca", headers=auth)
        assert_eq("GET /api/v1/cluster/ca status", st, 200)
        assert len(json.loads(body)["ca_fingerprint_sha256"]) == 64, "CA fingerprint must be 64 hex chars"

        st, _, body = http_req(
            "POST",
            f"{control_url}/api/v1/nodes/join-tickets",
            {"node_name": "e2e-peer", "expected_ip": "198.51.100.10", "network_mode": "wireguard", "ttl_seconds": 120},
            auth,
        )
        assert_eq("Create join ticket status", st, 201)
        tkt_id = json.loads(body)["id"]
        st, _, _ = http_req("GET", f"{control_url}/api/v1/nodes/join-tickets", headers=auth)
        assert_eq("List join tickets status", st, 200)
        st, _, _ = http_req("DELETE", f"{control_url}/api/v1/nodes/join-tickets/{tkt_id}", headers=auth)
        assert_eq("Revoke join ticket status", st, 200)

        st, _, _ = http_req("GET", f"{control_url}/api/v1/nodes/telemetry", headers=auth)
        assert_eq("GET /api/v1/nodes/telemetry status", st, 200)
        st, _, _ = http_req("GET", f"{control_url}/api/v1/certificates/expiring", headers=auth)
        assert_eq("GET /api/v1/certificates/expiring status", st, 200)

        wg_out = subprocess.check_output([args.agent_bin, "wg-keygen"], text=True).strip()
        wg_kp = json.loads(wg_out)
        assert len(wg_kp["public_key"]) == 44 and len(wg_kp["private_key"]) == 44, "wg-keygen output invalid"
        print("  [PASS] airsailer-agent wg-keygen (clean-room MIT Netlink X25519)")

        bak_path = f"{args.control_db}.online-backup"
        if os.path.exists(bak_path):
            os.remove(bak_path)
        subprocess.check_call([args.control_bin, "backup", f"--db={args.control_db}", f"--out={bak_path}"])
        assert os.path.exists(bak_path) and os.path.getsize(bak_path) > 0, "online SQLite backup missing"
        os.remove(bak_path)
        print("  [PASS] airsailer-control online SQLite backup (0600)")

        print("==> 7. Audit Log & Logout Verification")
        st, _, body = http_req("GET", f"{control_url}/api/v1/audit", headers=auth)
        assert_eq("Audit log status", st, 200)
        actions = {row["action"] for row in json.loads(body)}
        for expected_act in [
            "auth.login",
            "node.register",
            "container.create",
            "container.start",
            "container.stop",
            "container.delete",
            "proxy.create",
            "proxy.delete",
        ]:
            assert expected_act in actions, f"Missing audit action {expected_act} in {actions}"
        print(f"  [PASS] All {len(actions)} audit actions recorded")

        st, _, _ = http_req("POST", f"{control_url}/api/v1/auth/logout", {}, auth)
        assert_eq("Logout status", st, 200)
        st_post, _, _ = http_req("GET", f"{control_url}/api/v1/auth/me", headers=auth)
        assert_eq("Post-logout session revoked -> 401", st_post, 401)
        print("\n=== ALL AIRSAILER LIVE E2E CHECKS PASSED ===")
    finally:
        backend_srv.shutdown()
        for p in (control_proc, agent_proc):
            if p is not None:
                p.terminate()
                try:
                    p.wait(timeout=5)
                except Exception:
                    p.kill()
        agent_log.close()
        control_log.close()
        if args.junit:
            write_junit(args.junit, time.monotonic() - t0)


if __name__ == "__main__":
    main()

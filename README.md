# Airsailer

Multi-node LXC cloud orchestrator (IaaS-first, PaaS-ready) written in [Avant](https://github.com/avant-lang/avant), embedding [Sail Containers](https://github.com/airsailer/sail-containers) for bare-metal LXC 7.0 + LXCFS 7.0 + LVM thin-pool container management.

## Architecture

- **`airsailer-agent`** (`agent/`): Single compiled Avant binary running on each host node. Embeds `sail-containers`, provides an idempotent check-and-converge `setup` CLI (`local` and `production` modes), an init-system-agnostic Route/NAT reconciler (`net_reconciler.av`), a declarative Nginx HTTP(S) & TCP (`stream`) same-host-first HA proxy + TLS + targeted ACME HTTP-01 reconciler (`nginx_reconciler.av`), and periodic container `fstrim`.
- **`airsailer-control`** (`control/`): Multi-node control plane backed by SQLite (WAL mode) with a multi-tenant-ready schema (`users` with `super_admin` / `admin` / `user` roles + `reset-superadmin` CLI recovery, `accounts` (`personal` / `organization`), transparent default `projects`, `nodes`, `containers` with IP conflict validation and optional `owner_service_id` for PaaS workloads, `certificates`, and `proxies`), AES-256-GCM secret encryption at rest, `bcrypt`, and RFC 6238 TOTP 2FA.

## Commands

```bash
# Node setup (idempotent — skips steps already in desired state)
airsailer-agent setup --mode=local
airsailer-agent setup --mode=production --vg=vg --thinpool=airsailer --10g

# Join a node to a cluster (zero-trust ephemeral IP-whitelisted join + CA SHA-256 pinning)
airsailer-agent join --control=https://<control-ip>:9444 --token=<join-token> --ca-sha256=<ca-fp>

# WireGuard mesh management via clean-room MIT Linux Netlink wrapper (zero wireguard-tools dependency)
airsailer-agent wg-keygen
airsailer-agent wg-up --spec=/etc/airsailer/wg-mesh.json
airsailer-agent wg-status --ifname=wg-airsailer

# Start node agent (loopback HTTP or native mTLS on port 9443 when tls_cert_path/tls_key_path/tls_ca_path are configured)
airsailer-agent serve --config=/etc/airsailer/agent.json

# Run safe fstrim across running containers
airsailer-agent trim --config=/etc/airsailer/agent.json

# Control plane, online SQLite backup, & super-admin contingency recovery
airsailer-control reset-superadmin --email=admin@example.com --password=ChangeMe123!
airsailer-control backup --db=/var/lib/airsailer/control.db --out=/var/backups/airsailer-control.db
airsailer-control serve --host=127.0.0.1 --port=8080 --db=/var/lib/airsailer/control.db --mtls-dir=/var/lib/airsailer/control/pki --join-host=<control-ip> --join-port=9444 --join-firewall --heartbeat-sec=30
```

## Testing

```bash
avant test
```

## License

MIT — see [LICENSE](LICENSE).

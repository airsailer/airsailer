# Airsailer

Multi-node LXC cloud orchestrator (IaaS-first, PaaS-ready) written in [Avant](https://github.com/avant-lang/avant), embedding [Sail Containers](https://github.com/airsailer/sail-containers) for bare-metal LXC 7.0 + LXCFS 7.0 + LVM thin-pool container management.

## Architecture

- **`airsailer-agent`** (`agent/`): Single compiled Avant binary running on each host node. Embeds `sail-containers`, provides an idempotent check-and-converge `setup` CLI (`local` and `production` modes), an init-system-agnostic Route/NAT reconciler (`net_reconciler.av`), a declarative Nginx HTTP(S) & TCP (`stream`) same-host-first HA proxy + TLS + targeted ACME HTTP-01 reconciler (`nginx_reconciler.av`), clean-room Linux Netlink WireGuard mesh management, and periodic container `fstrim`.
- **`airsailer-control`** (`control/`): Multi-node control plane backed by SQLite (WAL mode) with a multi-tenant-ready schema (`users` with `super_admin` / `admin` / `user` roles + `reset-superadmin` CLI recovery, `accounts` (`personal` / `organization`), transparent default `projects`, `nodes`, `containers` with IP conflict validation and optional `owner_service_id` for PaaS workloads, `certificates`, `proxies`, `dns_zones` / `dns_records`, and `services`), AES-256-GCM secret encryption at rest, `bcrypt`, RFC 6238 TOTP 2FA, an embedded Alumna ShadCN Web UI, an optional NSD authoritative DNS manager, and a declarative TOML PaaS recipe engine.
- **`airsailer-tether`** (`tether/`): Zero-trust mTLS workstation CLI that enrolls against `airsailer-control` with Cluster CA SHA-256 pinning and exposes the Admin Web UI locally (`http://127.0.0.1:8080`) without opening port 8080 to the public internet or requiring SSH access.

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
airsailer-control serve --host=127.0.0.1 --port=8080 --db=/var/lib/airsailer/control.db --mtls-dir=/var/lib/airsailer/control/pki --join-host=<control-ip> --join-port=9444 --join-firewall --tether-host=<control-ip> --tether-port=9445 --heartbeat-sec=30

# Zero-trust workstation access to the Admin Web UI
airsailer-tether enroll --control=https://<control-ip>:9444 --token=<tether-token> --ca-sha256=<ca-fp>
airsailer-tether ui --listen=127.0.0.1:8080
airsailer-tether status
```

---

## Documentation Index

1. [Installation & Setup Modes](#installation--setup-modes)
   - [APT Repository](#apt-repository)
   - [Local vs. Production Modes](#local-vs-production-modes)
   - [Interactive Setup Wizard](#interactive-setup-wizard)
2. [Cluster Management & Zero-Trust Node Joining](#cluster-management--zero-trust-node-joining)
   - [Internal Cluster CA & Native mTLS](#internal-cluster-ca--native-mtls)
   - [Ephemeral IP-Whitelisted Join Tickets](#ephemeral-ip-whitelisted-join-tickets)
   - [Node Telemetry & Certificate Revocation](#node-telemetry--certificate-revocation)
3. [Hybrid Networking & Project Isolation](#hybrid-networking--project-isolation)
   - [Pure-LAN, Pure-WireGuard, and Hybrid Clusters](#pure-lan-pure-wireguard-and-hybrid-clusters)
   - [Per-Project nftables Isolation](#per-project-nftables-isolation)
4. [Computing (LXC Containers & Online Operations)](#computing-lxc-containers--online-operations)
   - [Zero-Overprovisioning & Fractional Shared CPU](#zero-overprovisioning--fractional-shared-cpu)
   - [Online Resize, Thin-Snapshot Cloning, & Live Stats](#online-resize-thin-snapshot-cloning--live-stats)
5. [Applications (HA Proxies, TLS, & ACME)](#applications-ha-proxies-tls--acme)
   - [Same-Host-First Nginx HTTP(S) & TCP Proxies](#same-host-first-nginx-https--tcp-proxies)
   - [TLS Certificates & Targeted ACME Renewal](#tls-certificates--targeted-acme-renewal)
6. [Managed DNS (Optional NSD Backend)](#managed-dns-optional-nsd-backend)
   - [Zones, RFC 1035 Validation, & Auto-Managed Records](#zones-rfc-1035-validation--auto-managed-records)
   - [Zero-Config Local ACME DNS-01](#zero-config-local-acme-dns-01)
7. [PaaS Recipe Engine & Managed Services](#paas-recipe-engine--managed-services)
   - [Declarative Rule Hierarchy & Curated Catalog](#declarative-rule-hierarchy--curated-catalog)
   - [Custom TOML Recipes](#custom-toml-recipes)
8. [Multi-Tenancy, Accounts, Organizations, & RBAC](#multi-tenancy-accounts-organizations--rbac)
   - [Platform Roles & Admin-Provisioned Accounts](#platform-roles--admin-provisioned-accounts)
   - [Organizations, Projects, & Membership Roles](#organizations-projects--membership-roles)
   - [Reserved Identifiers](#reserved-identifiers)
9. [Zero-Trust Admin Access (`airsailer-tether`)](#zero-trust-admin-access-airsailer-tether)
10. [Security Model & Backup Operations](#security-model--backup-operations)
11. [REST API Reference](#rest-api-reference)
12. [Testing & Development](#testing--development)
13. [License](#license)

---

## Installation & Setup Modes

### APT Repository

Official Debian packages for `linux-x86_64` are published to `https://repo.airsailer.io`:

- **`airsailer-agent`**: Host daemon, LXC/LXCFS/LVM setup CLI, WireGuard Netlink manager, and Nginx proxy reconciler.
- **`airsailer-control`**: Control plane server, embedded Alumna ShadCN Web UI, SQLite WAL database, and Cluster CA.
- **`airsailer`**: Meta-package installing both `airsailer-agent` and `airsailer-control` for single-node or control-plus-compute deployments.

### Local vs. Production Modes

Airsailer adapts its storage and container networking defaults based on the chosen environment while keeping the same CLI and API surface:

| Setting | `--mode=local` (Development) | `--mode=production` (Bare Metal) |
| --- | --- | --- |
| **Storage Backend** | `dir` (directory-backed rootfs) | `lvm_thin` (LVM2 thin-provisioning pool) |
| **Container Networking** | `veth` routed with automatic route/NAT reconciliation | `ipvlan` L3S + `l2proxy` |
| **Host Kernel Tuning** | Standard | Optional `--10g` sysctl profile for 10 Gbps NICs |

Every setup step is **idempotent**: if an LVM volume group, thin-pool, sysctl setting, or directory is already in the desired state, `airsailer-agent setup` records it as `already_ok` and moves cleanly to the next step without destructive changes.

### Interactive Setup Wizard

Running `airsailer-agent setup` without `--non-interactive` launches an interactive wizard that starts with a quick-setup default for `local` or `production` mode and offers a custom step-by-step path for overriding volume group names, thin-pool sizes, network modes, and 10G tuning.

---

## Cluster Management & Zero-Trust Node Joining

### Internal Cluster CA & Native mTLS

When `airsailer-control` starts with `--mtls-dir`, it automatically initializes an internal ECDSA P-256 Certificate Authority (`ca.crt`, `ca.key` with `0600` permissions) and computes its pinned SHA-256 fingerprint. All control-to-agent RPCs run over **native TLS 1.3 mTLS** on port `9443` with mutual client certificate verification and per-node revocation checks.

### Ephemeral IP-Whitelisted Join Tickets

Airsailer clusters operate in strict **whitelist-only join mode**. Port `9444` is closed by default and only opened temporarily for a single source IP when an administrator explicitly issues a join ticket:

1. An admin creates a ticket via the Web UI (`Cluster → Nodes → + Join Node`) or `POST /api/v1/nodes/join-tickets` specifying `node_name`, `expected_ip`, `network_mode` (`wireguard` or `lan`), and `ttl_seconds`.
2. `airsailer-control` installs an isolated `nftables` rule permitting **only** `expected_ip` to reach TCP port `9444`, allocates a unique WireGuard IP (in `wireguard` mode) and a unique non-overlapping container subnet (`10.100.<idx>.0/24`), and returns a single-use `airsailer-agent join` command with the pinned `--ca-sha256` fingerprint.
3. On the new host, `airsailer-agent join` verifies the control plane's CA fingerprint, submits its CSR and WireGuard public key, receives its signed node certificate and mesh configuration, and immediately closes the ticket. The `nftables` allow rule is removed upon join completion, expiration, or manual revocation.

### Node Telemetry & Certificate Revocation

A background heartbeat loop polls every registered node over mTLS on `--heartbeat-sec` intervals, tracking node online/offline state, LXCFS health, CPU/RAM totals, and LVM thin-pool data/metadata usage (raising `warning` and `critical` alerts before thin-pool exhaustion). Compromised or decommissioned nodes can be immediately cut off via `POST /api/v1/nodes/:id/revoke-cert` or the Web UI, blocking all further RPCs instantaneously.

---

## Hybrid Networking & Project Isolation

### Pure-LAN, Pure-WireGuard, and Hybrid Clusters

Airsailer supports three cluster networking topologies seamlessly through per-node `lan_group` and `lan_ip` attributes (`POST /api/v1/nodes/:id/lan-group`, `GET /api/v1/nodes/:id/topology`):

- **Pure Dedicated LAN:** Nodes sharing the same `lan_group` (for example, `rack-1`) with valid `lan_ip` addresses communicate over direct physical L3 routes (`ip route replace <peer-subnet> via <peer-lan-ip>`) with zero WireGuard overhead.
- **Pure WireGuard Mesh:** Nodes without a shared physical LAN automatically form a full-mesh encrypted tunnel (`wg-airsailer`, UDP `51820`) configured directly through Airsailer's clean-room MIT Linux Netlink wrapper (`libnl` / `GENL` — zero `wireguard-tools` dependency).
- **Hybrid Multi-Rack / Multi-DC:** Nodes in the same `lan_group` route directly over their physical private NIC while simultaneously peering over WireGuard with remote nodes in other racks or datacenters. Every node receives a globally unique `10.100.<idx>.0/24` container subnet regardless of mode.

### Per-Project nftables Isolation

Each node maintains an isolated `inet airsailer_isolation` `nftables` table derived from active container placements:

- Containers in the **same project** can communicate freely, both intra-node and across nodes (over LAN or WireGuard).
- Containers in **different projects** are strictly dropped by default (both IPv4 and IPv6 ULA), preventing lateral movement even when co-located on the same physical host.
- Explicit cross-project links can be whitelisted per policy without opening unrelated traffic, and `conntrack` entries are flushed on policy reconciliation.

---

## Computing (LXC Containers & Online Operations)

### Zero-Overprovisioning & Fractional Shared CPU

Memory and dedicated CPU cores are strictly accounted with **zero overprovisioning** and exposed accurately inside containers via **LXCFS 7.0** (`/proc/cpuinfo`, `/proc/meminfo`, `/proc/uptime`):

- **Dedicated plans (`1`, `2`, `4+` exclusive vCPUs):** Pinned exclusively to dedicated host cores; never shared with other tenants.
- **Fractional shared plans (`0.25` shared, `2×0.25` shared):** Supported specifically for entry-level workloads using cgroup2 `cpu.max` quotas (`millicores`), keeping dedicated-core containers completely isolated from shared pools.

### Online Resize, Thin-Snapshot Cloning, & Live Stats

- **Online Disk & RAM Resize (`POST /api/v1/containers/:id/resize`):** Grows LVM thin volumes and ext4 filesystems online (`EXT4_IOC_RESIZE_FS`) and updates cgroup2 `memory.max` limits with zero container downtime.
- **Instant Thin-Snapshot Cloning (`POST /api/v1/containers/:id/clone`):** Creates copy-on-write LVM thin snapshots with sanitized network configuration.
- **Live Cgroup2 Stats (`GET /api/v1/containers/:id/stats`):** Streams real-time memory usage, limits, and PID counts from the host agent.
- **Safe `fstrim` (`airsailer-agent trim`):** Reclaims freed blocks back to the LVM thin-pool across running containers.

---

## Applications (HA Proxies, TLS, & ACME)

### Same-Host-First Nginx HTTP(S) & TCP Proxies

Proxies (`POST /api/v1/proxies`) support both **HTTP(S)** (`http` with domain routing and wildcard matching) and **TCP Stream** (`tcp`) workloads, with `public` or `private` visibility. When `airsailer-control` reconciles a proxy across cluster nodes, each node's `airsailer-agent` generates a **same-host-first** Nginx upstream configuration that prefers local container backends on the same node and automatically falls back to remote node backends over LAN/WireGuard for high availability. Configs are validated with `nginx -t` before atomic reload.

### TLS Certificates & Targeted ACME Renewal

- **Supported modes:** ECDSA self-signed certificates, Cloudflare Origin certificate imports (private keys encrypted at rest with AES-256-GCM bound to project AAD), ACME HTTP-01, and ACME DNS-01.
- **Targeted HTTP-01 Challenge Sync:** For domains managed externally, `.well-known/acme-challenge/` tokens are pushed **only** to the specific nodes hosting that domain's proxy and cleaned up immediately after validation.
- **Automatic Renewal Loop:** Expiring ACME certificates are automatically detected, renewed, and rolled out with rollback protection if any target node fails fanout.

---

## Managed DNS (Optional NSD Backend)

### Zones, RFC 1035 Validation, & Auto-Managed Records

Airsailer includes an optional authoritative DNS subsystem backed by **NSD** (BSD-3-Clause) with full REST API and Web UI support (`Infrastructure → DNS`):

- **Strict RFC 1035 Rendering:** Generates canonical zonefiles with automatic >255-byte `TXT` chunking (for DKIM/SPF/DMARC), validated `A`, `AAAA`, `CNAME`, `MX`, `SRV`, `CAA`, and `TXT` records, monotonic SOA serials, and case-insensitive domain uniqueness.
- **Safe Reloads:** Every zonefile is validated with `nsd-checkzone` before `nsd-control reload`.
- **Auto-Managed PaaS Records:** Records synchronized automatically for PaaS services are tagged with their owning `service_id` and protected against accidental manual deletion (`HTTP 409`), requiring either deleting the owning service or passing `?force=1`.

### Zero-Config Local ACME DNS-01

Zones hosted on Airsailer's local NSD provider integrate directly with the ACME engine (`local_nsd_dns_provider`), allowing automated wildcard (`*.example.com`) TLS certificate issuance and renewal without external DNS API keys.

---

## PaaS Recipe Engine & Managed Services

### Declarative Rule Hierarchy & Curated Catalog

Airsailer's PaaS layer compiles declarative recipes (`AtomicRule → CompositeRule → Recipe`) into concrete container specs, bootstrap rules, private/public HA proxy definitions, and connection strings (`GET /api/v1/recipes`, `POST /api/v1/recipes/plan`, `POST /api/v1/services`):

| Category | Built-In Recipes | Supported Topologies |
| --- | --- | --- |
| **Databases** | **MongoDB**, PostgreSQL, MariaDB | Single-node; **MongoDB 3-node PSS Replica Set** (`0400` keyfile, SCRAM-SHA-256, `w=majority`); PostgreSQL & MariaDB primary/replica |
| **Cache & Events** | **Valkey**, **Microsoft Garnet**, NATS.io, LavinMQ | Single-node; **Valkey 6-node (`3P/3R`) cluster**; **Garnet 6-node (`3P/3R`) cluster**; NATS 3-node cluster |
| **Object Storage** | **Garage S3** | Single-node; 3-node HA cluster |
| **Applications** | Avant, Node.js, PHP/Laravel | Single-node; multi-replica HA |

### Custom TOML Recipes

In addition to built-in recipes, users can submit custom declarative TOML manifests (parsed by Airsailer's pure-Avant TOML parser) specifying `[recipe]`, `[resources]`, and `[[rule]]` blocks (`apt_install`, `write_file`, `systemd_enable`, `exec_cmd`), validated for safe resource and port bounds before planning.

---

## Multi-Tenancy, Accounts, Organizations, & RBAC

### Platform Roles & Admin-Provisioned Accounts

Airsailer operates in **closed-signup mode** by default while being fully multi-tenant:

- **Three platform roles:** `super_admin`, `admin`, and `user`. The last `super_admin` is protected from self-deletion, secondary `admin`s cannot delete `super_admin`s, and `airsailer-control reset-superadmin` provides offline CLI recovery.
- **Admin-provisioned independent users:** Even without public sign-up enabled, a `super_admin` or `admin` can create completely separate user accounts via `Access & System → Users → + New User` or `POST /api/v1/users`. Each created user automatically receives their own isolated **personal account** and transparent **default project**, allowing them to log in, enable TOTP 2FA, and manage their own containers, proxies, TLS certificates, DNS zones, managed services, additional projects, and organizations with complete isolation from other tenants.

### Organizations, Projects, & Membership Roles

- **Organizations (`Access & System → Organizations`):** Any user can create organizations (`POST /api/v1/orgs`) and invite existing platform users with roles `owner`, `admin`, `billing`, or `member`. Only organization `owner`s (or platform admins) can grant, demote, or remove `owner` memberships, and the last organization `owner` cannot be demoted or removed.
- **Projects & Fine-Grained RBAC:** Projects isolate containers, proxies, certificates, DNS zones, and services. Project members (`POST /api/v1/projects/:id/members`) support `admin`, `developer`, and `viewer` roles: `viewer` has read-only access, `developer` can create and mutate workloads, and `admin` (along with org `owner`/`admin` and account owners) can manage membership.

### Reserved Identifiers

Reserved platform, system, and infrastructure names (`admin`, `superadmin`, `root`, `system`, `airsailer`, `ns1`–`ns4`, `api`, `localhost`, and normalized lookalikes such as `super-admin`, `r.o.o.t`, or `admin+tag@...`) are rejected across API and UI creation endpoints for users, organizations, projects, containers, and services. Offline CLI recovery (`airsailer-control reset-superadmin`) is explicitly exempt.

---

## Zero-Trust Admin Access (`airsailer-tether`)

`airsailer-tether` lets administrators access `airsailer-control`'s Web UI and API without exposing port `8080` to the internet or opening SSH tunnels:

1. Start `airsailer-control` with `--tether-host=<control-ip> --tether-port=9445` (in addition to `--join-host` / `--join-port=9444`).
2. Issue a single-use workstation enrollment ticket via `Access & System → Tether → + Enroll Tether Device` or `POST /api/v1/tether/tickets` with your workstation's public IP.
3. Run the printed `airsailer-tether enroll --control=https://<control-ip>:9444 --token=<token> --ca-sha256=<fp>` command on your workstation. It pins the Cluster CA, mints a client certificate (`0600` key) and a per-device 256-bit `X-Airsailer-Tether-Token`, and saves them under `~/.config/airsailer-tether`.
4. Run `airsailer-tether ui` and open `http://127.0.0.1:8080` in your browser. All traffic is forwarded over native mTLS to port `9445` with two-factor transport verification (Cluster CA mTLS + SQLite-verified device token for instant revocation and strict isolation from compute-node certificates).

---

## Security Model & Backup Operations

- **Authentication & Lockout:** Passwords hashed with `bcrypt`, mandatory-capable RFC 6238 TOTP 2FA with atomic replay protection and session token rotation upon verification, constant-time secret comparison, timing-equalized login failures, and persistent brute-force lockout (`HTTP 429`).
- **Encryption at Rest:** TLS private keys, TOTP secrets, and cluster CA keys encrypted with AES-256-GCM using authenticated associated data (AAD).
- **Web UI Hardening:** Embedded Alumna CSS + Alumna ShadCN SPA served with strict CSP (`default-src 'self'; script-src 'self'; frame-ancestors 'none'`), zero inline event handlers, `sessionStorage` bearer tokens, and `Cache-Control: no-store` on all API responses.
- **Online SQLite Backups:** `airsailer-control backup --db=... --out=...` uses SQLite's online backup API (`VACUUM INTO`) for consistent point-in-time snapshots without stopping the control plane.

---

## REST API Reference

All `/api/v1/*` endpoints (except `/api/v1/health` and `/api/v1/auth/login`) require `Authorization: Bearer <token>` and verified TOTP when 2FA is enabled.

| Group | Endpoints |
| --- | --- |
| **Auth & Account** | `GET /api/v1/health`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `POST /api/v1/auth/totp/setup`, `POST /api/v1/auth/totp/verify` |
| **Users & Audit (Admin)** | `GET/POST /api/v1/users`, `DELETE /api/v1/users/:id`, `GET /api/v1/audit` |
| **Organizations & Projects** | `GET/POST /api/v1/orgs`, `GET/POST /api/v1/orgs/:id/members`, `DELETE /api/v1/orgs/:id/members/:uid`, `GET/POST /api/v1/projects`, `POST /api/v1/projects/:id/members` |
| **Cluster & Topology (Admin)** | `GET /api/v1/cluster/ca`, `GET/POST /api/v1/nodes`, `GET /api/v1/nodes/telemetry`, `GET/POST /api/v1/nodes/join-tickets`, `DELETE /api/v1/nodes/join-tickets/:id`, `POST /api/v1/nodes/:id/revoke-cert`, `GET /api/v1/nodes/:id/topology`, `POST /api/v1/nodes/:id/lan-group` |
| **Tether Devices (Admin)** | `POST /api/v1/tether/tickets`, `GET /api/v1/tether/devices`, `DELETE /api/v1/tether/devices/:id` |
| **Computing (LXC)** | `GET/POST /api/v1/containers`, `POST /api/v1/containers/:id/{start,stop,restart,resize,clone}`, `GET /api/v1/containers/:id/stats`, `DELETE /api/v1/containers/:id` |
| **Applications & TLS** | `GET/POST /api/v1/proxies`, `DELETE /api/v1/proxies/:id`, `GET/POST /api/v1/certificates`, `GET /api/v1/certificates/expiring`, `DELETE /api/v1/certificates/:id` |
| **Managed DNS (NSD)** | `GET/POST /api/v1/dns/zones`, `DELETE /api/v1/dns/zones/:id`, `GET /api/v1/dns/zones/:id/zonefile`, `GET/POST /api/v1/dns/zones/:id/records`, `DELETE /api/v1/dns/zones/:id/records/:rid[?force=1]` |
| **PaaS Recipes & Services** | `GET /api/v1/recipes`, `POST /api/v1/recipes/plan`, `GET/POST /api/v1/services`, `DELETE /api/v1/services/:id` |

---

## Testing & Development

```bash
# Format & typecheck all binaries
avant format --check agent control tether tests
avant check agent/main.av control/main.av tether/main.av

# Run full unit & API test suite (13 suites)
avant test

# Build release baseline binaries
avant compile agent/main.av   build/airsailer-agent   --release --cpu=baseline
avant compile control/main.av build/airsailer-control --release --cpu=baseline
avant compile tether/main.av  build/airsailer-tether  --release --cpu=baseline
```

## License

MIT — see [LICENSE](LICENSE).

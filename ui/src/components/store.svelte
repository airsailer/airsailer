<script module>
// Shared Svelte 5 reactive state store, separated REST client, and SWR cache for Airsailer Control Plane.
import { redirect } from 'alumna';

const HAS_DOM = typeof window !== 'undefined' && typeof sessionStorage !== 'undefined';

function loadSavedToken() {
  if (!HAS_DOM) return '';
  return sessionStorage.getItem('as_token') || localStorage.getItem('as_token') || '';
}

function loadBootCache() {
  if (!HAS_DOM) return null;
  try {
    const raw = sessionStorage.getItem('as_boot_cache');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const _cached = loadBootCache();

function emptyData() {
  return {
    nodes: [],
    clusters: [],
    activeClusterId: '',
    plans: [],
    flexPricing: { cpu_cents_mo: 800, ram_gb_cents_mo: 400, ssd_gb_cents_mo: 20, hdd_gb_cents_mo: 5 },
    telemetry: [],
    tickets: [],
    ca: null,
    templates: [],
    computing: [],
    dns: [],
    dnsRecords: [],
    activeZoneId: '',
    adminDns: null,
    notifications: [],
    supportTickets: [],
    supportMessages: [],
    activeTicketId: '',
    smtp: null,
    applications: [],
    databases: [],
    cache: [],
    storage: [],
    recipes: [],
    certificates: [],
    expiring: [],
    tether: [],
    orgMembers: [],
    activeOrgId: '',
    users: [],
    staffRoles: [],
    audit: []
  };
}

export const store = $state({
  token: loadSavedToken(),
  rememberMe: HAS_DOM ? Boolean(localStorage.getItem('as_token')) : false,
  theme: HAS_DOM ? (localStorage.getItem('as_theme') === 'dark' ? 'dark' : 'light') : 'light',
  loginError: '',
  totpError: '',
  loading: false,
  me: _cached?.me || null,
  features: _cached?.features || {
    dns_enabled: false,
    dns_base_domain: 'ns.airsailer.io',
    support_enabled: false,
    show_pricing: true
  },
  projects: _cached?.projects || [],
  orgs: _cached?.orgs || [],
  activeProject: _cached?.activeProject || '',
  tab: 'computing',
  sidebarOpen: false,
  sidebarCollapsed: HAS_DOM ? localStorage.getItem('as_sidebar_collapsed') === '1' : false,
  toast: null,
  confirm: null, // { title, desc, confirmLabel, onConfirm }
  data: emptyData()
});

// Per-endpoint Stale-While-Revalidate (SWR) cache + in-flight deduplication.
const _swr = new Map();
const _inflight = new Map();
let _cacheGen = 0;
let _tabSeq = 0;

const CATALOG_PREFIXES = [
  '/api/v1/features',
  '/api/v1/recipes',
  '/api/v1/templates',
  '/api/v1/plans',
  '/api/v1/pricing/flexible',
  '/api/v1/clusters'
];

function isCatalogPath(path) {
  return CATALOG_PREFIXES.some(p => path.startsWith(p));
}

function invalidateAfterMutation(mutatedPath) {
  _cacheGen++;
  const touchesCatalog =
    mutatedPath.startsWith('/api/v1/templates') ||
    mutatedPath.startsWith('/api/v1/plans') ||
    mutatedPath.startsWith('/api/v1/pricing') ||
    mutatedPath.startsWith('/api/v1/clusters') ||
    mutatedPath.startsWith('/api/v1/admin/');
  if (touchesCatalog) {
    _swr.clear();
    return;
  }
  for (const key of Array.from(_swr.keys())) {
    if (!isCatalogPath(key)) _swr.delete(key);
  }
}

function ttlFor(path) {
  if (path.startsWith('/api/v1/features') || path.startsWith('/api/v1/recipes')) return 300_000;
  if (
    path.startsWith('/api/v1/templates') ||
    path.startsWith('/api/v1/plans') ||
    path.startsWith('/api/v1/pricing/flexible') ||
    path.startsWith('/api/v1/orgs') ||
    path.startsWith('/api/v1/clusters') ||
    path.startsWith('/api/v1/cluster/ca')
  ) return 60_000;
  if (path.startsWith('/api/v1/notifications')) return 30_000;
  return 15_000;
}

export function invalidateCache() {
  _cacheGen++;
  _swr.clear();
}

export function persistBootCache() {
  if (!HAS_DOM || !store.me) return;
  if (store.me.role) {
    if (store.rememberMe) localStorage.setItem('as_role', store.me.role);
    else sessionStorage.setItem('as_role', store.me.role);
  }
  try {
    sessionStorage.setItem('as_boot_cache', JSON.stringify({
      me: store.me,
      features: store.features,
      projects: store.projects,
      orgs: store.orgs,
      activeProject: store.activeProject
    }));
  } catch {}
}

export function applyTheme() {
  if (!HAS_DOM) return;
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(store.theme === 'light' ? 'light' : 'dark');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', store.theme === 'dark' ? 'oklch(0.145 0 0)' : 'oklch(1 0 0)');
  localStorage.setItem('as_theme', store.theme);
}

applyTheme();

export function toggleTheme() {
  store.theme = store.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
}

export function toggleSidebarCollapsed() {
  store.sidebarCollapsed = !store.sidebarCollapsed;
  if (HAS_DOM) localStorage.setItem('as_sidebar_collapsed', store.sidebarCollapsed ? '1' : '0');
}

export function setTotpPending(pending) {
  if (!HAS_DOM) return;
  if (pending) sessionStorage.setItem('as_totp_pending', '1');
  else sessionStorage.removeItem('as_totp_pending');
}

export function setToken(token, remember = false) {
  store.token = token || '';
  store.rememberMe = Boolean(remember);
  _cacheGen++;
  _tabSeq++;
  _swr.clear();
  _inflight.clear();
  _bootedToken = '';
  _bootedAt = 0;
  store.data = emptyData();
  if (!token) {
    store.projects = [];
    store.orgs = [];
    store.activeProject = '';
  }
  if (!HAS_DOM) return;
  sessionStorage.removeItem('as_token');
  localStorage.removeItem('as_token');
  sessionStorage.removeItem('as_role');
  localStorage.removeItem('as_role');
  sessionStorage.removeItem('as_boot_cache');
  if (token) {
    if (remember) localStorage.setItem('as_token', token);
    else sessionStorage.setItem('as_token', token);
  } else {
    sessionStorage.removeItem('as_totp_pending');
  }
}

export function tabForPath(p) {
  const path = String(p || '/servers');
  if (path === '/nodes') return 'nodes';
  if (path === '/admin/templates') return 'templates';
  if (path === '/admin/plans') return 'plans';
  if (path === '/admin/dns') return 'admin_dns';
  if (path === '/admin/ops' || path === '/admin/ips' || path === '/admin/backups' || path === '/admin/email' || path === '/admin/support') return 'admin_ops';
  if (path === '/admin/tether') return 'tether';
  if (path === '/admin/users') return 'users';
  if (path === '/admin/roles') return 'roles';
  if (path === '/admin/audit') return 'audit';
  if (path === '/dns' || path.startsWith('/dns/')) return 'dns';
  if (path === '/apps') return 'applications';
  if (path === '/databases') return 'databases';
  if (path === '/cache') return 'cache';
  if (path === '/storage') return 'storage';
  if (path === '/certificates') return 'certificates';
  if (path === '/support' || path.startsWith('/support/')) return 'support';
  if (path === '/orgs' || path.startsWith('/orgs/')) return 'orgs';
  if (path === '/profile') return 'profile';
  return 'computing';
}

export async function enterActAs(userId, email = '') {
  await api('POST', '/api/v1/auth/act-as', { user_id: userId });
  _cacheGen++;
  _swr.clear();
  store.activeProject = '';
  await boot(true);
  notify(email ? `Now viewing account: ${email}` : 'Switched to customer account');
}

export async function exitActAs() {
  await api('POST', '/api/v1/auth/act-as', { user_id: '' });
  _cacheGen++;
  _swr.clear();
  store.activeProject = '';
  await boot(true);
  notify('Returned to your own account');
}

export function isAdmin() {
  return Boolean(store.me && (store.me.role === 'super_admin' || store.me.role === 'admin'));
}

export function isStaff() {
  return isAdmin() || Boolean(store.me && store.me.staff_permissions && store.me.staff_permissions.trim().length > 0);
}

let _toastTimer = null;

export function notify(msg, isErr = false) {
  store.toast = { msg, isErr };
  if (_toastTimer) clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => {
    store.toast = null;
    _toastTimer = null;
  }, isErr ? 6000 : 4000);
}

export function clearToast() {
  if (_toastTimer) {
    clearTimeout(_toastTimer);
    _toastTimer = null;
  }
  store.toast = null;
}

export function openConfirm(title, desc, confirmLabel, onConfirm) {
  store.confirm = { title, desc, confirmLabel, onConfirm };
}

export function closeConfirm() {
  store.confirm = null;
}

export function fmtRam(mb) {
  const n = Number(mb) || 0;
  return n >= 1024 ? (n / 1024).toFixed(1) + ' GiB' : n + ' MiB';
}

export function fmtStorage(gb) {
  const n = Number(gb) || 0;
  return n >= 1024 ? (n / 1024).toFixed(1) + ' TiB' : n + ' GiB';
}

export function fmtUsd(cents) {
  const n = Number(cents) || 0;
  return '$' + (n / 100).toFixed(2);
}

export function pctOf(used, total) {
  const t = Number(total) || 0;
  if (t <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((Number(used) || 0) / t) * 100)));
}

export function pctBadgeClass(pct) {
  if (pct >= 85) return 'badge-destructive';
  if (pct >= 70) return 'badge-outline';
  return 'badge-secondary';
}

export function initials(email) {
  const s = String(email || 'AS').split('@')[0].replace(/[^A-Za-z0-9]/g, '');
  return (s.slice(0, 2) || 'AS').toUpperCase();
}

export async function copyText(text, label = 'Copied to clipboard') {
  try {
    await navigator.clipboard.writeText(String(text || ''));
    notify(label);
  } catch {
    notify('Copy failed — select and copy manually', true);
  }
}

export async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (store.token) headers['Authorization'] = 'Bearer ' + store.token;
  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  if (method !== 'GET') invalidateAfterMutation(path);
  return data;
}

export async function apiGet(path, opts = {}) {
  const key = path + '::' + (store.activeProject || '');
  const tok = store.token;
  const gen = _cacheGen;
  const now = Date.now();
  const ttl = ttlFor(path);
  const hit = !opts.force ? _swr.get(key) : null;
  if (hit) {
    const age = now - hit.ts;
    if (age < ttl) return hit.data;
    if (age < ttl * 4) {
      if (!hit.revalidating) {
        hit.revalidating = true;
        api('GET', path)
          .then(fresh => {
            if (tok === store.token && gen === _cacheGen) {
              _swr.set(key, { data: fresh, ts: Date.now(), revalidating: false });
              opts.onRefresh?.(fresh);
            }
          })
          .catch(() => { hit.revalidating = false; });
      }
      return hit.data;
    }
  }
  const inflightKey = tok + '::' + gen + '::' + key;
  if (!opts.force && _inflight.has(inflightKey)) {
    return _inflight.get(inflightKey);
  }
  const p = api('GET', path)
    .then(fresh => {
      if (tok === store.token && gen === _cacheGen) {
        _swr.set(key, { data: fresh, ts: Date.now(), revalidating: false });
      }
      return fresh;
    })
    .finally(() => {
      if (_inflight.get(inflightKey) === p) _inflight.delete(inflightKey);
    });
  _inflight.set(inflightKey, p);
  return p;
}

export async function ensureServerCatalogs() {
  const tok = store.token;
  const [tpls, plans, fp] = await Promise.all([
    apiGet('/api/v1/templates').catch(() => store.data.templates),
    apiGet('/api/v1/plans').catch(() => store.data.plans),
    apiGet('/api/v1/pricing/flexible').catch(() => store.data.flexPricing)
  ]);
  if (tok !== store.token) return;
  store.data.templates = tpls || [];
  store.data.plans = plans || [];
  store.data.flexPricing = fp || store.data.flexPricing;
}

let _bootPromise = null;
let _bootedToken = '';
let _bootedAt = 0;

export async function boot(force = false) {
  const tok = store.token;
  if (!tok) {
    redirect('/login');
    return;
  }
  if (!force && store.me && _bootedToken === tok && Date.now() - _bootedAt < 30_000) {
    return;
  }
  try {
    const [meRes, features, notifications, orgs] = await Promise.all([
      api('GET', '/api/v1/auth/me'),
      apiGet('/api/v1/features', { force }).catch(() => store.features),
      apiGet('/api/v1/notifications', { force }).catch(() => []),
      apiGet('/api/v1/orgs', { force }).catch(() => [])
    ]);
    if (tok !== store.token) return;
    store.me = meRes.user;
    store.features = features || store.features;
    store.data.notifications = notifications || [];
    store.projects = meRes.projects || [];
    store.orgs = orgs || [];
    if (!store.projects.some(p => p.id === store.activeProject)) {
      store.activeProject = store.projects.length ? store.projects[0].id : '';
    }
    _bootedToken = tok;
    _bootedAt = Date.now();
    persistBootCache();
  } catch (e) {
    if (tok !== store.token) return;
    if (String(e.message || '').includes('TOTP')) {
      setTotpPending(true);
      redirect('/totp');
      return;
    }
    setToken('', false);
    store.me = null;
    store.loginError = e.message || 'Session expired';
    redirect('/login');
  }
}

export function ensureBoot() {
  if (store.me && _bootedToken === store.token && Date.now() - _bootedAt < 30_000) {
    return Promise.resolve();
  }
  if (!_bootPromise) {
    _bootPromise = boot().finally(() => { _bootPromise = null; });
  }
  return _bootPromise;
}

export async function loadTab(tab, force = false, paramId = '') {
  const seq = ++_tabSeq;
  store.tab = tab;
  store.sidebarOpen = false;
  if (force) {
    _cacheGen++;
    _swr.clear();
  }
  if (!store.me) {
    await ensureBoot();
    if (!store.me || seq !== _tabSeq) return;
  }
  store.loading = true;
  const g = (p, onRefresh) => apiGet(p, {
    force,
    onRefresh: onRefresh ? (d) => { if (seq === _tabSeq) onRefresh(d); } : undefined
  });
  try {
    const admin = isAdmin();
    const pid = store.activeProject ? '?project_id=' + encodeURIComponent(store.activeProject) : '';
    if (tab === 'nodes') {
      const [nodes, telemetry, tickets, ca, clusters] = await Promise.all([
        g('/api/v1/nodes', d => { store.data.nodes = d || []; }),
        admin ? g('/api/v1/nodes/telemetry', d => { store.data.telemetry = d || []; }).catch(() => []) : Promise.resolve([]),
        admin ? g('/api/v1/nodes/join-tickets', d => { store.data.tickets = d || []; }).catch(() => []) : Promise.resolve([]),
        admin ? g('/api/v1/cluster/ca', d => { store.data.ca = d; }).catch(() => null) : Promise.resolve(null),
        g('/api/v1/clusters' + (admin ? '?all=1' : ''), d => { store.data.clusters = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data.nodes = nodes || [];
      store.data.telemetry = telemetry || [];
      store.data.tickets = tickets || [];
      store.data.ca = ca;
      store.data.clusters = clusters || [];
    } else if (tab === 'templates') {
      const tpls = await g('/api/v1/templates' + (admin ? '?all=1' : ''), d => { store.data.templates = d || []; });
      if (seq !== _tabSeq) return;
      store.data.templates = tpls || [];
    } else if (tab === 'plans') {
      const [plans, fp] = await Promise.all([
        g('/api/v1/plans' + (admin ? '?all=1' : ''), d => { store.data.plans = d || []; }),
        g('/api/v1/pricing/flexible', d => { if (d) store.data.flexPricing = d; }).catch(() => store.data.flexPricing)
      ]);
      if (seq !== _tabSeq) return;
      store.data.plans = plans || [];
      store.data.flexPricing = fp || store.data.flexPricing;
    } else if (tab === 'admin_dns') {
      const d = await g('/api/v1/admin/dns-service', v => { store.data.adminDns = v; });
      if (seq !== _tabSeq) return;
      store.data.adminDns = d;
    } else if (tab === 'admin_ops') {
      const [smtp, users, nodes] = await Promise.all([
        g('/api/v1/admin/smtp', d => { store.data.smtp = d; }).catch(() => null),
        g('/api/v1/users', d => { store.data.users = d || []; }).catch(() => []),
        g('/api/v1/nodes', d => { store.data.nodes = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data.smtp = smtp;
      store.data.users = users || [];
      store.data.nodes = nodes || [];
    } else if (tab === 'computing') {
      const [cts, nodes, clusters] = await Promise.all([
        g('/api/v1/containers', d => { store.data.computing = d || []; }),
        g('/api/v1/nodes', d => { store.data.nodes = d || []; }),
        g('/api/v1/clusters', d => { store.data.clusters = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data.computing = cts || [];
      store.data.nodes = nodes || [];
      store.data.clusters = clusters || [];
    } else if (tab === 'dns') {
      const zones = await g('/api/v1/dns/zones' + pid, d => { store.data.dns = d || []; });
      if (seq !== _tabSeq) return;
      store.data.dns = zones || [];
      if (paramId && store.data.dns.some(z => z.id === paramId)) {
        store.data.activeZoneId = paramId;
      } else if (store.data.activeZoneId && !store.data.dns.some(z => z.id === store.data.activeZoneId)) {
        store.data.activeZoneId = '';
      }
      if (!store.data.activeZoneId && store.data.dns.length) {
        store.data.activeZoneId = store.data.dns[0].id;
      }
      const recs = store.data.activeZoneId
        ? await g('/api/v1/dns/zones/' + encodeURIComponent(store.data.activeZoneId) + '/records', d => { store.data.dnsRecords = d || []; }).catch(() => [])
        : [];
      if (seq !== _tabSeq) return;
      store.data.dnsRecords = recs || [];
    } else if (tab === 'applications') {
      const [proxies, certs] = await Promise.all([
        g('/api/v1/proxies', d => { store.data.applications = d || []; }),
        g('/api/v1/certificates', d => { store.data.certificates = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data.applications = proxies || [];
      store.data.certificates = certs || [];
    } else if (tab === 'databases' || tab === 'cache' || tab === 'storage') {
      const cat = tab === 'databases' ? 'database' : (tab === 'cache' ? 'cache_events' : 'object_storage');
      const [svcs, recipes] = await Promise.all([
        g('/api/v1/services' + pid, d => { store.data[tab] = (d || []).filter(s => s.category === cat); }),
        g('/api/v1/recipes', d => { store.data.recipes = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data[tab] = (svcs || []).filter(s => s.category === cat);
      store.data.recipes = recipes || [];
    } else if (tab === 'certificates') {
      const [certs, exp] = await Promise.all([
        g('/api/v1/certificates', d => { store.data.certificates = d || []; }),
        admin ? g('/api/v1/certificates/expiring', d => { store.data.expiring = d || []; }).catch(() => []) : Promise.resolve([])
      ]);
      if (seq !== _tabSeq) return;
      store.data.certificates = certs || [];
      store.data.expiring = exp || [];
    } else if (tab === 'support') {
      const tks = await g('/api/v1/support/tickets?view=all', d => { store.data.supportTickets = d || []; });
      if (seq !== _tabSeq) return;
      store.data.supportTickets = tks || [];
      if (paramId && store.data.supportTickets.some(t => t.id === paramId)) {
        store.data.activeTicketId = paramId;
      } else if (store.data.activeTicketId && !store.data.supportTickets.some(t => t.id === store.data.activeTicketId)) {
        store.data.activeTicketId = '';
      }
      if (!store.data.activeTicketId && store.data.supportTickets.length) {
        store.data.activeTicketId = store.data.supportTickets[0].id;
      }
      const msgs = store.data.activeTicketId
        ? await g('/api/v1/support/tickets/' + encodeURIComponent(store.data.activeTicketId) + '/messages', d => { store.data.supportMessages = d || []; }).catch(() => [])
        : [];
      if (seq !== _tabSeq) return;
      store.data.supportMessages = msgs || [];
    } else if (tab === 'tether') {
      const devices = await g('/api/v1/tether/devices', d => { store.data.tether = d || []; });
      if (seq !== _tabSeq) return;
      store.data.tether = devices || [];
    } else if (tab === 'orgs') {
      const orgs = await g('/api/v1/orgs', d => { store.orgs = d || []; });
      if (seq !== _tabSeq) return;
      store.orgs = orgs || [];
      if (paramId && store.orgs.some(o => o.id === paramId)) {
        store.data.activeOrgId = paramId;
      } else if (!store.data.activeOrgId && store.orgs.length) {
        store.data.activeOrgId = store.orgs[0].id;
      }
      const members = store.data.activeOrgId
        ? await g('/api/v1/orgs/' + encodeURIComponent(store.data.activeOrgId) + '/members', d => { store.data.orgMembers = d || []; }).catch(() => [])
        : [];
      if (seq !== _tabSeq) return;
      store.data.orgMembers = members || [];
    } else if (tab === 'users') {
      const [users, roles] = await Promise.all([
        g('/api/v1/users', d => { store.data.users = d || []; }),
        g('/api/v1/admin/staff-roles', d => { store.data.staffRoles = d || []; }).catch(() => [])
      ]);
      if (seq !== _tabSeq) return;
      store.data.users = users || [];
      store.data.staffRoles = roles || [];
    } else if (tab === 'roles') {
      const roles = await g('/api/v1/admin/staff-roles', d => { store.data.staffRoles = d || []; });
      if (seq !== _tabSeq) return;
      store.data.staffRoles = roles || [];
    } else if (tab === 'audit') {
      const audit = await g('/api/v1/audit', d => { store.data.audit = d || []; });
      if (seq !== _tabSeq) return;
      store.data.audit = audit || [];
    }
  } catch (e) {
    if (seq === _tabSeq) notify(e.message, true);
  } finally {
    if (seq === _tabSeq) store.loading = false;
  }
}

export async function logout() {
  try { await api('POST', '/api/v1/auth/logout'); } catch {}
  setToken('', false);
  store.me = null;
  store.loginError = '';
  redirect('/login');
}
</script>

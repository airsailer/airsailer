<script module>
// Shared Svelte 5 reactive state store & API client for Airsailer Control Plane.

function loadSavedToken() {
  return sessionStorage.getItem('as_token') || localStorage.getItem('as_token') || '';
}

export const store = $state({
  token: loadSavedToken(),
  rememberMe: Boolean(localStorage.getItem('as_token')),
  theme: localStorage.getItem('as_theme') || 'dark',
  screen: loadSavedToken() ? 'boot' : 'login', // 'login' | 'totp' | 'boot' | 'app'
  loginError: '',
  totpError: '',
  me: null,
  features: {
    dns_enabled: false,
    dns_base_domain: 'ns.airsailer.io',
    support_enabled: false,
    show_pricing: true
  },
  projects: [],
  orgs: [],
  activeProject: '',
  tab: 'nodes',
  sidebarOpen: false,
  sidebarCollapsed: false,
  toast: null,
  confirm: null, // { title, desc, confirmLabel, onConfirm }
  data: {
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
    audit: []
  }
});

export function applyTheme() {
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(store.theme === 'light' ? 'light' : 'dark');
  localStorage.setItem('as_theme', store.theme);
}

applyTheme();

export function toggleTheme() {
  store.theme = store.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
}

export function setToken(token, remember = false) {
  store.token = token || '';
  store.rememberMe = Boolean(remember);
  sessionStorage.removeItem('as_token');
  localStorage.removeItem('as_token');
  if (token) {
    if (remember) localStorage.setItem('as_token', token);
    else sessionStorage.setItem('as_token', token);
  }
}

export function isAdmin() {
  return Boolean(store.me && (store.me.role === 'super_admin' || store.me.role === 'admin'));
}

export function isStaff() {
  return isAdmin() || Boolean(store.me && store.me.staff_permissions && store.me.staff_permissions.trim().length > 0);
}

export function notify(msg, isErr = false) {
  store.toast = { msg, isErr };
}

export function clearToast() {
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
  return data;
}

export async function boot() {
  if (!store.token) {
    store.screen = 'login';
    return;
  }
  try {
    const [res, feat, ntfs, orgs] = await Promise.all([
      api('GET', '/api/v1/auth/me'),
      api('GET', '/api/v1/features').catch(() => ({ dns_enabled: false, dns_base_domain: 'ns.airsailer.io', support_enabled: false, show_pricing: true })),
      api('GET', '/api/v1/notifications').catch(() => []),
      api('GET', '/api/v1/orgs').catch(() => [])
    ]);
    store.me = res.user;
    store.features = feat || store.features;
    store.data.notifications = ntfs || [];
    store.projects = res.projects || [];
    store.orgs = orgs || [];
    if (!store.projects.some(p => p.id === store.activeProject)) {
      store.activeProject = store.projects.length ? store.projects[0].id : '';
    }
    const admin = isAdmin();
    if (!admin && ['nodes', 'templates', 'plans', 'admin_dns', 'admin_ops', 'tether', 'users', 'audit'].includes(store.tab)) {
      store.tab = 'computing';
    }
    store.screen = 'app';
    await loadTab(store.tab);
  } catch (e) {
    if (String(e.message || '').includes('TOTP')) {
      store.screen = 'totp';
      return;
    }
    setToken('', false);
    store.loginError = e.message || 'Session expired';
    store.screen = 'login';
  }
}

export async function loadTab(tab) {
  store.tab = tab;
  store.sidebarOpen = false;
  try {
    const admin = isAdmin();
    const pid = store.activeProject ? '?project_id=' + encodeURIComponent(store.activeProject) : '';
    if (tab === 'nodes') {
      const [nodes, telemetry, tickets, ca, clusters] = await Promise.all([
        api('GET', '/api/v1/nodes'),
        admin ? api('GET', '/api/v1/nodes/telemetry').catch(() => []) : Promise.resolve([]),
        admin ? api('GET', '/api/v1/nodes/join-tickets').catch(() => []) : Promise.resolve([]),
        admin ? api('GET', '/api/v1/cluster/ca').catch(() => null) : Promise.resolve(null),
        api('GET', '/api/v1/clusters' + (admin ? '?all=1' : '')).catch(() => [])
      ]);
      store.data.nodes = nodes || [];
      store.data.telemetry = telemetry || [];
      store.data.tickets = tickets || [];
      store.data.ca = ca;
      store.data.clusters = clusters || [];
    } else if (tab === 'templates') {
      store.data.templates = await api('GET', '/api/v1/templates' + (admin ? '?all=1' : ''));
    } else if (tab === 'plans') {
      const [plans, fp] = await Promise.all([
        api('GET', '/api/v1/plans' + (admin ? '?all=1' : '')),
        api('GET', '/api/v1/pricing/flexible').catch(() => store.data.flexPricing)
      ]);
      store.data.plans = plans || [];
      store.data.flexPricing = fp || store.data.flexPricing;
    } else if (tab === 'admin_dns') {
      store.data.adminDns = await api('GET', '/api/v1/admin/dns-service');
    } else if (tab === 'admin_ops') {
      const [smtp, users] = await Promise.all([
        api('GET', '/api/v1/admin/smtp').catch(() => null),
        api('GET', '/api/v1/users').catch(() => [])
      ]);
      store.data.smtp = smtp;
      store.data.users = users || [];
    } else if (tab === 'computing') {
      const [cts, nodes, tpls, plans, fp, clusters] = await Promise.all([
        api('GET', '/api/v1/containers'),
        api('GET', '/api/v1/nodes'),
        api('GET', '/api/v1/templates').catch(() => []),
        api('GET', '/api/v1/plans').catch(() => []),
        api('GET', '/api/v1/pricing/flexible').catch(() => store.data.flexPricing),
        api('GET', '/api/v1/clusters').catch(() => [])
      ]);
      store.data.computing = cts || [];
      store.data.nodes = nodes || [];
      store.data.templates = tpls || [];
      store.data.plans = plans || [];
      store.data.flexPricing = fp || store.data.flexPricing;
      store.data.clusters = clusters || [];
    } else if (tab === 'dns') {
      const zones = await api('GET', '/api/v1/dns/zones' + pid);
      store.data.dns = zones || [];
      if (store.data.activeZoneId && !store.data.dns.some(z => z.id === store.data.activeZoneId)) {
        store.data.activeZoneId = '';
      }
      if (!store.data.activeZoneId && store.data.dns.length) {
        store.data.activeZoneId = store.data.dns[0].id;
      }
      store.data.dnsRecords = store.data.activeZoneId
        ? await api('GET', '/api/v1/dns/zones/' + encodeURIComponent(store.data.activeZoneId) + '/records').catch(() => [])
        : [];
    } else if (tab === 'applications') {
      const [proxies, svcs, certs] = await Promise.all([
        api('GET', '/api/v1/proxies'),
        api('GET', '/api/v1/services' + pid).catch(() => []),
        api('GET', '/api/v1/certificates').catch(() => [])
      ]);
      store.data.applications = proxies || [];
      store.data.databases = (svcs || []).filter(s => s.category === 'application');
      store.data.certificates = certs || [];
    } else if (tab === 'databases' || tab === 'cache' || tab === 'storage') {
      const cat = tab === 'databases' ? 'database' : (tab === 'cache' ? 'cache_events' : 'object_storage');
      const [svcs, recipes] = await Promise.all([
        api('GET', '/api/v1/services' + pid),
        api('GET', '/api/v1/recipes').catch(() => [])
      ]);
      store.data[tab] = (svcs || []).filter(s => s.category === cat);
      store.data.recipes = recipes || [];
    } else if (tab === 'certificates') {
      const [certs, exp] = await Promise.all([
        api('GET', '/api/v1/certificates'),
        admin ? api('GET', '/api/v1/certificates/expiring').catch(() => []) : Promise.resolve([])
      ]);
      store.data.certificates = certs || [];
      store.data.expiring = exp || [];
    } else if (tab === 'support') {
      const tks = await api('GET', '/api/v1/support/tickets?view=all');
      store.data.supportTickets = tks || [];
      if (store.data.activeTicketId && !store.data.supportTickets.some(t => t.id === store.data.activeTicketId)) {
        store.data.activeTicketId = '';
      }
      if (!store.data.activeTicketId && store.data.supportTickets.length) {
        store.data.activeTicketId = store.data.supportTickets[0].id;
      }
      store.data.supportMessages = store.data.activeTicketId
        ? await api('GET', '/api/v1/support/tickets/' + encodeURIComponent(store.data.activeTicketId) + '/messages').catch(() => [])
        : [];
    } else if (tab === 'tether') {
      store.data.tether = await api('GET', '/api/v1/tether/devices');
    } else if (tab === 'orgs') {
      store.orgs = await api('GET', '/api/v1/orgs');
      if (!store.data.activeOrgId && store.orgs.length) store.data.activeOrgId = store.orgs[0].id;
      store.data.orgMembers = store.data.activeOrgId
        ? await api('GET', '/api/v1/orgs/' + encodeURIComponent(store.data.activeOrgId) + '/members').catch(() => [])
        : [];
    } else if (tab === 'users') {
      store.data.users = await api('GET', '/api/v1/users');
    } else if (tab === 'audit') {
      store.data.audit = await api('GET', '/api/v1/audit');
    }
  } catch (e) {
    notify(e.message, true);
  }
}

export async function logout() {
  try { await api('POST', '/api/v1/auth/logout'); } catch {}
  setToken('', false);
  store.me = null;
  store.loginError = '';
  store.screen = 'login';
}
</script>

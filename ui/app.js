// Airsailer Admin Web UI — built on Alumna CSS + Alumna ShadCN (Vega OKLCH tokens).
// Zero inline event handlers, strict CSP, sessionStorage bearer auth.

const state = {
  token: sessionStorage.getItem('as_token') || '',
  theme: localStorage.getItem('as_theme') || 'dark',
  sidebarOpen: false,
  sidebarCollapsed: false,
  me: null,
  features: { dns_enabled: false, dns_base_domain: 'ns.airsailer.io', support_enabled: false },
  projects: [],
  activeProject: '',
  tab: 'nodes',
  data: {
    nodes: [],
    clusters: [],
    activeClusterId: '',
    plans: [],
    flexPricing: null,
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
    orgs: [],
    orgMembers: [],
    activeOrgId: '',
    users: [],
    audit: []
  },
  modal: null,
  toast: null
};

function applyTheme() {
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(state.theme === 'light' ? 'light' : 'dark');
  localStorage.setItem('as_theme', state.theme);
}

applyTheme();

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
  const res = await fetch(path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function notify(msg, isErr = false) {
  state.toast = { msg, isErr };
  renderShell();
}

function showModalError(msg) {
  const el = document.getElementById('modal_err');
  if (el) {
    el.innerHTML = `<div class="alert alert-destructive" role="alert"><div class="alert-title">Error</div><div class="alert-description">${esc(msg)}</div></div>`;
  } else {
    notify(msg, true);
  }
}

function fmtRam(mb) {
  const n = Number(mb) || 0;
  return n >= 1024 ? (n / 1024).toFixed(1) + ' GiB' : n + ' MiB';
}

function fmtStorage(gb) {
  const n = Number(gb) || 0;
  return n >= 1024 ? (n / 1024).toFixed(1) + ' TiB' : n + ' GiB';
}

function pctOf(used, total) {
  const t = Number(total) || 0;
  if (t <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((Number(used) || 0) / t) * 100)));
}

function pctBadgeClass(pct) {
  if (pct >= 85) return 'badge-destructive';
  if (pct >= 70) return 'badge-outline';
  return 'badge-secondary';
}

let pendingConfirmAction = null;

function openConfirm(title, desc, confirmLabel, onConfirm) {
  pendingConfirmAction = onConfirm;
  openModal('confirm_action', { title, desc, confirmLabel });
}

function runConfirmedAction() {
  const fn = pendingConfirmAction;
  pendingConfirmAction = null;
  closeModal();
  if (typeof fn === 'function') fn();
}

function initials(email) {
  const s = String(email || 'AS').split('@')[0].replace(/[^A-Za-z0-9]/g, '');
  return (s.slice(0, 2) || 'AS').toUpperCase();
}

const ICONS = {
  brand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 20h20"/><path d="M5 17 12 4l7 13H5Z"/></svg>',
  nodes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/><line x1="6" x2="6.01" y1="6.5" y2="6.5"/><line x1="6" x2="6.01" y1="17.5" y2="17.5"/></svg>',
  templates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  plans: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
  computing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
  dns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  applications: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>',
  databases: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>',
  cache: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  storage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  certificates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  tether: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  orgs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>',
  audit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
  fold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
  support: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  admin_ops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>'
};

async function boot() {
  if (!state.token) return renderLogin();
  try {
    const [res, feat, ntfs] = await Promise.all([
      api('GET', '/api/v1/auth/me'),
      api('GET', '/api/v1/features').catch(() => ({ dns_enabled: false, dns_base_domain: 'ns.airsailer.io', support_enabled: false })),
      api('GET', '/api/v1/notifications').catch(() => [])
    ]);
    state.me = res.user;
    state.features = feat || state.features;
    state.data.notifications = ntfs || [];
    state.projects = res.projects || [];
    if (!state.projects.some(p => p.id === state.activeProject)) {
      state.activeProject = state.projects.length ? state.projects[0].id : '';
    }
    const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
    if (!isAdmin && ['nodes', 'templates', 'plans', 'admin_dns', 'tether', 'users', 'audit'].includes(state.tab)) {
      state.tab = 'computing';
    }
    await loadTab(state.tab);
  } catch (e) {
    if (e.message.includes('TOTP')) return renderTotp();
    state.token = '';
    sessionStorage.removeItem('as_token');
    renderLogin(e.message);
  }
}

function renderLogin(err = '') {
  document.getElementById('app').innerHTML = `
    <div class="login" data-surface="page">
      <div class="login-inner">
        <div class="card">
          <div class="card-header">
            <div class="cluster" style="--cluster-gap: 0.625rem">
              <span class="login-mark" aria-hidden="true">${ICONS.brand}</span>
              <div class="stack" style="--stack-gap: 0.125rem">
                <div class="card-title">Airsailer</div>
                <div class="card-description">Bare-metal LXC Cloud Control Plane</div>
              </div>
            </div>
          </div>
          <div class="card-content">
            ${err ? `<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Sign in failed</div><div class="alert-description">${esc(err)}</div></div>` : ''}
            <form data-form="login">
              <div class="field-group">
                <div class="field">
                  <label class="label" for="em">Email</label>
                  <input class="input" id="em" type="email" placeholder="admin@airsailer.io" autocomplete="username" required>
                </div>
                <div class="field">
                  <label class="label" for="pw">Password</label>
                  <input class="input" id="pw" type="password" placeholder="••••••••••••" autocomplete="current-password" required>
                </div>
                <div class="field">
                  <button class="button" type="submit" data-action="login">Sign In</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>`;
}

async function doLogin() {
  try {
    const email = document.getElementById('em').value;
    const password = document.getElementById('pw').value;
    const r = await api('POST', '/api/v1/auth/login', { email, password });
    state.token = r.token;
    sessionStorage.setItem('as_token', r.token);
    if (r.totp_required) return renderTotp();
    boot();
  } catch (e) { renderLogin(e.message); }
}

function renderTotp(err = '') {
  document.getElementById('app').innerHTML = `
    <div class="login" data-surface="page">
      <div class="login-inner">
        <div class="card">
          <div class="card-header">
            <div class="card-title">Two-Factor Verification</div>
            <div class="card-description">Enter the 6-digit TOTP code from your authenticator app</div>
          </div>
          <div class="card-content">
            ${err ? `<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Verification failed</div><div class="alert-description">${esc(err)}</div></div>` : ''}
            <form data-form="totp">
              <div class="field-group">
                <div class="field">
                  <label class="label" for="tc">Authentication Code</label>
                  <input class="input as-mono" id="tc" placeholder="123456" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required>
                </div>
                <div class="field">
                  <button class="button" type="submit" data-action="totp-verify">Verify</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>`;
}

async function doTotp() {
  try {
    const code = document.getElementById('tc').value;
    const r = await api('POST', '/api/v1/auth/totp/verify', { code });
    if (r.token) { state.token = r.token; sessionStorage.setItem('as_token', r.token); }
    boot();
  } catch (e) { renderTotp(e.message); }
}

async function doLogout() {
  await api('POST', '/api/v1/auth/logout').catch(() => {});
  state.token = '';
  state.me = null;
  state.projects = [];
  state.activeProject = '';
  state.tab = 'nodes';
  state.data = {
    nodes: [], clusters: [], activeClusterId: '', plans: [], flexPricing: null, telemetry: [], tickets: [], ca: null, templates: [], computing: [],
    dns: [], dnsRecords: [], activeZoneId: '',
    applications: [], databases: [], cache: [], storage: [], recipes: [],
    certificates: [], expiring: [], tether: [],
    orgs: [], orgMembers: [], activeOrgId: '',
    users: [], audit: []
  };
  state.modal = null;
  state.toast = null;
  sessionStorage.removeItem('as_token');
  renderLogin();
}

async function loadTab(tab) {
  state.tab = tab;
  state.sidebarOpen = false;
  state.toast = null;
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  const ep = {
    nodes: '/api/v1/nodes',
    templates: '/api/v1/templates?all=1',
    plans: '/api/v1/plans?all=1',
    computing: '/api/v1/containers',
    dns: '/api/v1/dns/zones',
    admin_dns: '/api/v1/admin/dns-service',
    support: '/api/v1/support/tickets?view=active',
    admin_ops: '/api/v1/admin/smtp',
    applications: '/api/v1/proxies',
    databases: '/api/v1/services',
    cache: '/api/v1/services',
    storage: '/api/v1/services',
    certificates: '/api/v1/certificates',
    tether: '/api/v1/tether/devices',
    orgs: '/api/v1/orgs',
    users: '/api/v1/users',
    audit: '/api/v1/audit'
  }[tab];
  try {
    const raw = await api('GET', ep);
    if (tab === 'databases') {
      state.data.databases = (raw || []).filter(s => s.category === 'database');
      state.data.recipes = await api('GET', '/api/v1/recipes').catch(() => []);
    } else if (tab === 'cache') {
      state.data.cache = (raw || []).filter(s => s.category === 'cache_events');
      state.data.recipes = await api('GET', '/api/v1/recipes').catch(() => []);
    } else if (tab === 'storage') {
      state.data.storage = (raw || []).filter(s => s.category === 'object_storage');
      state.data.recipes = await api('GET', '/api/v1/recipes').catch(() => []);
    } else if (tab === 'admin_dns') {
      state.data.adminDns = raw;
      state.data.nodes = await api('GET', '/api/v1/nodes').catch(() => []);
    } else if (tab === 'support') {
      state.data.supportTickets = raw || [];
      if (!state.data.supportTickets.some(t => t.id === state.data.activeTicketId)) {
        state.data.activeTicketId = state.data.supportTickets.length ? state.data.supportTickets[0].id : '';
      }
      state.data.supportMessages = state.data.activeTicketId
        ? await api('GET', '/api/v1/support/tickets/' + encodeURIComponent(state.data.activeTicketId) + '/messages').catch(() => [])
        : [];
    } else if (tab === 'admin_ops') {
      state.data.smtp = raw;
    } else {
      state.data[tab] = raw;
    }
    if (tab === 'nodes') {
      const [tel, ct, ca, tkts, cls] = await Promise.all([
        isAdmin ? api('GET', '/api/v1/nodes/telemetry').catch(() => []) : Promise.resolve([]),
        api('GET', '/api/v1/containers').catch(() => []),
        isAdmin ? api('GET', '/api/v1/cluster/ca').catch(() => null) : Promise.resolve(null),
        isAdmin ? api('GET', '/api/v1/nodes/join-tickets').catch(() => []) : Promise.resolve([]),
        api('GET', '/api/v1/clusters?all=1').catch(() => [])
      ]);
      state.data.telemetry = tel;
      state.data.computing = ct;
      state.data.ca = ca;
      state.data.tickets = tkts;
      state.data.clusters = cls;
    } else if (tab === 'plans') {
      state.data.flexPricing = await api('GET', '/api/v1/pricing/flexible').catch(() => null);
    } else if (tab === 'computing' || tab === 'applications') {
      const [nd, tp, cls, pls, fp] = await Promise.all([
        api('GET', '/api/v1/nodes').catch(() => []),
        tab === 'computing' ? api('GET', '/api/v1/templates').catch(() => []) : Promise.resolve(state.data.templates || []),
        tab === 'computing' ? api('GET', '/api/v1/clusters').catch(() => []) : Promise.resolve(state.data.clusters || []),
        tab === 'computing' ? api('GET', '/api/v1/plans').catch(() => []) : Promise.resolve(state.data.plans || []),
        tab === 'computing' ? api('GET', '/api/v1/pricing/flexible').catch(() => null) : Promise.resolve(state.data.flexPricing)
      ]);
      state.data.nodes = nd;
      if (tab === 'computing') {
        state.data.templates = tp;
        state.data.clusters = cls;
        state.data.plans = pls;
        state.data.flexPricing = fp;
      }
      if (tab === 'applications') {
        state.data.certificates = await api('GET', '/api/v1/certificates').catch(() => []);
      }
    } else if (tab === 'dns') {
      const zones = state.data.dns || [];
      if (!zones.some(z => z.id === state.data.activeZoneId)) {
        state.data.activeZoneId = zones.length ? zones[0].id : '';
      }
      state.data.dnsRecords = state.data.activeZoneId
        ? await api('GET', '/api/v1/dns/zones/' + encodeURIComponent(state.data.activeZoneId) + '/records').catch(() => [])
        : [];
    } else if (tab === 'orgs') {
      const orgs = state.data.orgs || [];
      if (!orgs.some(o => o.id === state.data.activeOrgId)) {
        state.data.activeOrgId = orgs.length ? orgs[0].id : '';
      }
      state.data.orgMembers = state.data.activeOrgId
        ? await api('GET', '/api/v1/orgs/' + encodeURIComponent(state.data.activeOrgId) + '/members').catch(() => [])
        : [];
    } else if (tab === 'certificates' && isAdmin) {
      state.data.expiring = await api('GET', '/api/v1/certificates/expiring').catch(() => []);
    } else if (tab === 'tether' && isAdmin) {
      state.data.ca = await api('GET', '/api/v1/cluster/ca').catch(() => null);
    }
    renderShell();
  } catch (e) {
    if (e.message.includes('authentication')) {
      state.token = '';
      sessionStorage.removeItem('as_token');
      return renderLogin(e.message);
    }
    state.data[tab] = [];
    notify(e.message, true);
  }
}

function openModal(kind, extra = {}) {
  if (kind !== 'confirm_action') pendingConfirmAction = null;
  state.modal = { kind, ...extra };
  renderShell();
}

function closeModal() {
  pendingConfirmAction = null;
  state.modal = null;
  renderShell();
}

async function submitNode() {
  try {
    await api('POST', '/api/v1/nodes', {
      name: document.getElementById('n_name').value,
      private_ip: document.getElementById('n_priv').value,
      public_ip: document.getElementById('n_pub').value,
      agent_url: document.getElementById('n_url').value,
      container_subnet: document.getElementById('n_sub').value
    });
    closeModal();
    await loadTab('nodes');
    notify('Node registered.');
  } catch (e) { showModalError(e.message); }
}

async function submitJoinTicket() {
  try {
    const r = await api('POST', '/api/v1/nodes/join-tickets', {
      node_name: document.getElementById('jt_name').value,
      expected_ip: document.getElementById('jt_ip').value,
      network_mode: document.getElementById('jt_mode').value,
      ttl_seconds: Number(document.getElementById('jt_ttl').value) || 300
    });
    state.modal = { kind: 'join_ticket_result', ticket: r };
    state.data.tickets = await api('GET', '/api/v1/nodes/join-tickets').catch(() => []);
    renderShell();
  } catch (e) { showModalError(e.message); }
}

async function revokeJoinTicket(id) {
  try {
    await api('DELETE', '/api/v1/nodes/join-tickets/' + encodeURIComponent(id));
    await loadTab('nodes');
    notify('Join ticket revoked and firewall rule removed.');
  } catch (e) { notify(e.message, true); }
}

async function revokeNodeCert(id) {
  openConfirm(
    'Revoke Node Certificate',
    'The control plane will immediately block all mTLS RPCs to this node. You will need to re-join the node to restore access.',
    'Revoke Certificate',
    async () => {
      try {
        await api('POST', '/api/v1/nodes/' + encodeURIComponent(id) + '/revoke-cert');
        await loadTab('nodes');
        notify('Node certificate revoked.');
      } catch (e) { notify(e.message, true); }
    }
  );
}

async function submitTetherTicket() {
  try {
    const r = await api('POST', '/api/v1/tether/tickets', {
      device_name: document.getElementById('tt_name').value,
      expected_ip: document.getElementById('tt_ip').value,
      ttl_seconds: Number(document.getElementById('tt_ttl').value) || 300
    });
    state.modal = { kind: 'tether_ticket_result', ticket: r };
    renderShell();
  } catch (e) { showModalError(e.message); }
}

async function revokeTetherDevice(id) {
  openConfirm(
    'Revoke Tether Device',
    'This workstation will immediately lose access to the Airsailer control plane.',
    'Revoke Device',
    async () => {
      try {
        await api('DELETE', '/api/v1/tether/devices/' + encodeURIComponent(id));
        await loadTab('tether');
        notify('Tether device revoked.');
      } catch (e) { notify(e.message, true); }
    }
  );
}

function formatTemplateRelease(t) {
  return t && t.version_prefix ? `${t.version_prefix} - ${t.release}` : (t ? t.release : '');
}

function getDistinctDistros() {
  const seen = [];
  for (const t of (state.data.templates || [])) {
    if (t.enabled !== false && !seen.includes(t.distro)) seen.push(t.distro);
  }
  return seen.length ? seen : ['debian'];
}

function getReleasesForDistro(distro) {
  const list = (state.data.templates || []).filter(t => t.enabled !== false && t.distro === distro);
  return list.length ? list : [{ distro, release: 'trixie', version_prefix: '13' }];
}

function nodeCpuHintText(node) {
  if (!node || !node.total_cores) return 'Progressive allocation (node core telemetry pending)';
  const excl = Number(node.available_exclusive_cores ?? node.total_cores);
  const sharedM = Number(node.available_shared_millicores ?? (node.total_cores * 1000));
  return `${excl} / ${node.total_cores} exclusive cores free · ${(sharedM / 1000).toFixed(2)} shared cores free`;
}

async function submitTemplate() {
  try {
    await api('POST', '/api/v1/templates', {
      distro: document.getElementById('tp_distro').value,
      release: document.getElementById('tp_rel').value,
      version_prefix: document.getElementById('tp_ver').value,
      enabled: document.getElementById('tp_en').value === '1'
    });
    closeModal();
    await loadTab('templates');
    notify('Template added.');
  } catch (e) { showModalError(e.message); }
}

async function submitEditTemplate() {
  try {
    await api('PATCH', '/api/v1/templates/' + encodeURIComponent(state.modal.id), {
      version_prefix: document.getElementById('tpe_ver').value,
      enabled: document.getElementById('tpe_en').value === '1'
    });
    closeModal();
    await loadTab('templates');
    notify('Template updated.');
  } catch (e) { showModalError(e.message); }
}

async function deleteTemplate(id) {
  openConfirm('Delete Image Template', 'Remove this image template from the catalog?', 'Delete Template', async () => {
    try {
      await api('DELETE', '/api/v1/templates/' + encodeURIComponent(id));
      await loadTab('templates');
      notify('Template deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

function fmtMoney(cents) {
  return '$' + ((Number(cents) || 0) / 100).toFixed(2);
}

function clusterNodeOptionsForRecipe(rid) {
  if (rid === 'mongodb' || rid === 'garage' || rid === 'nats') return [3, 5];
  if (rid === 'valkey' || rid === 'garnet') return [6, 9];
  return [2, 3];
}

function computeFlexiblePriceText() {
  const fp = state.data.flexPricing || { cpu_cents_mo: 800, ram_gb_cents_mo: 400, ssd_gb_cents_mo: 20, hdd_gb_cents_mo: 5 };
  const vcpus = Math.max(1, Number(document.getElementById('c_vcpus')?.value) || 2);
  const ramGb = Math.max(1, Math.ceil((Number(document.getElementById('c_ram')?.value) || 4096) / 1024));
  const diskGb = Math.max(1, Number(document.getElementById('c_disk')?.value) || 40);
  const tier = document.getElementById('c_flex_tier')?.value || 'ssd';
  const gbRate = tier === 'hdd' ? fp.hdd_gb_cents_mo : fp.ssd_gb_cents_mo;
  const total = vcpus * fp.cpu_cents_mo + ramGb * fp.ram_gb_cents_mo + diskGb * gbRate;
  return `Estimated dedicated price: ${fmtMoney(total)} / mo (${vcpus} excl CPU, ${ramGb} GiB RAM, ${diskGb} GiB ${tier.toUpperCase()})`;
}

async function submitCluster() {
  try {
    await api('POST', '/api/v1/clusters', {
      code: document.getElementById('cl_code').value,
      display_name: document.getElementById('cl_dname').value,
      country: document.getElementById('cl_country').value,
      city: document.getElementById('cl_city').value,
      wg_cidr: document.getElementById('cl_wg').value,
      container_cidr: document.getElementById('cl_ct').value
    });
    closeModal();
    await loadTab('nodes');
    notify('Region / cluster created.');
  } catch (e) { showModalError(e.message); }
}

async function toggleNodeCordon(id, currentlyCordoned) {
  try {
    await api('POST', '/api/v1/nodes/' + encodeURIComponent(id) + '/cordon', { cordoned: !currentlyCordoned });
    await loadTab('nodes');
    notify(!currentlyCordoned ? 'Node cordoned for maintenance.' : 'Node uncordoned and active.');
  } catch (e) { notify(e.message, true); }
}

async function submitPlan() {
  try {
    await api('POST', '/api/v1/plans', {
      name: document.getElementById('pl_name').value,
      storage_tier: document.getElementById('pl_tier').value,
      vcpus: Number(document.getElementById('pl_cpu').value) || 1,
      cpu_share_pct: Number(document.getElementById('pl_share').value) || 25,
      ram_mb: Number(document.getElementById('pl_ram').value) || 2048,
      disk_gb: Number(document.getElementById('pl_disk').value) || 50,
      price_cents_mo: Math.round((Number.isFinite(Number(document.getElementById('pl_price').value)) ? Number(document.getElementById('pl_price').value) : 10) * 100)
    });
    closeModal();
    await loadTab('plans');
    notify('Server plan added.');
  } catch (e) { showModalError(e.message); }
}

async function deletePlan(id) {
  openConfirm('Delete Server Plan', 'Remove this pre-configured server plan from the catalog?', 'Delete Plan', async () => {
    try {
      await api('DELETE', '/api/v1/plans/' + encodeURIComponent(id));
      await loadTab('plans');
      notify('Server plan deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function submitFlexiblePricing() {
  try {
    const numOr = (id, def) => {
      const v = Number(document.getElementById(id).value);
      return Number.isFinite(v) ? v : def;
    };
    await api('PUT', '/api/v1/pricing/flexible', {
      cpu_cents_mo: Math.round(numOr('fp_cpu', 8) * 100),
      ram_gb_cents_mo: Math.round(numOr('fp_ram', 4) * 100),
      ssd_gb_cents_mo: Math.round(numOr('fp_ssd', 0.2) * 100),
      hdd_gb_cents_mo: Math.round(numOr('fp_hdd', 0.05) * 100)
    });
    await loadTab('plans');
    notify('Flexible dedicated pricing updated.');
  } catch (e) { notify(e.message, true); }
}

async function submitContainer() {
  try {
    const sizing = document.getElementById('c_sizing_mode')?.value || 'flexible';
    const payload = {
      project_id: state.activeProject,
      cluster_id: document.getElementById('c_cluster')?.value || '',
      node_id: document.getElementById('c_node')?.value || '',
      name: document.getElementById('c_name').value,
      template: document.getElementById('c_tpl').value,
      distro_release: document.getElementById('c_rel').value,
      primary_ip: document.getElementById('c_ip').value
    };
    if (sizing === 'plan') {
      payload.plan_id = document.getElementById('c_plan').value;
    } else {
      const vcpus = Math.max(1, Number(document.getElementById('c_vcpus').value) || 1);
      payload.vcpus = vcpus;
      payload.millicores = vcpus * 1000;
      payload.shared_cpu = false;
      payload.ram_mb = Number(document.getElementById('c_ram').value) || 4096;
      payload.disk_gb = Number(document.getElementById('c_disk').value) || 40;
      payload.storage_tier = document.getElementById('c_flex_tier')?.value || 'ssd';
    }
    await api('POST', '/api/v1/containers', payload);
    closeModal();
    await loadTab('computing');
    notify('Cloud server provisioned.');
  } catch (e) { showModalError(e.message); }
}

async function containerAction(id, action) {
  const exec = async () => {
    try {
      if (action === 'delete') {
        await api('DELETE', '/api/v1/containers/' + encodeURIComponent(id));
      } else {
        await api('POST', '/api/v1/containers/' + encodeURIComponent(id) + '/' + encodeURIComponent(action));
      }
      await loadTab('computing');
      notify('Server ' + action + ' succeeded.');
    } catch (e) { notify(e.message, true); }
  };
  if (action === 'delete') {
    openConfirm('Destroy Cloud Server', 'This permanently destroys the server and its storage volume. This action cannot be undone.', 'Destroy Server', exec);
    return;
  }
  await exec();
}

async function openServerMonitor(id, name) {
  try {
    const mon = await api('GET', '/api/v1/containers/' + encodeURIComponent(id) + '/monitor');
    openModal('server_monitor', { id, name, mon });
  } catch (e) { notify(e.message, true); }
}

async function submitServerMonitor() {
  try {
    await api('PUT', '/api/v1/containers/' + encodeURIComponent(state.modal.id) + '/monitor', {
      enabled: document.getElementById('mn_en').value === '1',
      check_port: Number(document.getElementById('mn_port').value) || 80,
      check_path: document.getElementById('mn_path').value || '/',
      interval_sec: Number(state.modal.mon?.interval_sec) || 30,
      fail_threshold: Number(document.getElementById('mn_thresh').value) || 3,
      max_reboots: Number(document.getElementById('mn_maxr').value) || 3,
      window_minutes: Number(document.getElementById('mn_win').value) || 60,
      cooldown_sec: Number(document.getElementById('mn_cool').value) || 60
    });
    closeModal();
    notify('Server auto-recovery monitor saved.');
  } catch (e) { showModalError(e.message); }
}

async function markAllNotificationsRead() {
  try {
    await api('POST', '/api/v1/notifications/read-all');
    state.data.notifications = (state.data.notifications || []).map(n => ({ ...n, read: true }));
    renderShell();
  } catch (e) { notify(e.message, true); }
}

async function submitSmtpAndSupport() {
  try {
    await api('PUT', '/api/v1/admin/smtp', {
      host: document.getElementById('sm_host').value,
      port: Number(document.getElementById('sm_port').value) || 587,
      tls_mode: document.getElementById('sm_tls').value,
      username: document.getElementById('sm_user').value,
      password: document.getElementById('sm_pass').value,
      from_email: document.getElementById('sm_from').value
    });
    const supEn = document.getElementById('sup_en').value === '1';
    await api('PUT', '/api/v1/admin/support-service', { support_enabled: supEn });
    state.features.support_enabled = supEn;
    await loadTab('admin_ops');
    notify('Email (SMTP) and Support settings saved.');
  } catch (e) { notify(e.message, true); }
}

async function submitSupportTicket() {
  try {
    const r = await api('POST', '/api/v1/support/tickets', {
      subject: document.getElementById('st_subj').value,
      message: document.getElementById('st_msg').value
    });
    state.data.activeTicketId = r.id;
    closeModal();
    await loadTab('support');
    notify('Support ticket created.');
  } catch (e) { showModalError(e.message); }
}

async function selectSupportTicket(id) {
  state.data.activeTicketId = id;
  state.data.supportMessages = await api('GET', '/api/v1/support/tickets/' + encodeURIComponent(id) + '/messages').catch(() => []);
  renderShell();
}

async function submitSupportReply() {
  try {
    const msg = document.getElementById('sr_msg').value;
    await api('POST', '/api/v1/support/tickets/' + encodeURIComponent(state.data.activeTicketId) + '/messages', { message: msg });
    await loadTab('support');
    notify('Reply sent.');
  } catch (e) { notify(e.message, true); }
}

async function supportTicketAction(id, action) {
  try {
    await api('POST', '/api/v1/support/tickets/' + encodeURIComponent(id) + '/action', { action });
    await loadTab('support');
    notify('Ticket updated.');
  } catch (e) { notify(e.message, true); }
}

async function openContainerStats(id, name) {
  try {
    const s = await api('GET', '/api/v1/containers/' + encodeURIComponent(id) + '/stats');
    openModal('container_stats', { name, stats: s });
  } catch (e) { notify(e.message, true); }
}

async function submitResizeContainer() {
  try {
    const id = state.modal.id;
    const disk_gb = Number(document.getElementById('rs_disk').value) || 0;
    const ram_mb = Number(document.getElementById('rs_ram').value) || 0;
    await api('POST', '/api/v1/containers/' + encodeURIComponent(id) + '/resize', { disk_gb, ram_mb });
    closeModal();
    await loadTab('computing');
    notify('Container resized online.');
  } catch (e) { showModalError(e.message); }
}

async function submitCloneContainer() {
  try {
    const id = state.modal.id;
    const target_name = document.getElementById('cl_name').value;
    await api('POST', '/api/v1/containers/' + encodeURIComponent(id) + '/clone', { target_name, snapshot: true });
    closeModal();
    await loadTab('computing');
    notify('Container cloned via LVM thin snapshot.');
  } catch (e) { showModalError(e.message); }
}

async function submitProxy() {
  try {
    const domains = document.getElementById('p_doms').value.split(',').map(s => s.trim()).filter(Boolean);
    await api('POST', '/api/v1/proxies', {
      project_id: state.activeProject,
      name: document.getElementById('p_name').value,
      kind: document.getElementById('p_kind').value,
      visibility: document.getElementById('p_vis').value,
      domains_json: JSON.stringify(domains),
      listen_port: Number(document.getElementById('p_port').value) || 80,
      certificate_id: document.getElementById('p_cert').value,
      backends_json: document.getElementById('p_back').value || '[]'
    });
    closeModal();
    await loadTab('applications');
    notify('Proxy created and reconciled.');
  } catch (e) { showModalError(e.message); }
}

async function deleteProxy(id) {
  openConfirm('Remove Application Route', 'Remove this proxy route from all cluster edge nodes?', 'Remove Route', async () => {
    try {
      await api('DELETE', '/api/v1/proxies/' + encodeURIComponent(id));
      await loadTab('applications');
      notify('Application route removed.');
    } catch (e) { notify(e.message, true); }
  });
}

async function submitCert() {
  try {
    const mode = document.getElementById('k_mode').value;
    await api('POST', '/api/v1/certificates', {
      project_id: state.activeProject,
      name: document.getElementById('k_name').value,
      mode,
      domain: document.getElementById('k_dom').value,
      days: Number(document.getElementById('k_days').value) || 365,
      fullchain_pem: document.getElementById('k_pem').value,
      privkey_pem: document.getElementById('k_key').value
    });
    closeModal();
    await loadTab('certificates');
    notify('Certificate created and synced.');
  } catch (e) { showModalError(e.message); }
}

async function deleteCert(id) {
  openConfirm('Delete TLS Certificate', 'Permanently delete this TLS certificate? Certificates still in use by active routes cannot be deleted.', 'Delete Certificate', async () => {
    try {
      await api('DELETE', '/api/v1/certificates/' + encodeURIComponent(id));
      await loadTab('certificates');
      notify('Certificate deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function submitUser() {
  try {
    await api('POST', '/api/v1/users', {
      email: document.getElementById('u_em').value,
      password: document.getElementById('u_pw').value,
      role: document.getElementById('u_role').value
    });
    closeModal();
    await loadTab('users');
    notify('User created.');
  } catch (e) { showModalError(e.message); }
}

async function deleteUser(id) {
  openConfirm('Delete User Account', 'Permanently delete this user account? Accounts owning active servers cannot be deleted.', 'Delete User', async () => {
    try {
      await api('DELETE', '/api/v1/users/' + encodeURIComponent(id));
      await loadTab('users');
      notify('User deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function startTotpSetup() {
  try {
    const r = await api('POST', '/api/v1/auth/totp/setup');
    openModal('totp_setup', { secret: r.secret_base32, uri: r.otpauth_uri });
  } catch (e) { notify(e.message, true); }
}

async function finishTotpSetup() {
  try {
    const code = document.getElementById('ts_code').value;
    const r = await api('POST', '/api/v1/auth/totp/verify', { code });
    if (r.token) { state.token = r.token; sessionStorage.setItem('as_token', r.token); }
    if (state.me) state.me.totp_enabled = true;
    closeModal();
    notify('TOTP 2FA enabled.');
  } catch (e) { showModalError(e.message); }
}

async function submitProject() {
  try {
    const p = await api('POST', '/api/v1/projects', { name: document.getElementById('pr_name').value });
    state.projects.push(p);
    state.activeProject = p.id;
    closeModal();
    notify('Project created.');
  } catch (e) { showModalError(e.message); }
}

async function submitDnsZone() {
  try {
    const z = await api('POST', '/api/v1/dns/zones', {
      project_id: state.activeProject,
      domain: document.getElementById('dz_domain').value,
      provider: document.getElementById('dz_provider').value
    });
    state.data.activeZoneId = z.id;
    closeModal();
    await loadTab('dns');
    notify('DNS zone created.');
  } catch (e) { showModalError(e.message); }
}

async function deleteDnsZone(id) {
  openConfirm('Delete DNS Zone', 'Permanently delete this DNS zone and all of its records?', 'Delete Zone', async () => {
    try {
      await api('DELETE', '/api/v1/dns/zones/' + encodeURIComponent(id));
      if (state.data.activeZoneId === id) state.data.activeZoneId = '';
      await loadTab('dns');
      notify('DNS zone deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function selectDnsZone(id) {
  state.data.activeZoneId = id;
  state.data.dnsRecords = await api('GET', '/api/v1/dns/zones/' + encodeURIComponent(id) + '/records').catch(() => []);
  renderShell();
}

async function submitDnsRecord() {
  try {
    const zid = state.data.activeZoneId;
    await api('POST', '/api/v1/dns/zones/' + encodeURIComponent(zid) + '/records', {
      name: document.getElementById('dr_name').value,
      rtype: document.getElementById('dr_type').value,
      value: document.getElementById('dr_value').value,
      ttl: Number(document.getElementById('dr_ttl').value) || 300,
      priority: Number(document.getElementById('dr_prio').value) || 0
    });
    closeModal();
    await loadTab('dns');
    notify('DNS record added.');
  } catch (e) { showModalError(e.message); }
}

async function deleteDnsRecord(zoneId, recId, managed) {
  let url = '/api/v1/dns/zones/' + encodeURIComponent(zoneId) + '/records/' + encodeURIComponent(recId);
  const title = managed ? 'Force Delete Auto-Managed Record' : 'Delete DNS Record';
  const desc = managed
    ? 'This record is automatically managed by a platform service. Force deleting it may disrupt traffic.'
    : 'Remove this DNS record from the zone?';
  if (managed) url += '?force=1';
  openConfirm(title, desc, managed ? 'Force Delete' : 'Delete Record', async () => {
    try {
      await api('DELETE', url);
      await loadTab('dns');
      notify('DNS record deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function previewZonefile(zoneId, domain) {
  try {
    const headers = {};
    if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
    const res = await fetch('/api/v1/dns/zones/' + encodeURIComponent(zoneId) + '/zonefile', { headers });
    const text = await res.text();
    if (!res.ok) throw new Error(text || ('HTTP ' + res.status));
    openModal('dns_zonefile', { domain, zonefile: text });
  } catch (e) { notify(e.message, true); }
}

async function verifyDnsZone(zoneId) {
  try {
    await api('POST', '/api/v1/dns/zones/' + encodeURIComponent(zoneId) + '/verify', {});
    await loadTab('dns');
    notify('DNS zone verified and activated.');
  } catch (e) { notify(e.message, true); }
}

async function submitBindImport() {
  try {
    const r = await api('POST', '/api/v1/dns/zones/' + encodeURIComponent(state.data.activeZoneId) + '/import-bind', {
      zonefile: document.getElementById('bi_text').value
    });
    closeModal();
    await loadTab('dns');
    notify(`Imported ${r.imported} DNS record(s) from BIND zonefile.`);
  } catch (e) { showModalError(e.message); }
}

async function submitAdminDnsConfig() {
  try {
    const en = document.getElementById('ad_en').value === '1';
    const base = document.getElementById('ad_base').value;
    await api('PUT', '/api/v1/admin/dns-service', { dns_enabled: en, dns_base_domain: base });
    state.features.dns_enabled = en;
    state.features.dns_base_domain = base;
    await loadTab('admin_dns');
    notify('DNS Service settings saved.');
  } catch (e) { notify(e.message, true); }
}

async function submitAdminDnsNs() {
  try {
    await api('POST', '/api/v1/admin/dns-service/nameservers', {
      label: document.getElementById('ns_label').value,
      node_id: document.getElementById('ns_node').value,
      public_ip: document.getElementById('ns_ip').value
    });
    closeModal();
    await loadTab('admin_dns');
    notify('Nameserver added to DNS cluster.');
  } catch (e) { showModalError(e.message); }
}

async function deleteAdminDnsNs(id) {
  openConfirm('Remove Nameserver', 'Remove this nameserver from the managed DNS cluster?', 'Remove', async () => {
    try {
      await api('DELETE', '/api/v1/admin/dns-service/nameservers/' + encodeURIComponent(id));
      await loadTab('admin_dns');
      notify('Nameserver removed.');
    } catch (e) { notify(e.message, true); }
  });
}

async function submitService(tab) {
  try {
    const topo = document.getElementById('sv_topo').value;
    const cnodes = topo === 'cluster' ? (Number(document.getElementById('sv_cnodes')?.value) || 0) : 0;
    await api('POST', '/api/v1/services', {
      project_id: state.activeProject,
      recipe: document.getElementById('sv_recipe').value,
      name: document.getElementById('sv_name').value,
      topology: topo,
      cluster_nodes: cnodes,
      vcpus: Number(document.getElementById('sv_cpu').value) || 0,
      ram_mb: Number(document.getElementById('sv_ram').value) || 0,
      disk_gb: Number(document.getElementById('sv_disk').value) || 0
    });
    closeModal();
    await loadTab(tab);
    notify('Managed service planned and registered.');
  } catch (e) { showModalError(e.message); }
}

async function deleteService(id, tab) {
  openConfirm('Delete Managed Service', 'Delete this managed service and any auto-managed DNS records associated with it?', 'Delete Service', async () => {
    try {
      await api('DELETE', '/api/v1/services/' + encodeURIComponent(id));
      await loadTab(tab);
      notify('Managed service deleted.');
    } catch (e) { notify(e.message, true); }
  });
}

async function submitOrg() {
  try {
    const o = await api('POST', '/api/v1/orgs', { name: document.getElementById('og_name').value });
    state.data.activeOrgId = o.id;
    closeModal();
    await loadTab('orgs');
    notify('Organization created.');
  } catch (e) { showModalError(e.message); }
}

async function selectOrg(id) {
  state.data.activeOrgId = id;
  state.data.orgMembers = await api('GET', '/api/v1/orgs/' + encodeURIComponent(id) + '/members').catch(() => []);
  renderShell();
}

async function submitOrgMember() {
  try {
    await api('POST', '/api/v1/orgs/' + encodeURIComponent(state.data.activeOrgId) + '/members', {
      email: document.getElementById('om_email').value,
      role: document.getElementById('om_role').value
    });
    closeModal();
    await loadTab('orgs');
    notify('Organization member added.');
  } catch (e) { showModalError(e.message); }
}

async function removeOrgMember(orgId, userId) {
  openConfirm('Remove Organization Member', 'Revoke this user\'s access to the organization and its shared projects?', 'Remove Member', async () => {
    try {
      await api('DELETE', '/api/v1/orgs/' + encodeURIComponent(orgId) + '/members/' + encodeURIComponent(userId));
      await loadTab('orgs');
      notify('Organization member removed.');
    } catch (e) { notify(e.message, true); }
  });
}

const TAB_LABELS = {
  nodes: ['Platform Admin', 'Nodes & Telemetry'],
  templates: ['Platform Admin', 'Templates'],
  plans: ['Platform Admin', 'Plans & Pricing'],
  computing: ['Infrastructure', 'Cloud Servers'],
  dns: ['Infrastructure', 'DNS'],
  admin_dns: ['Platform Admin', 'DNS Service'],
  applications: ['Platform', 'Applications'],
  databases: ['Platform', 'Databases'],
  cache: ['Platform', 'Cache & Events'],
  storage: ['Platform', 'Object Storage'],
  certificates: ['Platform', 'Certificates'],
  tether: ['Platform Admin', 'Tether Devices'],
  orgs: ['Access', 'Organizations'],
  support: ['Access', 'Support'],
  admin_ops: ['Platform Admin', 'Email & Support'],
  users: ['Platform Admin', 'Users'],
  audit: ['Platform Admin', 'Audit Log']
};

function renderShell() {
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  const infraItems = [['computing', 'Servers']];
  if (state.features && state.features.dns_enabled) infraItems.push(['dns', 'DNS']);
  const accessItems = [['orgs', 'Organizations']];
  if (state.features && state.features.support_enabled) accessItems.push(['support', 'Support']);
  const nav = [
    ['Infrastructure', infraItems],
    ['Platform', [['applications', 'Applications'], ['databases', 'Databases'], ['cache', 'Cache & Events'], ['storage', 'Object Storage'], ['certificates', 'Certificates']]],
    ['Access', accessItems],
    ...(isAdmin ? [['Platform Admin', [['nodes', 'Nodes & Telemetry'], ['plans', 'Plans & Pricing'], ['templates', 'Templates'], ['admin_dns', 'DNS Service'], ['admin_ops', 'Email & Support'], ['tether', 'Tether'], ['users', 'Users'], ['audit', 'Audit Log']]]] : [])
  ];

  const sidebarGroups = nav.map(([group, items]) => `
    <div class="sidebar-group">
      <div class="sidebar-label">${esc(group)}</div>
      <nav class="sidebar-menu" aria-label="${esc(group)}">
        ${items.map(([k, lbl]) => `
          <button class="sidebar-link" type="button" ${state.tab === k ? 'data-active' : ''} data-action="tab" data-tab="${k}" data-tip="${esc(lbl)}" aria-label="${esc(lbl)}">
            ${ICONS[k] || ''}
            <span>${esc(lbl)}</span>
          </button>
        `).join('')}
      </nav>
    </div>
  `).join('');

  const projControl = state.sidebarCollapsed
    ? `<button class="button button-outline button-sm" type="button" style="width: 100%; padding-inline: 0" data-action="open-modal" data-modal="project" data-tip="New Project" aria-label="New Project">+</button>`
    : (state.projects.length > 1
      ? `<div class="cluster" style="--cluster-gap: 0.375rem; padding: 0 0.25rem">
           <select class="select" id="project_select" style="flex: 1; min-width: 0">${state.projects.map(p => `<option value="${esc(p.id)}" ${p.id === state.activeProject ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
           <button class="button button-outline button-sm" type="button" data-action="open-modal" data-modal="project" title="New Project">+</button>
         </div>`
      : `<button class="button button-outline button-sm" type="button" style="width: 100%" data-action="open-modal" data-modal="project">+ New Project</button>`);

  const [sectionLbl, pageLbl] = TAB_LABELS[state.tab] || ['Airsailer', state.tab];
  const toastHtml = state.toast
    ? `<div class="alert ${state.toast.isErr ? 'alert-destructive' : ''}" role="status"><div class="alert-title">${state.toast.isErr ? 'Action failed' : 'Done'}</div><div class="alert-description">${esc(state.toast.msg)}</div></div>`
    : '';
  const totpControl = state.me && !state.me.totp_enabled
    ? `<button class="button button-outline button-sm" type="button" data-action="start-totp">Enable 2FA</button>`
    : `<span class="badge badge-secondary">2FA Active</span>`;

  document.getElementById('app').innerHTML = `
    <div class="shell" ${state.sidebarOpen ? 'data-open="true"' : ''} ${state.sidebarCollapsed ? 'data-collapsed="true"' : ''}>
      <button class="shell-backdrop" type="button" tabindex="-1" data-action="close-mobile-menu" aria-label="Close menu"></button>
      <aside class="sidebar" id="as-sidebar">
        <div class="sidebar-header">
          <div class="sidebar-link" style="cursor: default">
            <span class="login-mark" aria-hidden="true">${ICONS.brand}</span>
            <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1">
              <span style="font-weight: 600">Airsailer</span>
              <span style="font-size: var(--text-xs); color: var(--muted-foreground)">Control Plane</span>
            </span>
          </div>
        </div>
        <div class="sidebar-content">
          ${projControl}
          ${sidebarGroups}
        </div>
        <div class="sidebar-footer">
          <div class="stack" style="--stack-gap: 0.5rem; padding: 0.25rem">
            <div class="cluster" style="--cluster-gap: 0.5rem">
              <span class="avatar">${esc(initials(state.me?.email))}</span>
              <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1">
                <span style="font-size: var(--text-xs); font-weight: 500; overflow: hidden; text-overflow: ellipsis">${esc(state.me?.email)}</span>
                <span style="font-size: var(--text-xs); color: var(--muted-foreground)">${esc(state.me?.role)}</span>
              </span>
            </div>
            <div class="cluster" style="--cluster-gap: 0.375rem">
              ${totpControl}
              <button class="button button-ghost button-sm" type="button" data-action="logout" style="margin-inline-start: auto">Sign Out</button>
            </div>
          </div>
        </div>
      </aside>

      <div class="shell-main">
        <header class="topbar">
          <button class="button button-ghost button-icon shell-fold" type="button" data-action="toggle-fold" aria-label="Toggle sidebar">${ICONS.fold}</button>
          <button class="button button-ghost button-icon shell-menu" type="button" data-action="toggle-mobile-menu" aria-label="Open menu">${ICONS.menu}</button>
          <hr class="separator separator-vertical" style="height: 1rem">
          <nav aria-label="breadcrumb" style="flex: 1">
            <ol class="breadcrumb">
              <li>${esc(sectionLbl)}</li>
              <li class="breadcrumb-sep" aria-hidden="true">/</li>
              <li aria-current="page">${esc(pageLbl)}</li>
            </ol>
          </nav>
          <div class="cluster" style="--cluster-gap: 0.375rem">
            ${(() => {
              const ntfs = state.data.notifications || [];
              const unread = ntfs.filter(n => !n.read).length;
              return `<button class="button button-ghost button-icon" type="button" popovertarget="as_notif_pop" title="Notifications" aria-label="Notifications">${ICONS.bell}${unread > 0 ? `<span class="badge badge-destructive" style="margin-inline-start: 2px">${unread}</span>` : ''}</button>
                <div id="as_notif_pop" class="popover as-node-popover" popover>
                  <div class="popover-header">
                    <div class="cluster" style="justify-content: space-between; align-items: center">
                      <div class="popover-title">Notifications (${unread} unread)</div>
                      ${unread > 0 ? `<button class="button button-ghost button-sm" type="button" data-action="mark-notifs-read">Mark all read</button>` : ''}
                    </div>
                  </div>
                  <div class="stack" style="--stack-gap: 0.375rem; margin-top: 0.5rem; max-height: 18rem; overflow-y: auto">
                    ${ntfs.length ? ntfs.slice(0, 15).map(n => `<div style="font-size: var(--text-xs); padding: 0.375rem; border: 1px solid var(--border); border-radius: var(--radius); opacity: ${n.read ? '0.65' : '1'}"><strong>${esc(n.title)}</strong><div style="color: var(--muted-foreground)">${esc(n.body)}</div></div>`).join('') : '<div style="font-size: var(--text-xs); color: var(--muted-foreground)">No notifications</div>'}
                  </div>
                </div>`;
            })()}
            <button class="button button-ghost button-icon" type="button" data-action="refresh" title="Refresh">${ICONS.refresh}</button>
            <button class="button button-ghost button-icon" type="button" data-action="toggle-theme" title="Toggle theme">${state.theme === 'dark' ? ICONS.sun : ICONS.moon}</button>
          </div>
        </header>

        <div class="shell-body">
          <div class="stack" style="--stack-gap: 1rem">
            ${toastHtml}
            ${renderTabBody()}
          </div>
        </div>
      </div>
    </div>
    <div id="as_rail_tip" class="tooltip as-rail-tip" popover="manual" data-side="right"></div>
    ${renderModal()}`;
}

function renderNodesTab(isAdmin) {
  const allNodes = state.data.nodes || [];
  const clusters = state.data.clusters || [];
  const activeCls = state.data.activeClusterId || '';
  const nodes = activeCls ? allNodes.filter(n => (n.cluster_id || 'cls_hil1') === activeCls) : allNodes;
  const telMap = {};
  for (const t of (state.data.telemetry || [])) telMap[t.node_id] = t;
  const onlineCount = nodes.filter(n => (telMap[n.id]?.status || n.status) === 'online').length;
  const filteredTels = nodes.map(n => telMap[n.id]).filter(Boolean);
  const totalCores = filteredTels.reduce((a, t) => a + (Number(t.total_cores) || 0), 0);
  const usedCores = filteredTels.reduce((a, t) => a + (Number(t.used_cores) || 0), 0);
  const totalRam = filteredTels.reduce((a, t) => a + (Number(t.total_ram_mb) || 0), 0);
  const usedRam = filteredTels.reduce((a, t) => a + (Number(t.used_ram_mb) || 0), 0);
  const totalStor = filteredTels.reduce((a, t) => a + (Number(t.total_storage_gb) || 0), 0);
  const usedStor = filteredTels.reduce((a, t) => a + (Number(t.used_storage_gb) || 0), 0);
  const nodesPct = pctOf(onlineCount, nodes.length);
  const cpuPct = pctOf(usedCores, totalCores);
  const ramPct = pctOf(usedRam, totalRam);
  const storPct = pctOf(usedStor, totalStor);
  const tickets = state.data.tickets || [];

  const attentionItems = [];
  for (const n of nodes) {
    const t = telMap[n.id] || {};
    const st = t.status || n.status || 'unknown';
    if (st !== 'online') attentionItems.push(`${n.name}: ${st}`);
    else if (!n.lxcfs_healthy) attentionItems.push(`${n.name}: LXCFS unhealthy`);
    else if ((t.thinpool_alert || 'ok') !== 'ok') attentionItems.push(`${n.name}: storage ${t.thinpool_alert}`);
    else if (pctOf(t.used_ram_mb, t.total_ram_mb) >= 85) attentionItems.push(`${n.name}: RAM >= 85%`);
  }
  const attentionBanner = attentionItems.length > 0 ? `
    <div class="alert alert-destructive" role="alert">
      <div class="alert-title">Needs Attention (${attentionItems.length})</div>
      <div class="alert-description">${esc(attentionItems.join(' · '))}</div>
    </div>` : '';

  const statsHtml = `
    <div class="section" style="--gap: 0.75rem">
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster Nodes</div>
            <div class="as-stat-value">${onlineCount} / ${nodes.length}</div>
            <div class="card-action"><span class="badge ${onlineCount === nodes.length && nodes.length > 0 ? 'badge-secondary' : 'badge-destructive'}">${nodesPct}%</span></div>
          </div>
          <div class="card-content"><progress class="progress" value="${nodesPct}" max="100"></progress></div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster CPU</div>
            <div class="as-stat-value">${usedCores} / ${totalCores}</div>
            <div class="card-action"><span class="badge ${pctBadgeClass(cpuPct)}">${cpuPct}%</span></div>
          </div>
          <div class="card-content"><progress class="progress" value="${cpuPct}" max="100"></progress></div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster Memory</div>
            <div class="as-stat-value">${esc(fmtRam(usedRam))} / ${esc(fmtRam(totalRam))}</div>
            <div class="card-action"><span class="badge ${pctBadgeClass(ramPct)}">${ramPct}%</span></div>
          </div>
          <div class="card-content"><progress class="progress" value="${ramPct}" max="100"></progress></div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster Storage</div>
            <div class="as-stat-value">${esc(fmtStorage(usedStor))} / ${esc(fmtStorage(totalStor))}</div>
            <div class="card-action"><span class="badge ${pctBadgeClass(storPct)}">${storPct}%</span></div>
          </div>
          <div class="card-content"><progress class="progress" value="${storPct}" max="100"></progress></div>
        </div>
      </div>
    </div>`;

  const nodesRows = nodes.map((n, idx) => {
    const t = telMap[n.id] || {};
    const st = t.status || n.status || 'unknown';
    const dotCls = st === 'online' ? 'as-dot-ok' : 'as-dot-err';
    const tpAlert = t.thinpool_alert || 'ok';
    const nCpuPct = pctOf(t.used_cores, t.total_cores);
    const nRamPct = pctOf(t.used_ram_mb, t.total_ram_mb);
    const nStorPct = t.total_storage_gb > 0 ? pctOf(t.used_storage_gb, t.total_storage_gb) : Math.round(Number(t.thinpool_data_percent) || 0);
    const popId = `node-pop-${idx}`;
    return `<tr>
      <td><span class="as-dot ${dotCls}" title="${esc(st)}"></span><strong>${esc(n.name)}</strong></td>
      <td class="as-mono">${t.total_cores ? `${esc(t.used_cores ?? 0)} / ${esc(t.total_cores)}c <span class="badge ${pctBadgeClass(nCpuPct)}">${nCpuPct}%</span>` : '—'}</td>
      <td class="as-mono">${t.total_ram_mb ? `${esc(fmtRam(t.used_ram_mb))} / ${esc(fmtRam(t.total_ram_mb))} <span class="badge ${pctBadgeClass(nRamPct)}">${nRamPct}%</span>` : '—'}</td>
      <td class="as-mono">${t.total_storage_gb ? `${esc(fmtStorage(t.used_storage_gb))} / ${esc(fmtStorage(t.total_storage_gb))} <span class="badge ${pctBadgeClass(nStorPct)}">${nStorPct}%</span>` : `<span class="badge ${pctBadgeClass(nStorPct)}">${nStorPct}%</span>`}</td>
      <td>
        <button class="button button-ghost button-icon button-sm" type="button" popovertarget="${popId}" title="Node details &amp; actions" aria-label="Node details">${ICONS.more}</button>
        <div id="${popId}" class="popover as-node-popover" popover>
          <div class="popover-header">
            <div class="popover-title">${esc(n.name)}</div>
            <div class="popover-description">Status: ${esc(st)}</div>
          </div>
          <div class="stack" style="--stack-gap: 0.25rem; margin-top: 0.5rem">
            <div class="as-kv-row"><span>Private IP</span><span class="as-mono">${esc(n.private_ip || '—')}</span></div>
            <div class="as-kv-row"><span>Server Subnet</span><span class="as-mono">${esc(n.container_subnet || '—')}</span></div>
            <div class="as-kv-row"><span>Thin-Pool Meta</span><span class="badge ${tpAlert === 'critical' ? 'badge-destructive' : 'badge-secondary'}">${Number(t.thinpool_metadata_percent || 0).toFixed(1)}% (${esc(tpAlert)})</span></div>
            <div class="as-kv-row"><span>LXCFS</span><span class="badge ${n.lxcfs_healthy ? 'badge-secondary' : 'badge-destructive'}">${n.lxcfs_healthy ? 'healthy' : 'unhealthy'}</span></div>
            <div class="as-kv-row"><span>Scheduling</span><span class="badge ${n.cordoned ? 'badge-destructive' : 'badge-secondary'}">${n.cordoned ? 'Cordoned' : 'Active'}</span></div>
            ${isAdmin ? `<hr class="separator" style="margin: 0.375rem 0"><div class="cluster" style="--cluster-gap: 0.375rem">
              <button class="button button-outline button-sm" type="button" data-action="toggle-cordon" data-id="${esc(n.id)}" data-cordoned="${n.cordoned ? '1' : '0'}">${n.cordoned ? 'Uncordon' : 'Drain / Cordon'}</button>
              <button class="button button-destructive button-sm" type="button" data-action="revoke-node-cert" data-id="${esc(n.id)}">Revoke Cert</button>
            </div>` : ''}
          </div>
        </div>
      </td>
    </tr>`;
  }).join('');

  const caCard = state.data.ca && state.data.ca.ca_fingerprint_sha256 ? `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Internal Cluster CA</div>
        <div class="card-description">Pinned SHA-256 fingerprint for zero-trust mTLS node joins and airsailer-tether enrollment</div>
      </div>
      <div class="card-content">
        <code class="as-code-block">sha256:${esc(state.data.ca.ca_fingerprint_sha256)}</code>
      </div>
    </div>` : '';

  const ticketsCard = isAdmin && tickets.length > 0 ? `
    <div class="card">
      <div class="card-header">
        <div class="card-title">Active Ephemeral Join Tickets</div>
        <div class="card-description">Port 9444 is open in nftables exclusively for these whitelisted source IPs</div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Node</th><th>Whitelisted IP</th><th>Mode</th><th>Allocated WG IP</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${tickets.map(t => `<tr>
              <td>${esc(t.node_name)}</td>
              <td class="as-mono">${esc(t.expected_ip)}</td>
              <td><span class="badge badge-outline">${esc(t.network_mode)}</span></td>
              <td class="as-mono">${esc(t.allocated_wg_ip || '—')}</td>
              <td><span class="badge badge-secondary">${esc(t.status)}</span></td>
              <td><button class="button button-destructive button-sm" type="button" data-action="revoke-ticket" data-id="${esc(t.id)}">Revoke</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    </div>` : '';

  const regionBar = `
    <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
      <select class="select" id="cluster_filter" style="max-width: 18rem">
        <option value="" ${!activeCls ? 'selected' : ''}>All Regions (${clusters.length})</option>
        ${clusters.map(c => `<option value="${esc(c.id)}" ${c.id === activeCls ? 'selected' : ''}>${esc(c.display_name)} (${esc(c.code)})</option>`).join('')}
      </select>
      ${isAdmin ? `<button class="button button-outline button-sm" type="button" data-action="open-modal" data-modal="cluster_create">+ New Region</button>` : ''}
    </div>`;

  return `${regionBar}${attentionBanner}${statsHtml}
    <div class="card">
      <div class="card-header">
        <div class="card-title">Cluster Nodes</div>
        <div class="card-description">Live mTLS heartbeat telemetry across WireGuard mesh &amp; local nodes</div>
        ${isAdmin ? `<div class="card-action"><div class="cluster" style="--cluster-gap: 0.5rem">
          <button class="button button-sm" type="button" data-action="open-modal" data-modal="join_ticket">+ Join Node</button>
          <button class="button button-outline button-sm" type="button" data-action="open-modal" data-modal="node">Manual Register</button>
        </div></div>` : ''}
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Node</th><th>CPU (Used / Total)</th><th>Memory (Used / Total)</th><th>Storage (Used / Total)</th><th>Details</th></tr></thead>
            <tbody>${nodesRows || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No nodes registered yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
    ${ticketsCard}
    ${caCard}`;
}

function renderTabBody() {
  const rows = state.data[state.tab] || [];
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  if (state.tab === 'nodes') return renderNodesTab(isAdmin);

  if (state.tab === 'plans') {
    const fp = state.data.flexPricing || { cpu_cents_mo: 800, ram_gb_cents_mo: 400, ssd_gb_cents_mo: 20, hdd_gb_cents_mo: 5 };
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Pre-Configured Server Plans</div>
        <div class="card-description">Fixed packages with SSD/NVMe or HDD storage tiers. Internal CPU share % is hidden from regular users.</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="plan_create">+ Add Plan</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Plan</th><th>Storage Tier</th><th>vCPUs</th><th>Internal CPU Share</th><th>RAM</th><th>Disk</th><th>Price / mo</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(p => `<tr>
              <td><strong>${esc(p.name)}</strong></td>
              <td><span class="badge ${p.storage_tier === 'ssd' ? 'badge-secondary' : 'badge-outline'}">${esc(p.storage_tier.toUpperCase())}</span></td>
              <td class="as-mono">${esc(p.vcpus)}</td>
              <td class="as-mono"><span class="badge badge-outline">${esc(p.cpu_share_pct ?? 100)}%</span></td>
              <td>${esc(fmtRam(p.ram_mb))}</td>
              <td>${esc(p.disk_gb)} GiB</td>
              <td class="as-mono">${esc(fmtMoney(p.price_cents_mo))}</td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-plan" data-id="${esc(p.id)}">Delete</button></td>
            </tr>`).join('') || '<tr><td colspan="8" style="text-align: center; color: var(--muted-foreground)">No plans configured</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title">Flexible Dedicated Pricing</div>
        <div class="card-description">Per-unit monthly pricing for custom 100%-dedicated Cloud Servers</div>
      </div>
      <div class="card-content">
        <div class="as-grid-2" style="margin-bottom: 0.75rem">
          <div class="field"><label class="label" for="fp_cpu">USD / Exclusive CPU / mo</label><input class="input" id="fp_cpu" type="number" step="0.01" value="${(fp.cpu_cents_mo / 100).toFixed(2)}"></div>
          <div class="field"><label class="label" for="fp_ram">USD / GiB RAM / mo</label><input class="input" id="fp_ram" type="number" step="0.01" value="${(fp.ram_gb_cents_mo / 100).toFixed(2)}"></div>
          <div class="field"><label class="label" for="fp_ssd">USD / GiB SSD-NVMe / mo</label><input class="input" id="fp_ssd" type="number" step="0.01" value="${(fp.ssd_gb_cents_mo / 100).toFixed(2)}"></div>
          <div class="field"><label class="label" for="fp_hdd">USD / GiB HDD / mo</label><input class="input" id="fp_hdd" type="number" step="0.01" value="${(fp.hdd_gb_cents_mo / 100).toFixed(2)}"></div>
        </div>
        <button class="button button-sm" type="button" data-action="submit-flex-pricing">Save Flexible Pricing</button>
      </div>
    </div>`;
  }

  if (state.tab === 'templates') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">LXC Image Templates</div>
        <div class="card-description">Manage distributions, releases, and optional version prefixes displayed in container provisioning</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="template_create">+ Add Template</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Distro</th><th>Release</th><th>Version Prefix</th><th>Display Label</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(t => `<tr>
              <td><strong>${esc(t.distro)}</strong></td>
              <td class="as-mono">${esc(t.release)}</td>
              <td class="as-mono">${esc(t.version_prefix || '—')}</td>
              <td>${esc(formatTemplateRelease(t))}</td>
              <td><span class="badge ${t.enabled ? 'badge-secondary' : 'badge-outline'}">${t.enabled ? 'Enabled' : 'Disabled'}</span></td>
              <td><div class="cluster" style="--cluster-gap: 0.25rem">
                <button class="button button-outline button-sm" type="button" data-action="open-edit-template" data-id="${esc(t.id)}" data-distro="${esc(t.distro)}" data-release="${esc(t.release)}" data-ver="${esc(t.version_prefix || '')}" data-en="${t.enabled ? '1' : '0'}">Edit</button>
                <button class="button button-destructive button-sm" type="button" data-action="delete-template" data-id="${esc(t.id)}">Delete</button>
              </div></td>
            </tr>`).join('') || '<tr><td colspan="6" style="text-align: center; color: var(--muted-foreground)">No templates configured</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'computing') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Cloud Servers</div>
        <div class="card-description">Dedicated-resource cloud servers with live resize and instant cloning</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="container">+ New Server</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>CPU</th><th>RAM</th><th>Disk</th><th>IP</th><th>State</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(c => `<tr>
              <td><strong>${esc(c.name)}</strong></td>
              <td><span class="badge badge-outline">${c.shared_cpu ? esc(Number(c.millicores) / 1000) + ' shared' : esc(Number(c.vcpus)) + ' excl'}</span></td>
              <td>${esc(fmtRam(c.ram_mb))}</td>
              <td>${esc(Number(c.disk_gb))} GiB</td>
              <td class="as-mono">${esc(c.primary_ip || '—')}</td>
              <td><span class="as-dot ${c.state === 'RUNNING' ? 'as-dot-ok' : 'as-dot-err'}"></span>${esc(c.state)}</td>
              <td><div class="cluster" style="--cluster-gap: 0.25rem">
                <button class="button button-outline button-sm" type="button" data-action="ct-action" data-id="${esc(c.id)}" data-op="start">Start</button>
                <button class="button button-outline button-sm" type="button" data-action="ct-action" data-id="${esc(c.id)}" data-op="stop">Stop</button>
                <button class="button button-ghost button-sm" type="button" data-action="ct-stats" data-id="${esc(c.id)}" data-name="${esc(c.name)}">Stats</button>
                <button class="button button-ghost button-sm" type="button" data-action="open-monitor" data-id="${esc(c.id)}" data-name="${esc(c.name)}">Monitor</button>
                <button class="button button-ghost button-sm" type="button" data-action="open-resize" data-id="${esc(c.id)}" data-name="${esc(c.name)}" data-ram="${esc(c.ram_mb)}" data-disk="${esc(c.disk_gb)}">Resize</button>
                <button class="button button-ghost button-sm" type="button" data-action="open-clone" data-id="${esc(c.id)}" data-name="${esc(c.name)}">Clone</button>
                <button class="button button-destructive button-sm" type="button" data-action="ct-action" data-id="${esc(c.id)}" data-op="delete">Delete</button>
              </div></td>
            </tr>`).join('') || '<tr><td colspan="7" style="text-align: center; color: var(--muted-foreground)">No containers provisioned yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'admin_ops') {
    const sm = state.data.smtp || { host: '', port: 587, tls_mode: 'starttls', username: '', from_email: '', password_configured: false };
    const supOn = !!(state.features && state.features.support_enabled);
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Email (SMTP) &amp; Optional Support Service</div>
        <div class="card-description">Configure outbound SMTP for password recovery &amp; alerts, and toggle the built-in Support Desk</div>
      </div>
      <div class="card-content">
        <div class="as-grid-2" style="margin-bottom: 0.75rem">
          <div class="field"><label class="label" for="sm_host">SMTP Host</label><input class="input as-mono" id="sm_host" value="${esc(sm.host || '')}" placeholder="smtp.example.com"></div>
          <div class="field"><label class="label" for="sm_port">SMTP Port</label><input class="input" id="sm_port" type="number" value="${esc(sm.port || 587)}"></div>
          <div class="field"><label class="label" for="sm_tls">TLS Mode</label><select class="select" id="sm_tls"><option value="starttls" ${sm.tls_mode === 'starttls' ? 'selected' : ''}>STARTTLS</option><option value="tls" ${sm.tls_mode === 'tls' ? 'selected' : ''}>Implicit TLS</option><option value="none" ${sm.tls_mode === 'none' ? 'selected' : ''}>None</option></select></div>
          <div class="field"><label class="label" for="sm_from">From Email</label><input class="input" id="sm_from" value="${esc(sm.from_email || '')}" placeholder="noreply@airsailer.io"></div>
          <div class="field"><label class="label" for="sm_user">SMTP Username</label><input class="input" id="sm_user" value="${esc(sm.username || '')}"></div>
          <div class="field"><label class="label" for="sm_pass">SMTP Password ${sm.password_configured ? '(configured — leave blank to keep)' : ''}</label><input class="input" id="sm_pass" type="password"></div>
        </div>
        <div class="field" style="max-width: 22rem; margin-bottom: 0.75rem">
          <label class="label" for="sup_en">Built-In Support Desk</label>
          <select class="select" id="sup_en"><option value="0" ${!supOn ? 'selected' : ''}>Disabled (Hidden from users)</option><option value="1" ${supOn ? 'selected' : ''}>Enabled (Visible to users &amp; staff)</option></select>
        </div>
        <button class="button button-sm" type="button" data-action="submit-smtp-support">Save Settings</button>
      </div>
    </div>`;
  }

  if (state.tab === 'support') {
    const tks = state.data.supportTickets || [];
    const activeTk = tks.find(t => t.id === state.data.activeTicketId) || null;
    const msgs = state.data.supportMessages || [];
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Support Requests</div>
        <div class="card-description">Open tickets ordered oldest-first so waiting customers are always prioritized</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="support_ticket">+ New Ticket</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Subject</th><th>Customer</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${tks.map(t => `<tr>
              <td><strong>${esc(t.subject)}</strong> ${t.id === state.data.activeTicketId ? '<span class="badge badge-secondary">Selected</span>' : ''}</td>
              <td class="as-mono">${esc(t.user_email || t.user_id)}</td>
              <td><span class="badge ${t.status === 'closed' ? 'badge-outline' : 'badge-secondary'}">${esc(t.status)}</span></td>
              <td><div class="cluster" style="--cluster-gap: 0.25rem">
                <button class="button button-outline button-sm" type="button" data-action="select-ticket" data-id="${esc(t.id)}">Open</button>
                ${isAdmin && t.status !== 'closed' ? `<button class="button button-ghost button-sm" type="button" data-action="ticket-action" data-id="${esc(t.id)}" data-op="take">Take</button>` : ''}
                ${t.status !== 'closed' ? `<button class="button button-ghost button-sm" type="button" data-action="ticket-action" data-id="${esc(t.id)}" data-op="close">Close</button>` : ''}
              </div></td>
            </tr>`).join('') || '<tr><td colspan="4" style="text-align: center; color: var(--muted-foreground)">No support tickets</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
    ${activeTk ? `<div class="card">
      <div class="card-header">
        <div class="card-title">${esc(activeTk.subject)}</div>
        <div class="card-description">Status: ${esc(activeTk.status)}</div>
      </div>
      <div class="card-content">
        <div class="stack" style="--stack-gap: 0.5rem; margin-bottom: 0.75rem">
          ${msgs.map(m => `<div style="padding: 0.5rem 0.75rem; border: 1px solid var(--border); border-radius: var(--radius)"><span class="badge badge-outline">${esc(m.sender_kind)}</span> <div style="margin-top: 0.25rem">${esc(m.body)}</div></div>`).join('')}
        </div>
        ${activeTk.status !== 'closed' ? `<div class="cluster" style="--cluster-gap: 0.5rem"><input class="input" id="sr_msg" placeholder="Write a reply..." style="flex: 1"><button class="button button-sm" type="button" data-action="submit-support-reply">Send Reply</button></div>` : ''}
      </div>
    </div>` : ''}`;
  }

  if (state.tab === 'admin_dns') {
    const cfg = state.data.adminDns || { dns_enabled: false, dns_base_domain: 'ns.airsailer.io', nameservers: [] };
    const nss = cfg.nameservers || [];
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Managed DNS Service Configuration</div>
        <div class="card-description">Enable or disable the optional authoritative DNS service for platform users and configure the base nameserver domain</div>
      </div>
      <div class="card-content">
        <div class="as-grid-2" style="margin-bottom: 0.75rem">
          <div class="field"><label class="label" for="ad_en">DNS Service Status</label><select class="select" id="ad_en"><option value="0" ${!cfg.dns_enabled ? 'selected' : ''}>Disabled (Hidden from users)</option><option value="1" ${cfg.dns_enabled ? 'selected' : ''}>Enabled (Visible to users)</option></select></div>
          <div class="field"><label class="label" for="ad_base">Base Nameserver Domain</label><input class="input as-mono" id="ad_base" value="${esc(cfg.dns_base_domain || 'ns.airsailer.io')}" placeholder="ns.airsailer.io"></div>
        </div>
        <button class="button button-sm" type="button" data-action="submit-admin-dns-cfg">Save Configuration</button>
      </div>
    </div>
    <div class="card">
      <div class="card-header">
        <div class="card-title">DNS Cluster Nameservers</div>
        <div class="card-description">Assign named nameserver hostnames (e.g. mountain.ns.airsailer.io, flowers.ns.airsailer.io) to nodes serving authoritative DNS</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="admin_dns_ns">+ Add Nameserver</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Label</th><th>FQDN</th><th>Public IP</th><th>Node</th><th>Actions</th></tr></thead>
            <tbody>${nss.map(ns => `<tr>
              <td><strong>${esc(ns.label)}</strong></td>
              <td class="as-mono">${esc(ns.fqdn)}</td>
              <td class="as-mono">${esc(ns.public_ip || '—')}</td>
              <td class="as-mono">${esc(ns.node_id || '—')}</td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-admin-dns-ns" data-id="${esc(ns.id)}">Remove</button></td>
            </tr>`).join('') || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No nameservers registered yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'dns') {
    const zones = state.data.dns || [];
    const activeZone = zones.find(z => z.id === state.data.activeZoneId) || null;
    const records = state.data.dnsRecords || [];
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">DNS Zones</div>
        <div class="card-description">Authoritative domains with nameserver ownership verification and automatic service records</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="dns_zone">+ New Zone</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Domain</th><th>Status</th><th>Assigned Nameservers</th><th>Serial</th><th>Actions</th></tr></thead>
            <tbody>${zones.map(z => `<tr>
              <td><strong>${esc(z.domain)}</strong> ${z.id === state.data.activeZoneId ? '<span class="badge badge-secondary">Selected</span>' : ''}</td>
              <td><span class="badge ${z.status === 'active' ? 'badge-secondary' : 'badge-outline'}">${z.status === 'active' ? 'Active' : 'Pending NS'}</span></td>
              <td class="as-mono">${esc(z.assigned_ns_json || '[]')}</td>
              <td class="as-mono">${esc(z.serial)}</td>
              <td><div class="cluster" style="--cluster-gap: 0.25rem">
                <button class="button button-outline button-sm" type="button" data-action="select-dns-zone" data-id="${esc(z.id)}">Records</button>
                ${z.status !== 'active' ? `<button class="button button-outline button-sm" type="button" data-action="verify-dns-zone" data-id="${esc(z.id)}">Verify NS</button>` : ''}
                <button class="button button-ghost button-sm" type="button" data-action="preview-zonefile" data-id="${esc(z.id)}" data-domain="${esc(z.domain)}">Zonefile</button>
                <button class="button button-destructive button-sm" type="button" data-action="delete-dns-zone" data-id="${esc(z.id)}">Delete</button>
              </div></td>
            </tr>`).join('') || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No DNS zones configured yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
    ${activeZone ? `<div class="card">
      <div class="card-header">
        <div class="card-title">Records — ${esc(activeZone.domain)}</div>
        <div class="card-description">${activeZone.status === 'active' ? 'Zone is active and propagating.' : 'Pending nameserver verification — records can be pre-configured or imported from BIND, and will propagate once NS records match.'}</div>
        <div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem">
          <button class="button button-outline button-sm" type="button" data-action="open-modal" data-modal="dns_bind_import">Import BIND</button>
          <button class="button button-sm" type="button" data-action="open-modal" data-modal="dns_record">+ Add Record</button>
        </div></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Type</th><th>Value</th><th>TTL</th><th>Origin</th><th>Actions</th></tr></thead>
            <tbody>${records.map(r => `<tr>
              <td class="as-mono">${esc(r.name)}</td>
              <td><span class="badge badge-outline">${esc(r.rtype)}</span></td>
              <td class="as-mono">${esc(r.value)}</td>
              <td class="as-mono">${esc(r.ttl)}s</td>
              <td>${r.managed_by_service_id ? '<span class="badge badge-secondary">Auto-managed</span>' : '<span class="badge badge-outline">Manual</span>'}</td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-dns-record" data-zone="${esc(activeZone.id)}" data-id="${esc(r.id)}" data-managed="${r.managed_by_service_id ? '1' : '0'}">Delete</button></td>
            </tr>`).join('') || '<tr><td colspan="6" style="text-align: center; color: var(--muted-foreground)">No records in this zone</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>` : ''}`;
  }

  if (state.tab === 'databases' || state.tab === 'cache' || state.tab === 'storage') {
    const meta = {
      databases: { title: 'Managed Databases', desc: 'MongoDB (single & 3-node PSS Replica Set), PostgreSQL, and MariaDB provisioned as isolated LXC services', cat: 'database', btn: '+ Deploy Database' },
      cache: { title: 'Cache & Events', desc: 'Valkey (single & 6-node cluster), Microsoft Garnet (single & 6-node cluster), NATS.io, and LavinMQ', cat: 'cache_events', btn: '+ Deploy Cache / Broker' },
      storage: { title: 'Object Storage', desc: 'Garage S3-compatible object storage (single-node and 3-node HA cluster)', cat: 'object_storage', btn: '+ Deploy Object Storage' }
    }[state.tab];
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">${esc(meta.title)}</div>
        <div class="card-description">${esc(meta.desc)}</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-service-modal" data-category="${esc(meta.cat)}" data-tab="${esc(state.tab)}">${esc(meta.btn)}</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Recipe</th><th>Topology</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(s => `<tr>
              <td><strong>${esc(s.name)}</strong></td>
              <td><span class="badge badge-outline">${esc(s.recipe)}</span></td>
              <td><span class="badge badge-secondary">${esc(s.topology)}</span></td>
              <td><span class="as-dot ${s.status === 'RUNNING' ? 'as-dot-ok' : 'as-dot-warn'}"></span>${esc(s.status)}</td>
              <td><div class="cluster" style="--cluster-gap: 0.25rem">
                <button class="button button-ghost button-sm" type="button" data-action="inspect-service" data-name="${esc(s.name)}" data-config="${esc(s.config_json)}">Inspect Plan</button>
                <button class="button button-destructive button-sm" type="button" data-action="delete-service" data-id="${esc(s.id)}" data-tab="${esc(state.tab)}">Delete</button>
              </div></td>
            </tr>`).join('') || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No managed services deployed yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'orgs') {
    const orgs = state.data.orgs || [];
    const activeOrg = orgs.find(o => o.id === state.data.activeOrgId) || null;
    const members = state.data.orgMembers || [];
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Organizations</div>
        <div class="card-description">Multi-tenant teams sharing projects and infrastructure permissions</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="org">+ New Organization</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>ID</th><th>Actions</th></tr></thead>
            <tbody>${orgs.map(o => `<tr>
              <td><strong>${esc(o.name)}</strong> ${o.id === state.data.activeOrgId ? '<span class="badge badge-secondary">Selected</span>' : ''}</td>
              <td class="as-mono">${esc(o.id)}</td>
              <td><button class="button button-outline button-sm" type="button" data-action="select-org" data-id="${esc(o.id)}">Members</button></td>
            </tr>`).join('') || '<tr><td colspan="3" style="text-align: center; color: var(--muted-foreground)">No organizations yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>
    ${activeOrg ? `<div class="card">
      <div class="card-header">
        <div class="card-title">Members — ${esc(activeOrg.name)}</div>
        <div class="card-description">Invite existing platform users as org admins or members</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="org_member">+ Add Member</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
            <tbody>${members.map(m => `<tr>
              <td>${esc(m.email)}</td>
              <td><span class="badge badge-outline">${esc(m.role)}</span></td>
              <td><button class="button button-destructive button-sm" type="button" data-action="remove-org-member" data-org="${esc(activeOrg.id)}" data-uid="${esc(m.user_id)}">Remove</button></td>
            </tr>`).join('') || '<tr><td colspan="3" style="text-align: center; color: var(--muted-foreground)">No members listed</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>` : ''}`;
  }

  if (state.tab === 'applications') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Applications</div>
        <div class="card-description">HTTP(S) and TCP routing with automatic high availability across cluster nodes</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="proxy">+ New Route</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Kind</th><th>Visibility</th><th>Port</th><th>Domains</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(p => `<tr>
              <td><strong>${esc(p.name)}</strong></td>
              <td><span class="badge badge-outline">${esc(p.kind)}</span></td>
              <td><span class="badge badge-secondary">${esc(p.visibility)}</span></td>
              <td class="as-mono">${esc(Number(p.listen_port))}</td>
              <td class="as-mono">${esc(p.domains_json)}</td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-proxy" data-id="${esc(p.id)}">Delete</button></td>
            </tr>`).join('') || '<tr><td colspan="6" style="text-align: center; color: var(--muted-foreground)">No proxies configured</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'certificates') {
    const expIds = new Set((state.data.expiring || []).map(x => x.id));
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">TLS Certificates</div>
        <div class="card-description">Self-signed, Cloudflare Origin, and ACME certificates synced to edge nodes</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="cert">+ New Certificate</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Mode</th><th>Domains</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(c => `<tr>
              <td><strong>${esc(c.name)}</strong></td>
              <td><span class="badge badge-outline">${esc(c.mode)}</span></td>
              <td class="as-mono">${esc(c.domains_json)}</td>
              <td><span class="badge ${expIds.has(c.id) ? 'badge-destructive' : 'badge-secondary'}">${expIds.has(c.id) ? 'Renewal due' : 'Valid'}</span></td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-cert" data-id="${esc(c.id)}">Delete</button></td>
            </tr>`).join('') || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No certificates stored</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'tether') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Airsailer Tether Devices</div>
        <div class="card-description">Zero-trust mTLS admin workstations authorized to reach this control plane without exposing port 8080</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="tether_ticket">+ Enroll Tether Device</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Device Name</th><th>Device ID</th><th>Cert Serial</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(d => `<tr>
              <td><strong>${esc(d.name)}</strong></td>
              <td class="as-mono">${esc(d.id)}</td>
              <td class="as-mono">${esc(d.serial_hex)}</td>
              <td><span class="badge ${d.revoked ? 'badge-destructive' : 'badge-secondary'}">${d.revoked ? 'Revoked' : 'Active'}</span></td>
              <td>${d.revoked ? '—' : `<button class="button button-destructive button-sm" type="button" data-action="revoke-tether" data-id="${esc(d.id)}">Revoke</button>`}</td>
            </tr>`).join('') || '<tr><td colspan="5" style="text-align: center; color: var(--muted-foreground)">No airsailer-tether devices enrolled yet</td></tr>'}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  if (state.tab === 'users') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Users</div>
        <div class="card-description">Platform accounts with role-based access control and mandatory TOTP 2FA</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="user">+ New User</button></div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Email</th><th>Role</th><th>2FA</th><th>Actions</th></tr></thead>
            <tbody>${rows.map(u => `<tr>
              <td>${esc(u.email)}</td>
              <td><span class="badge badge-outline">${esc(u.role)}</span></td>
              <td><span class="badge ${u.totp_enabled ? 'badge-secondary' : 'badge-outline'}">${u.totp_enabled ? 'Enabled' : 'Off'}</span></td>
              <td><button class="button button-destructive button-sm" type="button" data-action="delete-user" data-id="${esc(u.id)}">Delete</button></td>
            </tr>`).join('')}</tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  return `<div class="card">
    <div class="card-header">
      <div class="card-title">Audit Log</div>
      <div class="card-description">Immutable record of authentication, cluster, and infrastructure mutations</div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Action</th><th>Target</th><th>Actor</th></tr></thead>
          <tbody>${rows.map(a => `<tr>
            <td class="as-mono">${esc(a.action)}</td>
            <td class="as-mono">${esc(a.target)}</td>
            <td class="as-mono">${esc(a.actor_user_id)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  </div>`;
}

function renderModal() {
  if (!state.modal) return '';
  const m = state.modal;
  let title = '';
  let desc = '';
  let body = '';

  if (m.kind === 'join_ticket') {
    title = 'Join New Cluster Node';
    desc = 'Opens port 9444 in nftables exclusively for the target IP and issues a single-use token + CA pin.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="jt_name">Node Name</label><input class="input" id="jt_name" placeholder="wing5"></div>
        <div class="field"><label class="label" for="jt_ip">Expected Source IP</label><input class="input as-mono" id="jt_ip" placeholder="203.0.113.20"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="jt_mode">Network Mode</label><select class="select" id="jt_mode"><option value="wireguard">WireGuard Mesh</option><option value="lan">Private LAN</option></select></div>
        <div class="field"><label class="label" for="jt_ttl">TTL (seconds)</label><input class="input" id="jt_ttl" type="number" value="300"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-join-ticket">Issue Ephemeral Ticket</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'join_ticket_result') {
    title = 'Run on Joining Node';
    desc = 'This single-use command expires automatically and closes port 9444 upon completion.';
    body = `<div class="field-group">
      <div class="field"><label class="label">Allocated WireGuard IP</label><div class="as-mono">${esc(m.ticket.allocated_wg_ip || 'LAN')} (${esc(m.ticket.allocated_subnet || '—')})</div></div>
      <div class="field"><label class="label">Join Command</label><code class="as-code-block">${esc(m.ticket.join_command)}</code></div>
      <div class="cluster"><button class="button" type="button" data-action="close-modal">Done</button></div>
    </div>`;
  } else if (m.kind === 'tether_ticket') {
    title = 'Enroll Airsailer Tether Device';
    desc = 'Authorizes a workstation IP temporarily on port 9444 to mint a revocable Cluster CA mTLS client certificate.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="tt_name">Device Name</label><input class="input" id="tt_name" placeholder="paulo-laptop"></div>
        <div class="field"><label class="label" for="tt_ip">Your Public IP</label><input class="input as-mono" id="tt_ip" placeholder="198.51.100.42"></div>
      </div>
      <div class="field"><label class="label" for="tt_ttl">TTL (seconds)</label><input class="input" id="tt_ttl" type="number" value="300"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-tether-ticket">Issue Enrollment Ticket</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'tether_ticket_result') {
    title = 'Run on Your Workstation';
    desc = 'Enrolls your workstation with pinned Cluster CA mTLS credentials, then opens a local UI tunnel.';
    body = `<div class="field-group">
      <div class="field"><label class="label">1. Enroll Device (single-use)</label><code class="as-code-block">${esc(m.ticket.enroll_command)}</code></div>
      <div class="field"><label class="label">2. Open Secure Local Web UI</label><code class="as-code-block">airsailer-tether ui</code></div>
      <div class="cluster"><button class="button" type="button" data-action="close-modal">Done</button></div>
    </div>`;
  } else if (m.kind === 'node') {
    title = 'Register Cluster Node';
    desc = 'Manually register an existing agent endpoint.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="n_name">Node Name</label><input class="input" id="n_name" placeholder="node-1"></div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="n_priv">Private IP</label><input class="input as-mono" id="n_priv" placeholder="10.99.0.1"></div>
        <div class="field"><label class="label" for="n_pub">Public IP</label><input class="input as-mono" id="n_pub" placeholder="203.0.113.10"></div>
      </div>
      <div class="field"><label class="label" for="n_url">Agent URL</label><input class="input as-mono" id="n_url" placeholder="https://10.99.0.1:9443"></div>
      <div class="field"><label class="label" for="n_sub">Container Subnet</label><input class="input as-mono" id="n_sub" value="10.100.1.0/24"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-node">Register</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'container') {
    const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
    const clusters = state.data.clusters || [];
    const nodes = state.data.nodes || [];
    const plans = (state.data.plans || []).filter(p => p.enabled !== false);
    const ssdPlans = plans.filter(p => p.storage_tier === 'ssd');
    const activePlans = ssdPlans.length ? ssdPlans : plans;
    const clsOpts = (clusters.length ? clusters : [{ id: 'cls_hil1', code: 'hil1', display_name: 'US West — Hillsboro 1' }])
      .map(c => `<option value="${esc(c.id)}">${esc(c.display_name)} (${esc(c.code)})</option>`).join('');
    const nodeOpts = `<option value="">Auto-place (Recommended)</option>` + nodes.map(n => `<option value="${esc(n.id)}">${esc(n.name)} (${esc(n.container_subnet)})</option>`).join('');
    const distros = getDistinctDistros();
    const firstDistro = distros[0];
    const releases = getReleasesForDistro(firstDistro);
    const distroOpts = distros.map(d => `<option value="${esc(d)}">${esc(d)}</option>`).join('');
    const relOpts = releases.map(t => `<option value="${esc(t.release)}">${esc(formatTemplateRelease(t))}</option>`).join('');
    const planOpts = activePlans.map(p => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.vcpus)} vCPU, ${esc(fmtRam(p.ram_mb))}, ${esc(p.disk_gb)} GiB ${esc(p.storage_tier.toUpperCase())} · ${esc(fmtMoney(p.price_cents_mo))}/mo</option>`).join('');
    const fp = state.data.flexPricing || { cpu_cents_mo: 800, ram_gb_cents_mo: 400, ssd_gb_cents_mo: 20, hdd_gb_cents_mo: 5 };
    const initFlexEst = fmtMoney(2 * fp.cpu_cents_mo + 4 * fp.ram_gb_cents_mo + 40 * fp.ssd_gb_cents_mo);
    title = 'Create Cloud Server';
    desc = 'Choose a pre-configured plan or customize dedicated exclusive resources.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="c_cluster">Region</label><select class="select" id="c_cluster">${clsOpts}</select></div>
        <div class="field"><label class="label" for="c_name">Server Name</label><input class="input" id="c_name" placeholder="api-01"></div>
      </div>
      ${isAdmin ? `<div class="field"><label class="label" for="c_node">Placement Node (Admin Override)</label><select class="select" id="c_node">${nodeOpts}</select></div>` : `<input type="hidden" id="c_node" value="">`}
      <div class="as-grid-2">
        <div class="field"><label class="label" for="c_tpl">Distro</label><select class="select" id="c_tpl">${distroOpts}</select></div>
        <div class="field"><label class="label" for="c_rel">Release</label><select class="select" id="c_rel">${relOpts}</select></div>
      </div>
      <div class="field"><label class="label" for="c_sizing_mode">Server Type</label><select class="select" id="c_sizing_mode"><option value="plan" selected>Pre-Configured Plan</option><option value="flexible">Flexible (100% Dedicated Resources)</option></select></div>
      <div id="c_plan_box" class="stack" style="--stack-gap: 0.5rem">
        <div class="as-grid-2">
          <div class="field"><label class="label" for="c_plan_tier">Storage Tier</label><select class="select" id="c_plan_tier"><option value="ssd" selected>SSD / NVMe (Fast)</option><option value="hdd">HDD (High-Capacity)</option></select></div>
          <div class="field"><label class="label" for="c_plan">Plan</label><select class="select" id="c_plan">${planOpts}</select></div>
        </div>
      </div>
      <div id="c_flex_box" class="stack" style="--stack-gap: 0.5rem; display: none">
        <div class="as-grid-2">
          <div class="field"><label class="label" for="c_vcpus">Exclusive CPUs</label><input class="input" id="c_vcpus" type="number" min="1" max="24" value="2"></div>
          <div class="field"><label class="label" for="c_ram">RAM (MiB)</label><input class="input" id="c_ram" type="number" min="64" step="512" value="4096"></div>
        </div>
        <div class="as-grid-2">
          <div class="field"><label class="label" for="c_flex_tier">Storage Tier</label><select class="select" id="c_flex_tier"><option value="ssd" selected>SSD / NVMe (Fast)</option><option value="hdd">HDD (Cheap)</option></select></div>
          <div class="field"><label class="label" for="c_disk">Disk (GiB)</label><input class="input" id="c_disk" type="number" min="1" value="40"></div>
        </div>
        <div id="c_flex_est" style="font-size: var(--text-xs); color: var(--muted-foreground)">Estimated dedicated price: ${esc(initFlexEst)} / mo</div>
      </div>
      <div class="field"><label class="label" for="c_ip">Primary IP (optional)</label><input class="input as-mono" id="c_ip" placeholder="10.100.1.10"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-container">Create Server</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'cluster_create') {
    title = 'Create Region / Cluster';
    desc = 'Define a geographic region (e.g. hil2, ash1, gru1) with non-overlapping cluster CIDRs.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="cl_code">Region Code</label><input class="input as-mono" id="cl_code" placeholder="hil2"></div>
        <div class="field"><label class="label" for="cl_dname">Display Name</label><input class="input" id="cl_dname" placeholder="US West — Hillsboro 2"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="cl_country">Country</label><input class="input" id="cl_country" placeholder="US"></div>
        <div class="field"><label class="label" for="cl_city">City</label><input class="input" id="cl_city" placeholder="Hillsboro"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="cl_wg">WireGuard CIDR</label><input class="input as-mono" id="cl_wg" value="100.64.0.0/16"></div>
        <div class="field"><label class="label" for="cl_ct">Container Pool CIDR</label><input class="input as-mono" id="cl_ct" value="10.101.0.0/16"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-cluster">Create Region</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'plan_create') {
    title = 'Add Pre-Configured Plan';
    desc = 'Internal CPU share % is used by the scheduler and never shown to regular users.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="pl_name">Plan Name</label><input class="input as-mono" id="pl_name" placeholder="cs.micro"></div>
        <div class="field"><label class="label" for="pl_tier">Storage Tier</label><select class="select" id="pl_tier"><option value="ssd" selected>SSD / NVMe</option><option value="hdd">HDD</option></select></div>
      </div>
      <div class="as-grid-3">
        <div class="field"><label class="label" for="pl_cpu">vCPUs</label><input class="input" id="pl_cpu" type="number" min="1" value="1"></div>
        <div class="field"><label class="label" for="pl_share">Internal CPU %</label><select class="select" id="pl_share"><option value="25" selected>25%</option><option value="50">50%</option><option value="100">100% (Exclusive)</option></select></div>
        <div class="field"><label class="label" for="pl_price">Price (USD/mo)</label><input class="input" id="pl_price" type="number" step="0.01" value="10.00"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="pl_ram">RAM (MiB)</label><input class="input" id="pl_ram" type="number" min="64" value="2048"></div>
        <div class="field"><label class="label" for="pl_disk">Disk (GiB)</label><input class="input" id="pl_disk" type="number" min="1" value="50"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-plan">Add Plan</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'template_create') {
    title = 'Add Container Template';
    desc = 'Register an LXC distro/release entry with an optional display version prefix.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="tp_distro">Distro</label><input class="input" id="tp_distro" placeholder="debian"></div>
        <div class="field"><label class="label" for="tp_rel">Release</label><input class="input" id="tp_rel" placeholder="trixie"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="tp_ver">Version Prefix (optional)</label><input class="input" id="tp_ver" placeholder="13"></div>
        <div class="field"><label class="label" for="tp_en">Status</label><select class="select" id="tp_en"><option value="1" selected>Enabled</option><option value="0">Disabled</option></select></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-template">Add Template</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'template_edit') {
    title = `Edit Template — ${m.distro} / ${m.release}`;
    desc = 'Set an optional version prefix (shown as "<version> - <release>") or enable/disable this image.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="tpe_ver">Version Prefix (optional)</label><input class="input" id="tpe_ver" value="${esc(m.ver || '')}" placeholder="13"></div>
        <div class="field"><label class="label" for="tpe_en">Status</label><select class="select" id="tpe_en"><option value="1" ${m.en === '1' ? 'selected' : ''}>Enabled</option><option value="0" ${m.en === '0' ? 'selected' : ''}>Disabled</option></select></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-edit-template">Save</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'container_stats') {
    title = `Live Stats — ${m.name}`;
    desc = 'Real-time cgroup2 memory and PID counters from the host agent.';
    body = `<div class="field-group">
      <code class="as-code-block">${esc(JSON.stringify(m.stats, null, 2))}</code>
      <div class="cluster"><button class="button" type="button" data-action="close-modal">Close</button></div>
    </div>`;
  } else if (m.kind === 'container_resize') {
    title = `Online Resize — ${m.name}`;
    desc = 'Grow disk online (EXT4_IOC_RESIZE_FS) and/or adjust live cgroup2 memory limit with zero downtime.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="rs_disk">Disk (GiB)</label><input class="input" id="rs_disk" type="number" value="${esc(m.disk)}"></div>
        <div class="field"><label class="label" for="rs_ram">RAM (MiB)</label><input class="input" id="rs_ram" type="number" value="${esc(m.ram)}"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-resize">Apply Online Resize</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'container_clone') {
    title = `Thin-Snapshot Clone — ${m.name}`;
    desc = 'Creates an instant LVM thin-snapshot copy with sanitized network config.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="cl_name">Target Container Name</label><input class="input" id="cl_name" value="${esc(m.name)}-clone"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-clone">Clone Container</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'proxy') {
    const certOpts = `<option value="">None (HTTP only)</option>` + (state.data.certificates || []).map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    title = 'Create HA Proxy';
    desc = 'Reconciles a same-host-first Nginx proxy across all cluster nodes.';
    body = `<div class="field-group">
      <div class="as-grid-3">
        <div class="field"><label class="label" for="p_name">Name</label><input class="input" id="p_name" placeholder="app-api"></div>
        <div class="field"><label class="label" for="p_kind">Kind</label><select class="select" id="p_kind"><option value="http">HTTP(S)</option><option value="tcp">TCP Stream</option></select></div>
        <div class="field"><label class="label" for="p_vis">Visibility</label><select class="select" id="p_vis"><option value="public">Public</option><option value="private">Private LAN</option></select></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="p_doms">Domains (comma-separated)</label><input class="input" id="p_doms" placeholder="api.example.com"></div>
        <div class="field"><label class="label" for="p_port">Listen Port</label><input class="input" id="p_port" type="number" value="80"></div>
      </div>
      <div class="field"><label class="label" for="p_cert">TLS Certificate</label><select class="select" id="p_cert">${certOpts}</select></div>
      <div class="field"><label class="label" for="p_back">Backends JSON</label><textarea class="textarea as-mono" id="p_back" rows="2">[{"node_id":"node-1","ip":"10.100.1.10","port":8080}]</textarea></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-proxy">Create &amp; Reconcile</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'cert') {
    title = 'Create / Import TLS Certificate';
    desc = 'Generates an ECDSA self-signed certificate or imports a Cloudflare Origin bundle.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="k_name">Name</label><input class="input" id="k_name" placeholder="app-origin"></div>
        <div class="field"><label class="label" for="k_mode">Mode</label><select class="select" id="k_mode"><option value="self_signed">Self-Signed (ECDSA)</option><option value="cloudflare_origin">Cloudflare Origin</option></select></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="k_dom">Domain</label><input class="input" id="k_dom" placeholder="staging.example.com"></div>
        <div class="field"><label class="label" for="k_days">Days (self-signed)</label><input class="input" id="k_days" type="number" value="365"></div>
      </div>
      <div class="field"><label class="label" for="k_pem">Fullchain PEM (Cloudflare Origin)</label><textarea class="textarea as-mono" id="k_pem" rows="3"></textarea></div>
      <div class="field"><label class="label" for="k_key">Private Key PEM (Cloudflare Origin)</label><textarea class="textarea as-mono" id="k_key" rows="3"></textarea></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-cert">Save &amp; Sync</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'user') {
    title = 'Create User';
    desc = 'Create a new individual user, admin, or super_admin account.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="u_em">Email</label><input class="input" id="u_em" type="email" placeholder="ops@example.com"></div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="u_pw">Password (min 8 chars)</label><input class="input" id="u_pw" type="password"></div>
        <div class="field"><label class="label" for="u_role">Role</label><select class="select" id="u_role"><option value="user">user</option><option value="admin">admin</option><option value="super_admin">super_admin</option></select></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-user">Create</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'totp_setup') {
    title = 'Enable TOTP 2FA';
    desc = 'Add this secret to your authenticator app, then enter the 6-digit code to activate 2FA.';
    body = `<div class="field-group">
      <div class="field"><label class="label">Base32 Secret</label><code class="as-code-block">${esc(m.secret)}</code></div>
      <div class="field"><label class="label">OTPAuth URI</label><input class="input as-mono" readonly value="${esc(m.uri)}"></div>
      <div class="field"><label class="label" for="ts_code">6-Digit Verification Code</label><input class="input as-mono" id="ts_code" maxlength="6" placeholder="123456"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="finish-totp">Activate 2FA</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'project') {
    title = 'Create Project';
    desc = 'Projects isolate containers, networks, proxies, and certificates.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="pr_name">Project Name</label><input class="input" id="pr_name" placeholder="production"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-project">Create</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'dns_zone') {
    title = 'Create Managed DNS Zone';
    desc = 'Registers an authoritative zone managed by NSD or external provider.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="dz_domain">Domain</label><input class="input as-mono" id="dz_domain" placeholder="example.com"></div>
        <div class="field"><label class="label" for="dz_provider">Provider</label><select class="select" id="dz_provider"><option value="nsd">Local NSD</option><option value="cloudflare">Cloudflare</option></select></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-dns-zone">Create Zone</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'dns_record') {
    title = 'Add DNS Record';
    desc = 'Validates record syntax against RFC 1035 and increments the zone SOA serial.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="dr_name">Name (@ for apex)</label><input class="input as-mono" id="dr_name" placeholder="api"></div>
        <div class="field"><label class="label" for="dr_type">Type</label><select class="select" id="dr_type"><option value="A">A</option><option value="AAAA">AAAA</option><option value="CNAME">CNAME</option><option value="TXT">TXT</option><option value="MX">MX</option><option value="SRV">SRV</option><option value="CAA">CAA</option></select></div>
      </div>
      <div class="field"><label class="label" for="dr_value">Value</label><input class="input as-mono" id="dr_value" placeholder="203.0.113.10"></div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="dr_ttl">TTL (seconds)</label><input class="input" id="dr_ttl" type="number" value="300"></div>
        <div class="field"><label class="label" for="dr_prio">Priority (MX/SRV)</label><input class="input" id="dr_prio" type="number" value="0"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-dns-record">Add Record</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'dns_bind_import') {
    title = 'Import BIND Zonefile';
    desc = 'Paste standard BIND records (A, AAAA, CNAME, MX, TXT, SRV, CAA). SOA/NS boilerplate is ignored.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="bi_text">BIND Text</label><textarea class="textarea as-mono" id="bi_text" rows="8" placeholder="$TTL 300\n@ IN A 203.0.113.10\nwww IN CNAME example.com."></textarea></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-bind-import">Import Records</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'admin_dns_ns') {
    const nodeOpts = `<option value="">Standalone / Unbound</option>` + (state.data.nodes || []).map(n => `<option value="${esc(n.id)}">${esc(n.name)} (${esc(n.public_ip || '—')})</option>`).join('');
    title = 'Add DNS Cluster Nameserver';
    desc = 'Creates <label>.<base_domain> (e.g. mountain.ns.airsailer.io).';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="ns_label">Nameserver Label</label><input class="input as-mono" id="ns_label" placeholder="mountain"></div>
        <div class="field"><label class="label" for="ns_ip">Public IP</label><input class="input as-mono" id="ns_ip" placeholder="147.135.39.208"></div>
      </div>
      <div class="field"><label class="label" for="ns_node">Host Node (optional)</label><select class="select" id="ns_node">${nodeOpts}</select></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-admin-dns-ns">Add Nameserver</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'dns_zonefile') {
    title = `RFC 1035 Zonefile — ${m.domain}`;
    desc = 'Rendered deterministically for NSD (nsd-checkzone validated).';
    body = `<div class="field-group">
      <code class="as-code-block">${esc(m.zonefile)}</code>
      <div class="cluster"><button class="button" type="button" data-action="close-modal">Close</button></div>
    </div>`;
  } else if (m.kind === 'service_create') {
    const recs = (state.data.recipes || []).filter(r => r.category === m.category);
    const firstRec = recs[0] ? recs[0].id : 'mongodb';
    const recOpts = recs.map(r => `<option value="${esc(r.id)}">${esc(r.name)} (${esc(r.default_port)})</option>`).join('');
    const cnodeOpts = clusterNodeOptionsForRecipe(firstRec).map(n => `<option value="${n}">${n} Nodes</option>`).join('');
    title = 'Deploy Managed Service';
    desc = 'Compiles a declarative recipe into isolated Cloud Servers and private HA proxy definitions.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="sv_recipe">Engine / Recipe</label><select class="select" id="sv_recipe">${recOpts}</select></div>
        <div class="field"><label class="label" for="sv_topo">Topology</label><select class="select" id="sv_topo"><option value="single">Single Node</option><option value="cluster">HA Cluster</option></select></div>
      </div>
      <div class="field" id="sv_cnodes_wrap" style="display: none"><label class="label" for="sv_cnodes">Cluster Size</label><select class="select" id="sv_cnodes">${cnodeOpts}</select></div>
      <div class="field"><label class="label" for="sv_name">Service Name</label><input class="input" id="sv_name" placeholder="orders-db"></div>
      <div class="as-grid-3">
        <div class="field"><label class="label" for="sv_cpu">vCPUs / node</label><input class="input" id="sv_cpu" type="number" value="2"></div>
        <div class="field"><label class="label" for="sv_ram">RAM (MiB)</label><input class="input" id="sv_ram" type="number" value="2048"></div>
        <div class="field"><label class="label" for="sv_disk">Disk (GiB)</label><input class="input" id="sv_disk" type="number" value="20"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-service" data-tab="${esc(m.tab)}">Plan &amp; Register</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'service_inspect') {
    let pretty = m.config || '{}';
    try { pretty = JSON.stringify(JSON.parse(pretty), null, 2); } catch (_) {}
    title = `Service Plan — ${m.name}`;
    desc = 'Compiled container specs, bootstrap scripts, and connection topology.';
    body = `<div class="field-group">
      <code class="as-code-block">${esc(pretty)}</code>
      <div class="cluster"><button class="button" type="button" data-action="close-modal">Close</button></div>
    </div>`;
  } else if (m.kind === 'org') {
    title = 'Create Organization';
    desc = 'Create a team organization to share projects and invite collaborators.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="og_name">Organization Name</label><input class="input" id="og_name" placeholder="acme-cloud"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-org">Create</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'server_monitor') {
    const mn = m.mon || { enabled: false, check_port: 80, check_path: '/', fail_threshold: 3, max_reboots: 3, window_minutes: 60, cooldown_sec: 60, paused_reason: '', state: 'INACTIVE' };
    title = `Auto-Recovery Monitor — ${m.name}`;
    desc = `Current state: ${mn.state}${mn.paused_reason ? ` (paused: ${mn.paused_reason})` : ''}. Automatically pauses on manual stop and waits for manual reboot cooldown.`;
    body = `<div class="field-group">
      <div class="as-grid-3">
        <div class="field"><label class="label" for="mn_en">Monitor</label><select class="select" id="mn_en"><option value="0" ${!mn.enabled ? 'selected' : ''}>Disabled</option><option value="1" ${mn.enabled ? 'selected' : ''}>Enabled</option></select></div>
        <div class="field"><label class="label" for="mn_port">Check Port</label><input class="input" id="mn_port" type="number" value="${esc(mn.check_port || 80)}"></div>
        <div class="field"><label class="label" for="mn_path">HTTP Path</label><input class="input as-mono" id="mn_path" value="${esc(mn.check_path || '/')}"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="mn_thresh">Failures Before Reboot</label><input class="input" id="mn_thresh" type="number" value="${esc(mn.fail_threshold || 3)}"></div>
        <div class="field"><label class="label" for="mn_maxr">Max Reboots in Window</label><input class="input" id="mn_maxr" type="number" value="${esc(mn.max_reboots || 3)}"></div>
        <div class="field"><label class="label" for="mn_win">Rolling Window (min)</label><input class="input" id="mn_win" type="number" value="${esc(mn.window_minutes || 60)}"></div>
        <div class="field"><label class="label" for="mn_cool">Reboot Cooldown (sec)</label><input class="input" id="mn_cool" type="number" value="${esc(mn.cooldown_sec || 60)}"></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-monitor">Save Monitor</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'support_ticket') {
    title = 'New Support Request';
    desc = 'Our support staff will review your request and notify you upon reply.';
    body = `<div class="field-group">
      <div class="field"><label class="label" for="st_subj">Subject</label><input class="input" id="st_subj" placeholder="Need help with my Cloud Server"></div>
      <div class="field"><label class="label" for="st_msg">Message</label><textarea class="textarea" id="st_msg" rows="4"></textarea></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-support-ticket">Submit Ticket</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'confirm_action') {
    title = m.title || 'Confirm Action';
    desc = m.desc || 'Are you sure you want to proceed?';
    body = `<div class="field-group">
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button button-destructive" type="button" data-action="confirm-yes">${esc(m.confirmLabel || 'Confirm')}</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  } else if (m.kind === 'org_member') {
    title = 'Add Organization Member';
    desc = 'Grant an existing user access to this organization\'s projects.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="om_email">User Email</label><input class="input" id="om_email" type="email" placeholder="dev@example.com"></div>
        <div class="field"><label class="label" for="om_role">Role</label><select class="select" id="om_role"><option value="member">member</option><option value="admin">admin</option></select></div>
      </div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-org-member">Add Member</button>
        <button class="button button-outline" type="button" data-action="close-modal">Cancel</button>
      </div>
    </div>`;
  }

  return `<div class="as-modal-backdrop" data-modal-bg="1">
    <div class="card as-modal-card" role="dialog" aria-modal="true">
      <div class="card-header">
        <div class="card-title">${esc(title)}</div>
        ${desc ? `<div class="card-description">${esc(desc)}</div>` : ''}
      </div>
      <div class="card-content">
        <div id="modal_err" style="margin-bottom: 0.75rem"></div>
        ${body}
      </div>
    </div>
  </div>`;
}

document.addEventListener('submit', (e) => {
  const form = e.target && e.target.closest ? e.target.closest('[data-form]') : null;
  if (!form) return;
  e.preventDefault();
  if (form.dataset.form === 'login') doLogin();
  else if (form.dataset.form === 'totp') doTotp();
});

document.addEventListener('click', (e) => {
  const popBtn = e.target && e.target.closest ? e.target.closest('[popovertarget]') : null;
  if (popBtn) {
    const pop = document.getElementById(popBtn.getAttribute('popovertarget'));
    if (pop && pop.classList.contains('as-node-popover')) {
      const r = popBtn.getBoundingClientRect();
      const w = 304;
      const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
      const top = Math.max(8, Math.min(window.innerHeight - 240, r.bottom + 6));
      pop.style.left = Math.round(left) + 'px';
      pop.style.top = Math.round(top) + 'px';
    }
  }
  if (e.target && e.target.dataset && e.target.dataset.modalBg === '1') {
    closeModal();
    return;
  }
  const btn = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!btn) return;
  const act = btn.dataset.action;
  if (act === 'login') { e.preventDefault(); doLogin(); }
  else if (act === 'totp-verify') { e.preventDefault(); doTotp(); }
  else if (act === 'logout') doLogout();
  else if (act === 'tab') loadTab(btn.dataset.tab);
  else if (act === 'refresh') loadTab(state.tab);
  else if (act === 'toggle-fold') { state.sidebarCollapsed = !state.sidebarCollapsed; renderShell(); }
  else if (act === 'toggle-mobile-menu') { state.sidebarOpen = !state.sidebarOpen; renderShell(); }
  else if (act === 'close-mobile-menu') { state.sidebarOpen = false; renderShell(); }
  else if (act === 'toggle-theme') { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); renderShell(); }
  else if (act === 'open-modal') openModal(btn.dataset.modal);
  else if (act === 'close-modal') closeModal();
  else if (act === 'start-totp') startTotpSetup();
  else if (act === 'finish-totp') finishTotpSetup();
  else if (act === 'submit-node') submitNode();
  else if (act === 'submit-join-ticket') submitJoinTicket();
  else if (act === 'revoke-ticket') revokeJoinTicket(btn.dataset.id);
  else if (act === 'revoke-node-cert') revokeNodeCert(btn.dataset.id);
  else if (act === 'submit-tether-ticket') submitTetherTicket();
  else if (act === 'revoke-tether') revokeTetherDevice(btn.dataset.id);
  else if (act === 'submit-container') submitContainer();
  else if (act === 'ct-action') containerAction(btn.dataset.id, btn.dataset.op);
  else if (act === 'ct-stats') openContainerStats(btn.dataset.id, btn.dataset.name);
  else if (act === 'open-resize') openModal('container_resize', { id: btn.dataset.id, name: btn.dataset.name, ram: btn.dataset.ram, disk: btn.dataset.disk });
  else if (act === 'submit-resize') submitResizeContainer();
  else if (act === 'open-clone') openModal('container_clone', { id: btn.dataset.id, name: btn.dataset.name });
  else if (act === 'submit-clone') submitCloneContainer();
  else if (act === 'submit-proxy') submitProxy();
  else if (act === 'delete-proxy') deleteProxy(btn.dataset.id);
  else if (act === 'submit-cert') submitCert();
  else if (act === 'delete-cert') deleteCert(btn.dataset.id);
  else if (act === 'submit-user') submitUser();
  else if (act === 'delete-user') deleteUser(btn.dataset.id);
  else if (act === 'submit-project') submitProject();
  else if (act === 'submit-dns-zone') submitDnsZone();
  else if (act === 'delete-dns-zone') deleteDnsZone(btn.dataset.id);
  else if (act === 'select-dns-zone') selectDnsZone(btn.dataset.id);
  else if (act === 'submit-dns-record') submitDnsRecord();
  else if (act === 'delete-dns-record') deleteDnsRecord(btn.dataset.zone, btn.dataset.id, btn.dataset.managed === '1');
  else if (act === 'preview-zonefile') previewZonefile(btn.dataset.id, btn.dataset.domain);
  else if (act === 'open-service-modal') openModal('service_create', { category: btn.dataset.category, tab: btn.dataset.tab });
  else if (act === 'submit-service') submitService(btn.dataset.tab);
  else if (act === 'inspect-service') openModal('service_inspect', { name: btn.dataset.name, config: btn.dataset.config });
  else if (act === 'delete-service') deleteService(btn.dataset.id, btn.dataset.tab);
  else if (act === 'submit-org') submitOrg();
  else if (act === 'select-org') selectOrg(btn.dataset.id);
  else if (act === 'submit-org-member') submitOrgMember();
  else if (act === 'remove-org-member') removeOrgMember(btn.dataset.org, btn.dataset.uid);
  else if (act === 'submit-template') submitTemplate();
  else if (act === 'open-edit-template') openModal('template_edit', { id: btn.dataset.id, distro: btn.dataset.distro, release: btn.dataset.release, ver: btn.dataset.ver, en: btn.dataset.en });
  else if (act === 'submit-edit-template') submitEditTemplate();
  else if (act === 'delete-template') deleteTemplate(btn.dataset.id);
  else if (act === 'submit-cluster') submitCluster();
  else if (act === 'toggle-cordon') toggleNodeCordon(btn.dataset.id, btn.dataset.cordoned === '1');
  else if (act === 'submit-plan') submitPlan();
  else if (act === 'delete-plan') deletePlan(btn.dataset.id);
  else if (act === 'submit-flex-pricing') submitFlexiblePricing();
  else if (act === 'verify-dns-zone') verifyDnsZone(btn.dataset.id);
  else if (act === 'submit-bind-import') submitBindImport();
  else if (act === 'submit-admin-dns-cfg') submitAdminDnsConfig();
  else if (act === 'submit-admin-dns-ns') submitAdminDnsNs();
  else if (act === 'delete-admin-dns-ns') deleteAdminDnsNs(btn.dataset.id);
  else if (act === 'open-monitor') openServerMonitor(btn.dataset.id, btn.dataset.name);
  else if (act === 'submit-monitor') submitServerMonitor();
  else if (act === 'mark-notifs-read') markAllNotificationsRead();
  else if (act === 'submit-smtp-support') submitSmtpAndSupport();
  else if (act === 'submit-support-ticket') submitSupportTicket();
  else if (act === 'select-ticket') selectSupportTicket(btn.dataset.id);
  else if (act === 'submit-support-reply') submitSupportReply();
  else if (act === 'ticket-action') supportTicketAction(btn.dataset.id, btn.dataset.op);
  else if (act === 'confirm-yes') runConfirmedAction();
});

function showRailTip(target) {
  const shell = target && target.closest ? target.closest('.shell[data-collapsed]') : null;
  const tip = document.getElementById('as_rail_tip');
  if (!shell || !tip || !target.dataset || !target.dataset.tip) return;
  if (window.matchMedia('(max-width: 40rem)').matches) return;
  const rect = target.getBoundingClientRect();
  tip.textContent = target.dataset.tip;
  tip.style.left = Math.round(rect.right + 8) + 'px';
  tip.style.top = Math.round(rect.top + rect.height / 2) + 'px';
  tip.style.transform = 'translateY(-50%)';
  if (typeof tip.showPopover === 'function' && !tip.matches(':popover-open')) {
    try { tip.showPopover(); } catch (_) {}
  }
}

function hideRailTip() {
  const tip = document.getElementById('as_rail_tip');
  if (tip && typeof tip.hidePopover === 'function' && tip.matches(':popover-open')) {
    try { tip.hidePopover(); } catch (_) {}
  }
}

document.addEventListener('mouseover', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
  if (el) showRailTip(el);
  else hideRailTip();
});

document.addEventListener('focusin', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
  if (el) showRailTip(el);
});

document.addEventListener('focusout', () => hideRailTip());

document.addEventListener('change', (e) => {
  if (!e.target) return;
  if (e.target.id === 'project_select') {
    state.activeProject = e.target.value;
  } else if (e.target.id === 'cluster_filter') {
    state.data.activeClusterId = e.target.value;
    renderShell();
  } else if (e.target.id === 'c_tpl') {
    const relEl = document.getElementById('c_rel');
    if (relEl) {
      const releases = getReleasesForDistro(e.target.value);
      relEl.innerHTML = releases.map(t => `<option value="${esc(t.release)}">${esc(formatTemplateRelease(t))}</option>`).join('');
    }
  } else if (e.target.id === 'c_sizing_mode') {
    const isPlan = e.target.value === 'plan';
    const pb = document.getElementById('c_plan_box');
    const fb = document.getElementById('c_flex_box');
    if (pb) pb.style.display = isPlan ? '' : 'none';
    if (fb) fb.style.display = isPlan ? 'none' : '';
  } else if (e.target.id === 'c_plan_tier') {
    const plEl = document.getElementById('c_plan');
    if (plEl) {
      const tier = e.target.value;
      const list = (state.data.plans || []).filter(p => p.enabled !== false && p.storage_tier === tier);
      plEl.innerHTML = list.map(p => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.vcpus)} vCPU, ${esc(fmtRam(p.ram_mb))}, ${esc(p.disk_gb)} GiB ${esc(p.storage_tier.toUpperCase())} · ${esc(fmtMoney(p.price_cents_mo))}/mo</option>`).join('');
    }
  } else if (['c_vcpus', 'c_ram', 'c_disk', 'c_flex_tier'].includes(e.target.id)) {
    const est = document.getElementById('c_flex_est');
    if (est) est.textContent = computeFlexiblePriceText();
  } else if (e.target.id === 'sv_topo' || e.target.id === 'sv_recipe') {
    const topo = document.getElementById('sv_topo')?.value || 'single';
    const rid = document.getElementById('sv_recipe')?.value || 'mongodb';
    const wrap = document.getElementById('sv_cnodes_wrap');
    const sel = document.getElementById('sv_cnodes');
    if (wrap) wrap.style.display = topo === 'cluster' ? '' : 'none';
    if (sel) sel.innerHTML = clusterNodeOptionsForRecipe(rid).map(n => `<option value="${n}">${n} Nodes</option>`).join('');
  }
});

boot();

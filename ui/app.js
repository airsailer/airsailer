// Airsailer Admin Web UI — built on Alumna CSS + Alumna ShadCN (Vega OKLCH tokens).
// Zero inline event handlers, strict CSP, sessionStorage bearer auth.

const state = {
  token: sessionStorage.getItem('as_token') || '',
  theme: localStorage.getItem('as_theme') || 'dark',
  sidebarOpen: false,
  sidebarCollapsed: false,
  me: null,
  projects: [],
  activeProject: '',
  tab: 'nodes',
  data: {
    nodes: [],
    telemetry: [],
    tickets: [],
    ca: null,
    computing: [],
    applications: [],
    certificates: [],
    expiring: [],
    tether: [],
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

function initials(email) {
  const s = String(email || 'AS').split('@')[0].replace(/[^A-Za-z0-9]/g, '');
  return (s.slice(0, 2) || 'AS').toUpperCase();
}

const ICONS = {
  brand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 20h20"/><path d="M5 17 12 4l7 13H5Z"/></svg>',
  nodes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/><line x1="6" x2="6.01" y1="6.5" y2="6.5"/><line x1="6" x2="6.01" y1="17.5" y2="17.5"/></svg>',
  computing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
  applications: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
  certificates: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  tether: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>',
  audit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>',
  fold: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/></svg>'
};

async function boot() {
  if (!state.token) return renderLogin();
  try {
    const res = await api('GET', '/api/v1/auth/me');
    state.me = res.user;
    state.projects = res.projects || [];
    if (!state.projects.some(p => p.id === state.activeProject)) {
      state.activeProject = state.projects.length ? state.projects[0].id : '';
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
  state.data = { nodes: [], telemetry: [], tickets: [], ca: null, computing: [], applications: [], certificates: [], expiring: [], tether: [], users: [], audit: [] };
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
    computing: '/api/v1/containers',
    applications: '/api/v1/proxies',
    certificates: '/api/v1/certificates',
    tether: '/api/v1/tether/devices',
    users: '/api/v1/users',
    audit: '/api/v1/audit'
  }[tab];
  try {
    state.data[tab] = await api('GET', ep);
    if (tab === 'nodes') {
      const [tel, ct, ca, tkts] = await Promise.all([
        isAdmin ? api('GET', '/api/v1/nodes/telemetry').catch(() => []) : Promise.resolve([]),
        api('GET', '/api/v1/containers').catch(() => []),
        isAdmin ? api('GET', '/api/v1/cluster/ca').catch(() => null) : Promise.resolve(null),
        isAdmin ? api('GET', '/api/v1/nodes/join-tickets').catch(() => []) : Promise.resolve([])
      ]);
      state.data.telemetry = tel;
      state.data.computing = ct;
      state.data.ca = ca;
      state.data.tickets = tkts;
    } else if (tab === 'computing' || tab === 'applications') {
      state.data.nodes = await api('GET', '/api/v1/nodes').catch(() => []);
      if (tab === 'applications') {
        state.data.certificates = await api('GET', '/api/v1/certificates').catch(() => []);
      }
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
  state.modal = { kind, ...extra };
  renderShell();
}

function closeModal() {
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
  if (!confirm('Revoke this node\'s mTLS certificate? The control plane will immediately block all RPCs to this node.')) return;
  try {
    await api('POST', '/api/v1/nodes/' + encodeURIComponent(id) + '/revoke-cert');
    await loadTab('nodes');
    notify('Node certificate revoked.');
  } catch (e) { notify(e.message, true); }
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
  if (!confirm('Revoke this airsailer-tether device? It will lose access immediately.')) return;
  try {
    await api('DELETE', '/api/v1/tether/devices/' + encodeURIComponent(id));
    await loadTab('tether');
    notify('Tether device revoked.');
  } catch (e) { notify(e.message, true); }
}

async function submitContainer() {
  try {
    const plan = document.getElementById('c_cpu').value;
    let vcpus = 1, millicores = 1000, shared_cpu = false;
    if (plan === 'shared_025') { vcpus = 1; millicores = 250; shared_cpu = true; }
    else if (plan === 'shared_2x025') { vcpus = 2; millicores = 500; shared_cpu = true; }
    else { vcpus = Number(plan) || 1; millicores = vcpus * 1000; shared_cpu = false; }

    await api('POST', '/api/v1/containers', {
      project_id: state.activeProject,
      node_id: document.getElementById('c_node').value,
      name: document.getElementById('c_name').value,
      template: document.getElementById('c_tpl').value,
      distro_release: document.getElementById('c_rel').value,
      vcpus, millicores, shared_cpu,
      ram_mb: Number(document.getElementById('c_ram').value) || 512,
      disk_gb: Number(document.getElementById('c_disk').value) || 10,
      primary_ip: document.getElementById('c_ip').value
    });
    closeModal();
    await loadTab('computing');
    notify('Container provisioned.');
  } catch (e) { showModalError(e.message); }
}

async function containerAction(id, action) {
  if (action === 'delete' && !confirm('Permanently destroy this container and its disk?')) return;
  try {
    if (action === 'delete') {
      await api('DELETE', '/api/v1/containers/' + encodeURIComponent(id));
    } else {
      await api('POST', '/api/v1/containers/' + encodeURIComponent(id) + '/' + encodeURIComponent(action));
    }
    await loadTab('computing');
    notify('Container ' + action + ' succeeded.');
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
  if (!confirm('Remove this proxy from all nodes?')) return;
  try {
    await api('DELETE', '/api/v1/proxies/' + encodeURIComponent(id));
    await loadTab('applications');
    notify('Proxy removed.');
  } catch (e) { notify(e.message, true); }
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
  if (!confirm('Delete this TLS certificate?')) return;
  try {
    await api('DELETE', '/api/v1/certificates/' + encodeURIComponent(id));
    await loadTab('certificates');
    notify('Certificate deleted.');
  } catch (e) { notify(e.message, true); }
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
  if (!confirm('Delete this user account?')) return;
  try {
    await api('DELETE', '/api/v1/users/' + encodeURIComponent(id));
    await loadTab('users');
    notify('User deleted.');
  } catch (e) { notify(e.message, true); }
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

const TAB_LABELS = {
  nodes: ['Cluster', 'Nodes & Telemetry'],
  computing: ['Infrastructure', 'Computing (LXC)'],
  applications: ['Platform', 'Applications (Proxies)'],
  certificates: ['Platform', 'Certificates'],
  tether: ['Access', 'Tether Devices'],
  users: ['System', 'Users'],
  audit: ['System', 'Audit Log']
};

function renderShell() {
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  const nav = [
    ['Cluster', [['nodes', 'Nodes']]],
    ['Infrastructure', [['computing', 'Computing']]],
    ['Platform', [['applications', 'Applications'], ['certificates', 'Certificates']]],
    ...(isAdmin ? [['Access & System', [['tether', 'Tether'], ['users', 'Users'], ['audit', 'Audit Log']]]] : [])
  ];

  const sidebarGroups = nav.map(([group, items]) => `
    <div class="sidebar-group">
      <div class="sidebar-label">${esc(group)}</div>
      <nav class="sidebar-menu" aria-label="${esc(group)}">
        ${items.map(([k, lbl]) => `
          <button class="sidebar-link" type="button" ${state.tab === k ? 'data-active' : ''} data-action="tab" data-tab="${k}">
            ${ICONS[k] || ''}
            <span>${esc(lbl)}</span>
          </button>
        `).join('')}
      </nav>
    </div>
  `).join('');

  const projControl = state.projects.length > 1
    ? `<div class="cluster" style="--cluster-gap: 0.375rem; padding: 0 0.25rem">
         <select class="select" id="project_select" style="flex: 1; min-width: 0">${state.projects.map(p => `<option value="${esc(p.id)}" ${p.id === state.activeProject ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>
         <button class="button button-outline button-sm" type="button" data-action="open-modal" data-modal="project" title="New Project">+</button>
       </div>`
    : `<button class="button button-outline button-sm" type="button" style="width: 100%" data-action="open-modal" data-modal="project">+ New Project</button>`;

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
    ${renderModal()}`;
}

function renderNodesTab(isAdmin) {
  const nodes = state.data.nodes || [];
  const telMap = {};
  for (const t of (state.data.telemetry || [])) telMap[t.node_id] = t;
  const onlineCount = nodes.filter(n => (telMap[n.id]?.status || n.status) === 'online').length;
  const totalCores = (state.data.telemetry || []).reduce((a, t) => a + (Number(t.total_cores) || 0), 0);
  const totalRam = (state.data.telemetry || []).reduce((a, t) => a + (Number(t.total_ram_mb) || 0), 0);
  const activeCts = (state.data.computing || []).length;
  const tickets = state.data.tickets || [];

  const statsHtml = `
    <div class="section" style="--gap: 0.75rem">
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster Nodes</div>
            <div class="as-stat-value">${onlineCount} / ${nodes.length}</div>
            <div class="card-action"><span class="badge badge-outline">${onlineCount === nodes.length && nodes.length > 0 ? 'Healthy' : 'Check'}</span></div>
          </div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Total CPU Cores</div>
            <div class="as-stat-value">${totalCores}</div>
            <div class="card-action"><span class="badge badge-secondary">Bare Metal</span></div>
          </div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">Cluster Memory</div>
            <div class="as-stat-value">${fmtRam(totalRam)}</div>
            <div class="card-action"><span class="badge badge-secondary">Zero Overprov</span></div>
          </div>
        </div>
      </div>
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">LXC Containers</div>
            <div class="as-stat-value">${activeCts}</div>
            <div class="card-action"><span class="badge badge-outline">Isolated</span></div>
          </div>
        </div>
      </div>
    </div>`;

  const nodesRows = nodes.map(n => {
    const t = telMap[n.id] || {};
    const st = t.status || n.status || 'unknown';
    const dotCls = st === 'online' ? 'as-dot-ok' : 'as-dot-err';
    const tpAlert = t.thinpool_alert || 'ok';
    const tpBadge = tpAlert === 'critical' ? 'badge-destructive' : (tpAlert === 'warning' ? 'badge-outline' : 'badge-secondary');
    return `<tr>
      <td><strong>${esc(n.name)}</strong></td>
      <td class="as-mono">${esc(n.private_ip || '—')}</td>
      <td class="as-mono">${esc(n.container_subnet || '—')}</td>
      <td>${t.total_cores ? `${esc(t.total_cores)}c / ${esc(fmtRam(t.total_ram_mb))}` : '—'}</td>
      <td><span class="badge ${tpBadge}">${t.thinpool_metadata_percent ? `${Number(t.thinpool_data_percent).toFixed(1)}% / ${Number(t.thinpool_metadata_percent).toFixed(1)}%` : esc(tpAlert)}</span></td>
      <td><span class="badge ${n.lxcfs_healthy ? 'badge-secondary' : 'badge-destructive'}">${n.lxcfs_healthy ? 'healthy' : 'unhealthy'}</span></td>
      <td><span class="as-dot ${dotCls}"></span>${esc(st)}</td>
      ${isAdmin ? `<td><button class="button button-ghost button-sm" type="button" data-action="revoke-node-cert" data-id="${esc(n.id)}">Revoke Cert</button></td>` : ''}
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

  return `${statsHtml}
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
            <thead><tr><th>Name</th><th>Private IP</th><th>Subnet</th><th>Resources</th><th>Thin-Pool</th><th>LXCFS</th><th>Status</th>${isAdmin ? '<th>Actions</th>' : ''}</tr></thead>
            <tbody>${nodesRows || `<tr><td colspan="${isAdmin ? 8 : 7}" style="text-align: center; color: var(--muted-foreground)">No nodes registered yet</td></tr>`}</tbody>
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

  if (state.tab === 'computing') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Computing (LXC Containers)</div>
        <div class="card-description">Zero-overprovisioning containers with LXCFS isolation, online disk/RAM resize, and thin-snapshot cloning</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="container">+ New Container</button></div>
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

  if (state.tab === 'applications') {
    return `<div class="card">
      <div class="card-header">
        <div class="card-title">Applications (Same-Host-First HA Proxies)</div>
        <div class="card-description">Nginx HTTP(S) and TCP stream proxies reconciled atomically across cluster nodes</div>
        <div class="card-action"><button class="button button-sm" type="button" data-action="open-modal" data-modal="proxy">+ New Proxy</button></div>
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
    const nodeOpts = (state.data.nodes || []).map(n => `<option value="${esc(n.id)}">${esc(n.name)} (${esc(n.container_subnet)})</option>`).join('');
    title = 'Provision LXC Container';
    desc = 'Allocates dedicated RAM, thin-provisioned disk, and exclusive or fractional shared CPU.';
    body = `<div class="field-group">
      <div class="as-grid-2">
        <div class="field"><label class="label" for="c_node">Node</label><select class="select" id="c_node">${nodeOpts}</select></div>
        <div class="field"><label class="label" for="c_name">Container Name</label><input class="input" id="c_name" placeholder="api-01"></div>
      </div>
      <div class="as-grid-2">
        <div class="field"><label class="label" for="c_tpl">Distro</label><input class="input" id="c_tpl" value="debian"></div>
        <div class="field"><label class="label" for="c_rel">Release</label><input class="input" id="c_rel" value="trixie"></div>
      </div>
      <div class="as-grid-3">
        <div class="field"><label class="label" for="c_cpu">CPU Plan</label><select class="select" id="c_cpu"><option value="shared_025">0.25 Shared</option><option value="shared_2x025">2x0.25 Shared</option><option value="1" selected>1 Exclusive</option><option value="2">2 Exclusive</option><option value="4">4 Exclusive</option></select></div>
        <div class="field"><label class="label" for="c_ram">RAM (MiB)</label><input class="input" id="c_ram" type="number" value="1024"></div>
        <div class="field"><label class="label" for="c_disk">Disk (GiB)</label><input class="input" id="c_disk" type="number" value="20"></div>
      </div>
      <div class="field"><label class="label" for="c_ip">Primary IP</label><input class="input as-mono" id="c_ip" placeholder="10.100.1.10"></div>
      <div class="cluster" style="--cluster-gap: 0.5rem">
        <button class="button" type="button" data-action="submit-container">Create</button>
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
});

document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'project_select') {
    state.activeProject = e.target.value;
  }
});

boot();

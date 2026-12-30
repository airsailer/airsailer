const state = {
  token: sessionStorage.getItem('as_token') || '',
  me: null,
  projects: [],
  activeProject: '',
  tab: 'nodes',
  data: { nodes: [], computing: [], applications: [], certificates: [], users: [], audit: [] },
  modal: null,
  toast: null
};

async function api(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = 'Bearer ' + state.token;
  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
  return data;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}

function notify(msg, isErr = false) {
  state.toast = { msg, isErr };
  renderShell();
}

function showModalError(msg) {
  const el = document.getElementById('modal_err');
  if (el) {
    el.className = 'toast toast-err';
    el.textContent = msg;
  } else {
    notify(msg, true);
  }
}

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
    <div class="auth-wrap card">
      <h2>Airsailer Sign In</h2>
      <p class="muted" style="margin:6px 0 14px">Bare-metal LXC Cloud Control Plane</p>
      ${err ? `<div class="toast toast-err">${esc(err)}</div>` : ''}
      <div style="display:grid;gap:10px">
        <div><label>Email</label><input id="em" placeholder="admin@example.com" type="email"></div>
        <div><label>Password</label><input id="pw" placeholder="Password" type="password"></div>
        <button class="btn" data-action="login">Sign In</button>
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
    <div class="auth-wrap card">
      <h2>2FA Verification</h2>
      <p class="muted" style="margin:6px 0 14px">Enter your 6-digit TOTP authenticator code</p>
      ${err ? `<div class="toast toast-err">${esc(err)}</div>` : ''}
      <div style="display:grid;gap:10px">
        <input id="tc" placeholder="123456" maxlength="6">
        <button class="btn" data-action="totp-verify">Verify</button>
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
  state.data = { nodes: [], computing: [], applications: [], certificates: [], users: [], audit: [] };
  state.modal = null;
  state.toast = null;
  sessionStorage.removeItem('as_token');
  renderLogin();
}

async function loadTab(tab) {
  state.tab = tab;
  state.toast = null;
  const ep = {
    nodes: '/api/v1/nodes',
    computing: '/api/v1/containers',
    applications: '/api/v1/proxies',
    certificates: '/api/v1/certificates',
    users: '/api/v1/users',
    audit: '/api/v1/audit'
  }[tab];
  try {
    state.data[tab] = await api('GET', ep);
    if (tab === 'computing' || tab === 'applications') {
      state.data.nodes = await api('GET', '/api/v1/nodes').catch(() => []);
    }
    if (tab === 'applications') {
      state.data.certificates = await api('GET', '/api/v1/certificates').catch(() => []);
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

function renderShell() {
  const showProj = state.projects.length > 1;
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  const nav = [
    ['Cluster', [['nodes', 'Nodes']]],
    ['Infrastructure', [['computing', 'Computing']]],
    ['Platform', [['applications', 'Applications (Proxies)'], ['certificates', 'Certificates']]],
    ...(isAdmin ? [['System', [['users', 'Users'], ['audit', 'Audit Log']]]] : [])
  ];
  const sidebar = nav.map(([g, items]) =>
    `<div class="nav-group">${g}</div>` +
    items.map(([k, lbl]) => `<button class="nav-btn ${state.tab === k ? 'active' : ''}" data-action="tab" data-tab="${k}">${lbl}</button>`).join('')
  ).join('');
  const projSel = showProj
    ? `<div class="row"><select style="flex:1" id="project_select">${state.projects.map(p => `<option value="${esc(p.id)}" ${p.id === state.activeProject ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select><button class="btn btn-ghost btn-sm" data-action="open-modal" data-modal="project">+</button></div>`
    : `<button class="btn btn-ghost btn-sm" data-action="open-modal" data-modal="project">+ New Project</button>`;
  const toastHtml = state.toast ? `<div class="toast ${state.toast.isErr ? 'toast-err' : 'toast-ok'}">${esc(state.toast.msg)}</div>` : '';
  const totpBtn = state.me && !state.me.totp_enabled ? `<button class="btn btn-ghost btn-sm" data-action="start-totp">Enable 2FA</button>` : `<span class="badge b-ok">2FA On</span>`;

  document.getElementById('app').innerHTML = `
    <div class="layout">
      <aside>
        <div class="brand">Airsailer</div>
        ${projSel}
        <div>${sidebar}</div>
        <div style="margin-top:auto;display:grid;gap:8px">
          <div class="muted">${esc(state.me?.email)} (${esc(state.me?.role)})</div>
          <div class="row">${totpBtn}<button class="btn btn-ghost btn-sm" data-action="logout">Sign Out</button></div>
        </div>
      </aside>
      <main>${toastHtml}${renderTabBody()}</main>
    </div>
    ${renderModal()}`;
}

function renderTabBody() {
  const rows = state.data[state.tab] || [];
  const isAdmin = state.me && (state.me.role === 'super_admin' || state.me.role === 'admin');
  if (state.tab === 'nodes') {
    return `<div class="card"><div class="head-row"><h2>Cluster Nodes</h2>${isAdmin ? `<button class="btn btn-sm" data-action="open-modal" data-modal="node">+ Register Node</button>` : ''}</div><table><tr><th>Name</th><th>Private IP</th><th>Subnet</th><th>LXCFS</th><th>Status</th></tr>${
      rows.map(n => `<tr><td>${esc(n.name)}</td><td>${esc(n.private_ip)}</td><td>${esc(n.container_subnet)}</td><td><span class="badge ${n.lxcfs_healthy ? 'b-ok' : 'b-err'}">${n.lxcfs_healthy ? 'healthy' : 'unhealthy'}</span></td><td><span class="badge b-ok">${esc(n.status)}</span></td></tr>`).join('')
    }</table></div>`;
  }
  if (state.tab === 'computing') {
    return `<div class="card"><div class="head-row"><h2>Infrastructure — Computing (LXC)</h2><button class="btn btn-sm" data-action="open-modal" data-modal="container">+ New Container</button></div><table><tr><th>Name</th><th>CPU</th><th>RAM</th><th>Disk</th><th>IP</th><th>State</th><th>Actions</th></tr>${
      rows.map(c => `<tr><td>${esc(c.name)}</td><td><span class="badge b-info">${c.shared_cpu ? esc(Number(c.millicores) / 1000) + ' shared' : esc(Number(c.vcpus)) + ' excl'}</span></td><td>${esc(Number(c.ram_mb))} MiB</td><td>${esc(Number(c.disk_gb))} GiB</td><td>${esc(c.primary_ip)}</td><td><span class="badge ${c.state === 'RUNNING' ? 'b-ok' : 'b-err'}">${esc(c.state)}</span></td><td class="row"><button class="btn btn-ghost btn-sm" data-action="ct-action" data-id="${esc(c.id)}" data-op="start">Start</button><button class="btn btn-ghost btn-sm" data-action="ct-action" data-id="${esc(c.id)}" data-op="stop">Stop</button><button class="btn btn-danger btn-sm" data-action="ct-action" data-id="${esc(c.id)}" data-op="delete">Delete</button></td></tr>`).join('')
    }</table></div>`;
  }
  if (state.tab === 'applications') {
    return `<div class="card"><div class="head-row"><h2>Platform — Applications (Same-Host-First HA Proxies)</h2><button class="btn btn-sm" data-action="open-modal" data-modal="proxy">+ New Proxy</button></div><table><tr><th>Name</th><th>Kind</th><th>Visibility</th><th>Port</th><th>Domains</th><th>Actions</th></tr>${
      rows.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.kind)}</td><td>${esc(p.visibility)}</td><td>${esc(Number(p.listen_port))}</td><td>${esc(p.domains_json)}</td><td><button class="btn btn-danger btn-sm" data-action="delete-proxy" data-id="${esc(p.id)}">Delete</button></td></tr>`).join('')
    }</table></div>`;
  }
  if (state.tab === 'certificates') {
    return `<div class="card"><div class="head-row"><h2>Platform — TLS Certificates</h2><button class="btn btn-sm" data-action="open-modal" data-modal="cert">+ New Certificate</button></div><table><tr><th>Name</th><th>Mode</th><th>Domains</th><th>Actions</th></tr>${
      rows.map(c => `<tr><td>${esc(c.name)}</td><td><span class="badge b-info">${esc(c.mode)}</span></td><td>${esc(c.domains_json)}</td><td><button class="btn btn-danger btn-sm" data-action="delete-cert" data-id="${esc(c.id)}">Delete</button></td></tr>`).join('')
    }</table></div>`;
  }
  if (state.tab === 'users') {
    return `<div class="card"><div class="head-row"><h2>Users</h2><button class="btn btn-sm" data-action="open-modal" data-modal="user">+ New User</button></div><table><tr><th>Email</th><th>Role</th><th>2FA</th><th>Actions</th></tr>${
      rows.map(u => `<tr><td>${esc(u.email)}</td><td><span class="badge b-info">${esc(u.role)}</span></td><td>${u.totp_enabled ? 'Enabled' : 'Off'}</td><td><button class="btn btn-danger btn-sm" data-action="delete-user" data-id="${esc(u.id)}">Delete</button></td></tr>`).join('')
    }</table></div>`;
  }
  return `<div class="card"><h2>Audit Log</h2><table><tr><th>Action</th><th>Target</th><th>Actor</th></tr>${
    rows.map(a => `<tr><td>${esc(a.action)}</td><td>${esc(a.target)}</td><td>${esc(a.actor_user_id)}</td></tr>`).join('')
  }</table></div>`;
}

function renderModal() {
  if (!state.modal) return '';
  const m = state.modal;
  let body = '';
  if (m.kind === 'node') {
    body = `<h3>Register Cluster Node</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div><label>Node Name</label><input id="n_name" placeholder="node-1"></div>
      <div class="grid2"><div><label>Private IP</label><input id="n_priv" placeholder="10.10.0.1"></div><div><label>Public IP</label><input id="n_pub" placeholder="203.0.113.10"></div></div>
      <div><label>Agent URL</label><input id="n_url" placeholder="https://10.10.0.1:9444"></div>
      <div><label>Container Subnet</label><input id="n_sub" value="10.0.0.0/23"></div>
      <div class="row"><button class="btn" data-action="submit-node">Register</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'container') {
    const nodeOpts = (state.data.nodes || []).map(n => `<option value="${esc(n.id)}">${esc(n.name)} (${esc(n.container_subnet)})</option>`).join('');
    body = `<h3>Provision LXC Container</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div class="grid2"><div><label>Node</label><select id="c_node">${nodeOpts}</select></div><div><label>Container Name</label><input id="c_name" placeholder="api-01"></div></div>
      <div class="grid2"><div><label>Distro</label><input id="c_tpl" value="debian"></div><div><label>Release</label><input id="c_rel" value="trixie"></div></div>
      <div class="grid3">
        <div><label>CPU Plan</label><select id="c_cpu"><option value="shared_025">0.25 Shared</option><option value="shared_2x025">2x0.25 Shared</option><option value="1" selected>1 Exclusive</option><option value="2">2 Exclusive</option><option value="4">4 Exclusive</option></select></div>
        <div><label>RAM (MiB)</label><input id="c_ram" type="number" value="1024"></div>
        <div><label>Disk (GiB)</label><input id="c_disk" type="number" value="20"></div>
      </div>
      <div><label>Primary IP</label><input id="c_ip" placeholder="10.0.0.10"></div>
      <div class="row"><button class="btn" data-action="submit-container">Create</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'proxy') {
    const certOpts = `<option value="">None (HTTP only)</option>` + (state.data.certificates || []).map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
    body = `<h3>Create HA Proxy</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div class="grid3">
        <div><label>Name</label><input id="p_name" placeholder="app-api"></div>
        <div><label>Kind</label><select id="p_kind"><option value="http">HTTP(S)</option><option value="tcp">TCP Stream</option></select></div>
        <div><label>Visibility</label><select id="p_vis"><option value="public">Public</option><option value="private">Private LAN</option></select></div>
      </div>
      <div class="grid2"><div><label>Domains (comma-separated)</label><input id="p_doms" placeholder="api.example.com"></div><div><label>Listen Port</label><input id="p_port" type="number" value="80"></div></div>
      <div><label>TLS Certificate</label><select id="p_cert">${certOpts}</select></div>
      <div><label>Backends JSON</label><textarea id="p_back" rows="2">[{"node_id":"node-1","ip":"10.0.0.10","port":8080}]</textarea></div>
      <div class="row"><button class="btn" data-action="submit-proxy">Create &amp; Reconcile</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'cert') {
    body = `<h3>Create / Import TLS Certificate</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div class="grid2"><div><label>Name</label><input id="k_name" placeholder="app-origin"></div><div><label>Mode</label><select id="k_mode"><option value="self_signed">Self-Signed (ECDSA)</option><option value="cloudflare_origin">Cloudflare Origin</option></select></div></div>
      <div class="grid2"><div><label>Domain</label><input id="k_dom" placeholder="staging.example.com"></div><div><label>Days (self-signed)</label><input id="k_days" type="number" value="365"></div></div>
      <div><label>Fullchain PEM (Cloudflare Origin)</label><textarea id="k_pem" rows="3"></textarea></div>
      <div><label>Private Key PEM (Cloudflare Origin)</label><textarea id="k_key" rows="3"></textarea></div>
      <div class="row"><button class="btn" data-action="submit-cert">Save &amp; Sync</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'user') {
    body = `<h3>Create User</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div><label>Email</label><input id="u_em" type="email" placeholder="ops@example.com"></div>
      <div class="grid2"><div><label>Password (min 8 chars)</label><input id="u_pw" type="password"></div><div><label>Role</label><select id="u_role"><option value="user">user</option><option value="admin">admin</option><option value="super_admin">super_admin</option></select></div></div>
      <div class="row"><button class="btn" data-action="submit-user">Create</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'totp_setup') {
    body = `<h3>Enable TOTP 2FA</h3><div style="display:grid;gap:10px;margin-top:12px">
      <p class="muted">Add this secret to your authenticator app, then enter the 6-digit code to activate 2FA:</p>
      <div><label>Base32 Secret</label><code>${esc(m.secret)}</code></div>
      <div><label>OTPAuth URI</label><input readonly value="${esc(m.uri)}"></div>
      <div><label>6-Digit Verification Code</label><input id="ts_code" maxlength="6" placeholder="123456"></div>
      <div class="row"><button class="btn" data-action="finish-totp">Activate 2FA</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  } else if (m.kind === 'project') {
    body = `<h3>Create Project</h3><div style="display:grid;gap:10px;margin-top:12px">
      <div><label>Project Name</label><input id="pr_name" placeholder="staging"></div>
      <div class="row"><button class="btn" data-action="submit-project">Create</button><button class="btn btn-ghost" data-action="close-modal">Cancel</button></div>
    </div>`;
  }
  return `<div class="modal-bg" data-modal-bg="1"><div class="modal"><div id="modal_err"></div>${body}</div></div>`;
}

document.addEventListener('click', (e) => {
  if (e.target && e.target.dataset && e.target.dataset.modalBg === '1') {
    closeModal();
    return;
  }
  const btn = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
  if (!btn) return;
  const act = btn.dataset.action;
  if (act === 'login') doLogin();
  else if (act === 'totp-verify') doTotp();
  else if (act === 'logout') doLogout();
  else if (act === 'tab') loadTab(btn.dataset.tab);
  else if (act === 'open-modal') openModal(btn.dataset.modal);
  else if (act === 'close-modal') closeModal();
  else if (act === 'start-totp') startTotpSetup();
  else if (act === 'finish-totp') finishTotpSetup();
  else if (act === 'submit-node') submitNode();
  else if (act === 'submit-container') submitContainer();
  else if (act === 'submit-proxy') submitProxy();
  else if (act === 'submit-cert') submitCert();
  else if (act === 'submit-user') submitUser();
  else if (act === 'submit-project') submitProject();
  else if (act === 'ct-action') containerAction(btn.dataset.id, btn.dataset.op);
  else if (act === 'delete-proxy') deleteProxy(btn.dataset.id);
  else if (act === 'delete-cert') deleteCert(btn.dataset.id);
  else if (act === 'delete-user') deleteUser(btn.dataset.id);
});

document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'project_select') {
    state.activeProject = e.target.value;
  }
});

boot();

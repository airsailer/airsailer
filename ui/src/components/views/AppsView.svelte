<script>
  import { store, api, notify, openConfirm, loadTab, copyText } from '../store.svelte';
  import { on_menu_toggle, menu_keydown, choose_item } from '../ui/Place.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let pName = $state('');
  let pProtocol = $state('https'); // 'https' | 'http' | 'tcp'
  let pTlsMode = $state('letsencrypt'); // 'letsencrypt' | 'self_signed' | 'custom_origin'
  let pVis = $state('public');
  let pDomains = $state('');
  let pListenPort = $state(443);
  let pSelectedServers = $state([]);
  let pBackendPort = $state(8080);
  let pManualIp = $state('');
  let pCertPem = $state('');
  let pKeyPem = $state('');

  // External DNS Recommendations modal
  let dnsRecs = $state(null);

  function fmtDomains(raw) {
    try {
      const arr = JSON.parse(raw || '[]');
      if (Array.isArray(arr) && arr.length) return arr.join(', ');
    } catch {}
    return raw && raw !== '[]' ? raw : '—';
  }

  let projectProxies = $derived(
    store.activeProject
      ? store.data.applications.filter(p => p.project_id === store.activeProject)
      : store.data.applications
  );

  let projectServers = $derived(
    (store.activeProject
      ? store.data.computing.filter(c => c.project_id === store.activeProject)
      : store.data.computing
    ).filter(c => c.primary_ip)
  );

  function toggleServer(id) {
    if (pSelectedServers.includes(id)) {
      pSelectedServers = pSelectedServers.filter(x => x !== id);
    } else {
      pSelectedServers = [...pSelectedServers, id];
    }
  }

  function openCreate() {
    pName = '';
    pProtocol = 'https';
    pTlsMode = 'letsencrypt';
    pVis = 'public';
    pDomains = '';
    pListenPort = 443;
    pSelectedServers = projectServers.length === 1 ? [projectServers[0].id] : [];
    pBackendPort = 8080;
    pManualIp = '';
    pCertPem = '';
    pKeyPem = '';
    showCreate = true;
    if (!store.data.computing.length) {
      loadTab('computing');
    }
  }

  async function openDnsRecommendations(proxyId) {
    try {
      dnsRecs = await api('GET', `/api/v1/proxies/${encodeURIComponent(proxyId)}/dns-recommendations`);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function createProxy(e) {
    e.preventDefault();
    const isWeb = pProtocol === 'http' || pProtocol === 'https';
    const doms = isWeb ? pDomains.split(',').map(s => s.trim()).filter(Boolean) : [];
    const payload = {
      project_id: store.activeProject,
      name: pName.trim(),
      kind: pProtocol,
      visibility: pVis,
      listen_port: pProtocol === 'https' ? 443 : pProtocol === 'http' ? 80 : Number(pListenPort),
      domains_json: JSON.stringify(doms),
      target_port: Number(pBackendPort)
    };
    if (pSelectedServers.length > 0) {
      payload.container_ids = pSelectedServers;
    } else if (pManualIp.trim()) {
      payload.backends_json = JSON.stringify([{ ip: pManualIp.trim(), port: Number(pBackendPort) }]);
    } else {
      notify('Select at least one Cloud Server (or enter a custom upstream IP)', true);
      return;
    }
    if (pProtocol === 'https') {
      payload.tls_mode = pTlsMode;
      if (pTlsMode === 'custom_origin') {
        payload.cert_pem = pCertPem;
        payload.key_pem = pKeyPem;
      }
    }
    try {
      const created = await api('POST', '/api/v1/proxies', payload);
      showCreate = false;
      notify(`Application '${pName.trim()}' created`);
      await loadTab('applications', true);
      if (isWeb && created?.id) {
        const recs = await api('GET', `/api/v1/proxies/${encodeURIComponent(created.id)}/dns-recommendations`).catch(() => null);
        if (recs && !recs.managed_by_airsailer_dns && recs.records?.length) {
          dnsRecs = recs;
        }
      }
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteProxy(p) {
    openConfirm(
      `Delete application '${p.name}'?`,
      'Nginx routing rules for this application will be removed from all host nodes.',
      'Delete Application',
      async () => {
        try {
          await api('DELETE', `/api/v1/proxies/${encodeURIComponent(p.id)}`);
          notify(`Application '${p.name}' deleted`);
          await loadTab('applications', true);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Applications</h1>
    <p class="as-page-desc">Transparent HTTP, HTTPS (Let's Encrypt / Self-Signed), and TCP ingress wired directly to your Cloud Servers.</p>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={openCreate}>+ New Application</button>
  </div>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Active Applications ({projectProxies.length})</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Name</th><th>Protocol</th><th>Visibility</th><th>Port</th><th>Domains</th><th style="width: 4rem">Actions</th></tr></thead>
        <tbody>
          {#each projectProxies as p (p.id)}
            <tr>
              <td style="font-weight: 500">{p.name}</td>
              <td>
                <span class="badge badge-outline">
                  {p.kind === 'http' && p.certificate_id ? 'HTTPS' : String(p.kind || '').toUpperCase()}
                </span>
              </td>
              <td><span class="badge badge-secondary">{p.visibility}</span></td>
              <td class="as-mono">{p.listen_port}</td>
              <td class="as-mono" style="font-size: var(--text-xs)">{fmtDomains(p.domains_json)}</td>
              <td>
                <button
                  class="button button-ghost button-icon button-sm"
                  type="button"
                  popovertarget={`app-menu-${p.id}`}
                  aria-label={`Actions for ${p.name}`}
                >⋮</button>
                <div
                  id={`app-menu-${p.id}`}
                  popover
                  class="menu"
                  role="menu"
                  tabindex="-1"
                  data-side="bottom"
                  data-align="end"
                  ontoggle={on_menu_toggle}
                  onkeydown={menu_keydown}
                >
                  {#if p.kind === 'http'}
                    <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); openDnsRecommendations(p.id); }}>
                      Recommended DNS Records
                    </button>
                  {/if}
                  <button class="menu-item menu-item-destructive" type="button" role="menuitem" onclick={(e) => { choose_item(e); deleteProxy(p); }}>
                    Delete Application
                  </button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="6" class="as-muted">No applications in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog open={showCreate} title="Create Application" onclose={() => { showCreate = false; }}>
  <form onsubmit={createProxy}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="px_n">Application Name</label>
        <input class="input" id="px_n" bind:value={pName} placeholder="web-edge" required />
      </div>

      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-3">
          <div class="field">
            <label class="label" for="px_k">Kind</label>
            <select class="select" id="px_k" bind:value={pProtocol}>
              <option value="https">HTTPS</option>
              <option value="http">HTTP</option>
              <option value="tcp">TCP</option>
            </select>
          </div>
        </div>
        <div class="col col-1-3">
          <div class="field">
            <label class="label" for="px_v">Visibility</label>
            <select class="select" id="px_v" bind:value={pVis}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
        <div class="col col-1-3">
          {#if pProtocol === 'tcp'}
            <div class="field">
              <label class="label" for="px_lp">Listen Port</label>
              <input class="input" id="px_lp" type="number" min="1" max="65535" bind:value={pListenPort} required />
            </div>
          {:else}
            <div class="field">
              <label class="label" for="px_bp">App Port</label>
              <input class="input" id="px_bp" type="number" min="1" max="65535" bind:value={pBackendPort} required />
            </div>
          {/if}
        </div>
      </div>

      {#if pProtocol === 'http' || pProtocol === 'https'}
        <div class="field">
          <label class="label" for="px_dom">Domains (comma-separated)</label>
          <input class="input as-mono" id="px_dom" bind:value={pDomains} placeholder="app.example.com" required />
        </div>
      {/if}

      {#if pProtocol === 'https'}
        <div class="field">
          <div class="label">TLS Certificate</div>
          <div class="as-plan-radios" role="radiogroup" aria-label="TLS Certificate">
            <label class="as-plan-radio" class:as-plan-radio-active={pTlsMode === 'letsencrypt'}>
              <input type="radio" name="as_tls_mode" value="letsencrypt" checked={pTlsMode === 'letsencrypt'} onchange={() => { pTlsMode = 'letsencrypt'; }} />
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm)">Let's Encrypt</div>
                <div class="as-muted" style="font-size: var(--text-xs)">Automatic ACME TLS &amp; renewal</div>
              </div>
            </label>
            <label class="as-plan-radio" class:as-plan-radio-active={pTlsMode === 'self_signed'}>
              <input type="radio" name="as_tls_mode" value="self_signed" checked={pTlsMode === 'self_signed'} onchange={() => { pTlsMode = 'self_signed'; }} />
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm)">Self-Signed</div>
                <div class="as-muted" style="font-size: var(--text-xs)">Instant internal/staging TLS</div>
              </div>
            </label>
          </div>
          <div style="margin-top: 0.35rem">
            <label class="cluster" style="--cluster-gap: 0.4rem; align-items: center; font-size: var(--text-xs); cursor: pointer">
              <input type="radio" name="as_tls_mode" value="custom_origin" checked={pTlsMode === 'custom_origin'} onchange={() => { pTlsMode = 'custom_origin'; }} />
              <span>Use Custom / Cloudflare Origin PEM Certificate</span>
            </label>
          </div>
          {#if pTlsMode === 'custom_origin'}
            <div class="field" style="margin-top: 0.5rem">
              <label class="label" for="px_cpem">Fullchain PEM</label>
              <textarea class="textarea as-mono" id="px_cpem" rows="3" bind:value={pCertPem} required></textarea>
            </div>
            <div class="field">
              <label class="label" for="px_kpem">Private Key PEM</label>
              <textarea class="textarea as-mono" id="px_kpem" rows="3" bind:value={pKeyPem} required></textarea>
            </div>
          {/if}
        </div>
      {/if}

      <div class="field">
        <div class="label">Upstream Cloud Servers</div>
        {#if projectServers.length > 0}
          <div class="as-server-picker">
            {#each projectServers as srv (srv.id)}
              <label class="as-server-pick-row">
                <span class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
                  <input type="checkbox" checked={pSelectedServers.includes(srv.id)} onchange={() => toggleServer(srv.id)} />
                  <span style="font-weight: 500">{srv.name}</span>
                </span>
                <span class="as-muted as-mono" style="font-size: var(--text-xs)">{srv.primary_ip}</span>
              </label>
            {/each}
          </div>
        {:else}
          <div class="as-muted" style="font-size: var(--text-xs)">No Cloud Servers in this project yet. You can enter a private upstream IP below.</div>
          <input class="input as-mono" bind:value={pManualIp} placeholder="10.100.1.2" />
        {/if}
      </div>

      {#if pProtocol === 'tcp'}
        <div class="field">
          <label class="label" for="px_tbp">Target Server Port</label>
          <input class="input" id="px_tbp" type="number" min="1" max="65535" bind:value={pBackendPort} required />
        </div>
      {/if}

      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create Application</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(dnsRecs)}
  title={dnsRecs ? `Recommended DNS Records — ${dnsRecs.name}` : 'Recommended DNS Records'}
  description={dnsRecs?.managed_by_airsailer_dns
    ? 'This domain is managed automatically by Airsailer DNS.'
    : 'Create these DNS records at your external DNS provider so traffic and Let’s Encrypt validation reach your application.'}
  onclose={() => { dnsRecs = null; }}
>
  {#if dnsRecs}
    <div class="stack" style="--stack-gap: 0.75rem">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Type</th><th>Host / Domain</th><th>Value</th><th>TTL</th><th></th></tr></thead>
          <tbody>
            {#each dnsRecs.records || [] as rec, idx (idx)}
              <tr>
                <td><span class="badge badge-outline">{rec.rtype}</span></td>
                <td class="as-mono" style="font-size: var(--text-xs)">{rec.domain}</td>
                <td class="as-mono" style="font-size: var(--text-xs)">{rec.value}</td>
                <td class="as-mono">{rec.ttl}</td>
                <td><button class="button button-outline button-sm" type="button" onclick={() => copyText(rec.value, `${rec.rtype} record`)}>Copy</button></td>
              </tr>
            {:else}
              <tr><td colspan="5" class="as-muted">No public IPv4 or IPv6 ingress addresses detected yet.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
      <div class="dialog-footer">
        <button class="button" type="button" onclick={() => { dnsRecs = null; }}>Done</button>
      </div>
    </div>
  {/if}
</Dialog>

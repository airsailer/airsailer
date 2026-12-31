<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let showCreate = $state(false);
  let pName = $state('');
  let pKind = $state('http');
  let pVis = $state('public');
  let pDomains = $state('');
  let pListenPort = $state(443);
  let pBackendIp = $state('');
  let pBackendPort = $state(8080);
  let pCertId = $state('');

  function fmtCertLabel(ct) {
    try {
      const arr = JSON.parse(ct.domains_json || '[]');
      if (Array.isArray(arr) && arr.length) return arr.join(', ');
    } catch {}
    return ct.id;
  }

  let projectProxies = $derived(
    store.activeProject
      ? store.data.applications.filter(p => p.project_id === store.activeProject)
      : store.data.applications
  );

  async function createProxy(e) {
    e.preventDefault();
    const doms = pKind === 'http'
      ? pDomains.split(',').map(s => s.trim()).filter(Boolean)
      : [];
    const payload = {
      project_id: store.activeProject,
      name: pName.trim(),
      kind: pKind,
      visibility: pVis,
      listen_port: Number(pListenPort),
      domains_json: JSON.stringify(doms),
      backends_json: JSON.stringify([{ ip: pBackendIp.trim(), port: Number(pBackendPort) }]),
      certificate_id: pCertId
    };
    try {
      await api('POST', '/api/v1/proxies', payload);
      showCreate = false;
      pName = ''; pDomains = ''; pBackendIp = '';
      notify('Application proxy created');
      await loadTab('applications');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteProxy(p) {
    openConfirm(
      `Delete proxy '${p.name}'?`,
      'Nginx routing rules for this proxy will be removed from all host nodes.',
      'Delete Proxy',
      async () => {
        try {
          await api('DELETE', `/api/v1/proxies/${encodeURIComponent(p.id)}`);
          notify(`Proxy '${p.name}' deleted`);
          await loadTab('applications');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<div class="card">
  <div class="card-header">
    <div class="card-title">Applications & HA Proxies</div>
    <div class="card-description">Same-host-first Nginx HTTP(S) and TCP Stream proxies with automatic TLS termination.</div>
    <div class="card-action">
      <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New Proxy</button>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Name</th><th>Kind</th><th>Visibility</th><th>Port</th><th>Domains</th><th>Action</th></tr></thead>
        <tbody>
          {#each projectProxies as p (p.id)}
            <tr>
              <td style="font-weight: 500">{p.name}</td>
              <td><span class="badge badge-outline">{p.kind}</span></td>
              <td><span class="badge badge-secondary">{p.visibility}</span></td>
              <td class="as-mono">{p.listen_port}</td>
              <td class="as-mono" style="font-size: var(--text-xs)">{p.domains_json}</td>
              <td><button class="button button-destructive button-sm" type="button" onclick={() => deleteProxy(p)}>Delete</button></td>
            </tr>
          {:else}
            <tr><td colspan="6" class="as-muted">No proxies in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if showCreate}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Proxy">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Create HA Proxy</div></div>
      <div class="card-content">
        <form onsubmit={createProxy}>
          <div class="field-group">
            <div class="field"><label class="label" for="px_n">Proxy Name</label><input class="input" id="px_n" bind:value={pName} placeholder="web-edge" required /></div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-3">
                <div class="field"><label class="label" for="px_k">Kind</label><select class="select" id="px_k" bind:value={pKind}><option value="http">HTTP(S)</option><option value="tcp">TCP</option></select></div>
              </div>
              <div class="col col-1-3">
                <div class="field"><label class="label" for="px_v">Visibility</label><select class="select" id="px_v" bind:value={pVis}><option value="public">Public</option><option value="private">Private</option></select></div>
              </div>
              <div class="col col-1-3">
                <div class="field"><label class="label" for="px_lp">Listen Port</label><input class="input" id="px_lp" type="number" min="1" max="65535" bind:value={pListenPort} required /></div>
              </div>
            </div>
            {#if pKind === 'http'}
              <div class="field"><label class="label" for="px_dom">Domains (comma-separated)</label><input class="input as-mono" id="px_dom" bind:value={pDomains} placeholder="app.example.com" required /></div>
              <div class="field">
                <label class="label" for="px_cert">TLS Certificate (optional)</label>
                <select class="select" id="px_cert" bind:value={pCertId}>
                  <option value="">None (HTTP)</option>
                  {#each store.data.certificates as ct (ct.id)}
                    <option value={ct.id}>{fmtCertLabel(ct)} ({ct.mode})</option>
                  {/each}
                </select>
              </div>
            {/if}
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-2"><div class="field"><label class="label" for="px_bip">Backend IP</label><input class="input as-mono" id="px_bip" bind:value={pBackendIp} placeholder="10.100.1.2" required /></div></div>
              <div class="col col-1-2"><div class="field"><label class="label" for="px_bp">Backend Port</label><input class="input" id="px_bp" type="number" min="1" max="65535" bind:value={pBackendPort} required /></div></div>
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
              <button class="button" type="submit">Create Proxy</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let domain = $state('');
  let mode = $state('self_signed');
  let certPem = $state('');
  let keyPem = $state('');

  let projectCerts = $derived(
    store.activeProject
      ? store.data.certificates.filter(c => c.project_id === store.activeProject)
      : store.data.certificates
  );

  function fmtCertDomains(c) {
    try {
      const arr = JSON.parse(c.domains_json || '[]');
      if (Array.isArray(arr) && arr.length) return arr.join(', ');
    } catch {}
    return c.id;
  }

  async function createCert(e) {
    e.preventDefault();
    const payload = { project_id: store.activeProject, domain: domain.trim(), mode };
    if (mode === 'cloudflare_origin') {
      payload.fullchain_pem = certPem;
      payload.privkey_pem = keyPem;
    }
    try {
      await api('POST', '/api/v1/certificates', payload);
      showCreate = false;
      domain = ''; certPem = ''; keyPem = '';
      notify('Certificate created');
      await loadTab('certificates');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteCert(c) {
    const label = fmtCertDomains(c);
    openConfirm(
      `Delete certificate for '${label}'?`,
      'Certificates referenced by active proxies cannot be deleted until detached.',
      'Delete Certificate',
      async () => {
        try {
          await api('DELETE', `/api/v1/certificates/${encodeURIComponent(c.id)}`);
          notify(`Certificate '${label}' deleted`);
          await loadTab('certificates');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">TLS Certificates</h1>
    <p class="as-page-desc">Private keys are encrypted at rest with AES-256-GCM bound to project AAD.</p>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New Certificate</button>
  </div>
</header>

{#if store.data.expiring.length > 0}
  <div class="alert alert-destructive" role="alert">
    <div class="alert-title">{store.data.expiring.length} Certificate(s) Expiring Soon</div>
    <div class="alert-description">
      {store.data.expiring.map(c => fmtCertDomains(c)).join(', ')}
    </div>
  </div>
{/if}

<div class="card">
  <div class="card-header">
    <div class="card-title">Project Certificates ({projectCerts.length})</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Domain</th><th>Mode</th><th>Expires</th><th>Action</th></tr></thead>
        <tbody>
          {#each projectCerts as c (c.id)}
            <tr>
              <td class="as-mono" style="font-weight: 500">{fmtCertDomains(c)}</td>
              <td><span class="badge badge-outline">{c.mode}</span></td>
              <td class="as-mono">{c.expires_at ? new Date(c.expires_at).toISOString().slice(0, 10) : '—'}</td>
              <td><button class="button button-destructive button-sm" type="button" onclick={() => deleteCert(c)}>Delete</button></td>
            </tr>
          {:else}
            <tr><td colspan="4" class="as-muted">No certificates in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog open={showCreate} title="New TLS Certificate" onclose={() => { showCreate = false; }}>
  <form onsubmit={createCert}>
    <div class="field-group">
      <div class="field"><label class="label" for="ct_d">Domain</label><input class="input as-mono" id="ct_d" bind:value={domain} placeholder="app.example.com" required /></div>
      <div class="field">
        <label class="label" for="ct_m">Mode</label>
        <select class="select" id="ct_m" bind:value={mode}>
          <option value="self_signed">ECDSA Self-Signed</option>
          <option value="cloudflare_origin">Import Origin Certificate</option>
        </select>
      </div>
      {#if mode === 'cloudflare_origin'}
        <div class="field"><label class="label" for="ct_p">Certificate PEM</label><textarea class="textarea as-mono" id="ct_p" rows="4" bind:value={certPem} required></textarea></div>
        <div class="field"><label class="label" for="ct_k">Private Key PEM</label><textarea class="textarea as-mono" id="ct_k" rows="4" bind:value={keyPem} required></textarea></div>
      {/if}
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create Certificate</button>
      </div>
    </div>
  </form>
</Dialog>

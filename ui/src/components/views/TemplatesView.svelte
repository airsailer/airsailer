<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let editTarget = $state(null);
  let editPrefixVal = $state('');
  let distro = $state('debian');
  let rel = $state('');
  let verPrefix = $state('');
  let syncing = $state(false);
  let search = $state('');
  let distroFilter = $state('all');
  let statusFilter = $state('all');

  let distros = $derived([...new Set(store.data.templates.map(t => t.distro))].sort());
  let filteredTemplates = $derived(
    store.data.templates.filter(t => {
      if (distroFilter !== 'all' && t.distro !== distroFilter) return false;
      if (statusFilter === 'enabled' && !t.enabled) return false;
      if (statusFilter === 'disabled' && t.enabled) return false;
      const q = search.trim().toLowerCase();
      if (q && !`${t.distro} ${t.release} ${t.version_prefix || ''} ${t.arch || ''}`.toLowerCase().includes(q)) return false;
      return true;
    })
  );
  let enabledCount = $derived(store.data.templates.filter(t => t.enabled).length);

  async function syncCatalog() {
    syncing = true;
    try {
      const r = await api('POST', '/api/v1/templates/sync', {});
      notify(`Synced LXC catalog for ${r.arches}: ${r.added} new compatible template(s) added`);
      await loadTab('templates', true);
    } catch (err) {
      notify(err.message, true);
    } finally {
      syncing = false;
    }
  }

  async function toggleEnabled(t) {
    try {
      await api('PATCH', `/api/v1/templates/${encodeURIComponent(t.id)}`, {
        version_prefix: t.version_prefix || '',
        enabled: !t.enabled
      });
      notify(`${t.distro}/${t.release} ${!t.enabled ? 'enabled' : 'disabled'}`);
      await loadTab('templates', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function addTemplate(e) {
    e.preventDefault();
    try {
      await api('POST', '/api/v1/templates', {
        distro: distro.trim(),
        release: rel.trim(),
        version_prefix: verPrefix.trim()
      });
      showCreate = false;
      rel = ''; verPrefix = '';
      notify('OS template added');
      await loadTab('templates', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function updatePrefix(t) {
    editTarget = t;
    editPrefixVal = t.version_prefix || '';
  }

  async function submitPrefix(e) {
    e.preventDefault();
    if (!editTarget) return;
    try {
      await api('PATCH', `/api/v1/templates/${encodeURIComponent(editTarget.id)}`, {
        version_prefix: editPrefixVal.trim(),
        enabled: Boolean(editTarget.enabled)
      });
      editTarget = null;
      notify('Template updated');
      await loadTab('templates', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteTemplate(t) {
    openConfirm(
      `Delete template '${t.distro}/${t.release}'?`,
      'Tenants will no longer be able to select this OS release for new servers.',
      'Delete Template',
      async () => {
        try {
          await api('DELETE', `/api/v1/templates/${encodeURIComponent(t.id)}`);
          notify('Template deleted');
          await loadTab('templates', true);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">OS Templates</h1>
    <p class="as-page-desc">Sync architecture-compatible images from images.linuxcontainers.org and enable only the releases you want tenants to deploy.</p>
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem">
    <button class="button button-outline button-sm" type="button" disabled={syncing} onclick={syncCatalog}>
      {syncing ? 'Syncing…' : 'Sync Compatible Catalog'}
    </button>
    <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ Add Template</button>
  </div>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Template Catalog ({enabledCount} enabled / {store.data.templates.length} total)</div>
    <div class="card-action">
      <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
        <input class="input" type="search" style="width: 13rem" placeholder="Search distro or release…" bind:value={search} />
        <select class="select" style="width: auto" bind:value={distroFilter} aria-label="Filter distribution">
          <option value="all">All Distros</option>
          {#each distros as d}
            <option value={d}>{d}</option>
          {/each}
        </select>
        <select class="select" style="width: auto" bind:value={statusFilter} aria-label="Filter status">
          <option value="all">All</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Distribution</th><th>Release</th><th>Arch</th><th>Display Label</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {#each filteredTemplates as t (t.id)}
            <tr style="opacity: {t.enabled ? 1 : 0.65}">
              <td style="font-weight: 500">{t.distro}</td>
              <td class="as-mono">{t.release}</td>
              <td><span class="badge badge-outline as-mono">{t.arch || 'amd64'}</span></td>
              <td>{t.version_prefix ? `${t.version_prefix} - ${t.release}` : t.release}</td>
              <td>
                <span class="badge {t.enabled ? 'badge-secondary' : 'badge-outline'}">{t.enabled ? 'Enabled' : 'Disabled'}</span>
              </td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.375rem">
                  <button class="button {t.enabled ? 'button-outline' : ''} button-sm" type="button" onclick={() => toggleEnabled(t)}>
                    {t.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button class="button button-outline button-sm" type="button" onclick={() => updatePrefix(t)}>Prefix</button>
                  <button class="button button-destructive button-sm" type="button" onclick={() => deleteTemplate(t)}>Delete</button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="6" class="as-muted">No matching templates. Click "Sync Compatible Catalog" to import all images for your cluster architecture.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog open={showCreate} title="Add OS Template" onclose={() => { showCreate = false; }}>
  <form onsubmit={addTemplate}>
    <div class="field-group">
      <div class="field"><label class="label" for="tpl_d">Distribution</label><input class="input" id="tpl_d" bind:value={distro} placeholder="debian" required /></div>
      <div class="field"><label class="label" for="tpl_r">Release</label><input class="input" id="tpl_r" bind:value={rel} placeholder="trixie" required /></div>
      <div class="field"><label class="label" for="tpl_v">Optional Version Prefix</label><input class="input" id="tpl_v" bind:value={verPrefix} placeholder="13" /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Add Template</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(editTarget)}
  title={editTarget ? `Edit Version Prefix — ${editTarget.distro}/${editTarget.release}` : 'Edit Version Prefix'}
  description="Leave blank to display only the release name."
  maxWidth="28rem"
  onclose={() => { editTarget = null; }}
>
  <form onsubmit={submitPrefix}>
    <div class="field-group">
      <div class="field"><label class="label" for="tpl_ep">Version Prefix</label><input class="input" id="tpl_ep" bind:value={editPrefixVal} placeholder="13" /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { editTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Save Prefix</button>
      </div>
    </div>
  </form>
</Dialog>

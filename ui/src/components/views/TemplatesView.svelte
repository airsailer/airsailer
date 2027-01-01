<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let editTarget = $state(null);
  let editPrefixVal = $state('');
  let distro = $state('debian');
  let rel = $state('');
  let verPrefix = $state('');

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
      await loadTab('templates');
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
      await api('PATCH', `/api/v1/templates/${encodeURIComponent(editTarget.id)}`, { version_prefix: editPrefixVal.trim() });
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
          await loadTab('templates');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<div class="card">
  <div class="card-header">
    <div class="card-title">OS Templates Catalog</div>
    <div class="card-description">Manage distributions, releases, and optional display version prefixes (e.g. "13 - trixie").</div>
    <div class="card-action">
      <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ Add Template</button>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Distribution</th><th>Release</th><th>Version Prefix</th><th>Display Label</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {#each store.data.templates as t (t.id)}
            <tr>
              <td style="font-weight: 500">{t.distro}</td>
              <td class="as-mono">{t.release}</td>
              <td class="as-mono">{t.version_prefix || '—'}</td>
              <td>{t.version_prefix ? `${t.version_prefix} - ${t.release}` : t.release}</td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.375rem">
                  <button class="button button-outline button-sm" type="button" onclick={() => updatePrefix(t)}>Edit Prefix</button>
                  <button class="button button-destructive button-sm" type="button" onclick={() => deleteTemplate(t)}>Delete</button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="5" class="as-muted">No templates configured.</td></tr>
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

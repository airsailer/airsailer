<script>
  import { goto } from 'alumna';
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let renameTarget = $state(null);
  let renameVal = $state('');
  let orgName = $state('');
  let invEmail = $state('');
  let invRole = $state('member');

  function openRenameOrg(o) {
    renameTarget = o;
    renameVal = o.name;
  }

  async function submitRenameOrg(e) {
    e.preventDefault();
    if (!renameTarget) return;
    try {
      await api('PATCH', `/api/v1/orgs/${encodeURIComponent(renameTarget.id)}`, { name: renameVal.trim() });
      renameTarget = null;
      notify('Organization renamed');
      await loadTab('orgs', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteOrg(o) {
    openConfirm(
      `Delete organization '${o.name}'?`,
      'Organizations owning active cloud servers cannot be deleted.',
      'Delete Organization',
      async () => {
        try {
          await api('DELETE', `/api/v1/orgs/${encodeURIComponent(o.id)}`);
          if (store.data.activeOrgId === o.id) store.data.activeOrgId = '';
          notify(`Organization '${o.name}' deleted`);
          await loadTab('orgs', true);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  let activeOrg = $derived(store.orgs.find(o => o.id === store.data.activeOrgId) || null);

  function selectOrg(id) {
    store.data.activeOrgId = id;
    goto('/orgs/' + encodeURIComponent(id));
  }

  async function createOrg(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/orgs', { name: orgName.trim() });
      showCreate = false;
      orgName = '';
      store.data.activeOrgId = r.id;
      notify(`Organization '${r.name}' created`);
      await loadTab('orgs');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function inviteMember(e) {
    e.preventDefault();
    if (!activeOrg) return;
    try {
      await api('POST', `/api/v1/orgs/${encodeURIComponent(activeOrg.id)}/members`, {
        email: invEmail.trim(),
        role: invRole
      });
      invEmail = '';
      notify('Organization member added');
      await loadTab('orgs', true, activeOrg.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function removeMember(m) {
    openConfirm(
      `Remove '${m.email}' from '${activeOrg?.name}'?`,
      'This user will lose access to this organization.',
      'Remove Member',
      async () => {
        try {
          await api('DELETE', `/api/v1/orgs/${encodeURIComponent(activeOrg.id)}/members/${encodeURIComponent(m.user_id)}`);
          notify('Member removed');
          await loadTab('orgs', true, activeOrg.id);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Organizations</h1>
    <p class="as-page-desc">Share projects, servers, and DNS zones across team members with role-based access.</p>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New Organization</button>
  </div>
</header>

<div class="section" style="--gap: 1rem">
  <div class="col col-1-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Your Organizations ({store.orgs.length})</div>
      </div>
      <div class="card-content">
        <div class="stack" style="--stack-gap: 0.5rem">
          {#each store.orgs as o (o.id)}
            <button
              class="card"
              type="button"
              style="text-align: left; padding: 0.75rem; cursor: pointer; border-color: {o.id === store.data.activeOrgId ? 'var(--primary)' : 'var(--border)'}"
              onclick={() => selectOrg(o.id)}
            >
              <div class="cluster" style="justify-content: space-between">
                <strong>{o.name}</strong>
                <span class="badge badge-outline">{o.role || 'member'}</span>
              </div>
            </button>
          {:else}
            <p class="as-muted">No organizations yet.</p>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <div class="col col-1-2">
    {#if activeOrg}
      <div class="card">
        <div class="card-header">
          <div class="card-title">Members — {activeOrg.name}</div>
          <div class="card-action">
            <div class="cluster" style="--cluster-gap: 0.375rem">
              <button class="button button-outline button-sm" type="button" onclick={() => openRenameOrg(activeOrg)}>Rename</button>
              <button class="button button-destructive button-sm" type="button" onclick={() => deleteOrg(activeOrg)}>Delete</button>
            </div>
          </div>
        </div>
        <div class="card-content">
          <form onsubmit={inviteMember} style="margin-bottom: 1rem">
            <div class="section" style="--gap: 0.5rem">
              <div class="col col-1-2"><input class="input" type="email" bind:value={invEmail} placeholder="user@example.com" required /></div>
              <div class="col col-1-4">
                <select class="select" bind:value={invRole}>
                  <option value="member">member</option>
                  <option value="billing">billing</option>
                  <option value="admin">admin</option>
                  <option value="owner">owner</option>
                </select>
              </div>
              <div class="col col-1-4"><button class="button button-sm" type="submit">Add</button></div>
            </div>
          </form>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>Email</th><th>Role</th><th>Action</th></tr></thead>
              <tbody>
                {#each store.data.orgMembers as m (m.user_id)}
                  <tr>
                    <td>{m.email}</td>
                    <td><span class="badge badge-secondary">{m.role}</span></td>
                    <td><button class="button button-destructive button-sm" type="button" onclick={() => removeMember(m)}>Remove</button></td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    {:else}
      <div class="card"><div class="card-content as-muted">Select an organization to manage members.</div></div>
    {/if}
  </div>
</div>

<Dialog open={Boolean(renameTarget)} title="Rename Organization" maxWidth="28rem" onclose={() => { renameTarget = null; }}>
  <form onsubmit={submitRenameOrg}>
    <div class="field-group">
      <div class="field"><label class="label" for="og_rn">New Organization Name</label><input class="input" id="og_rn" bind:value={renameVal} required /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { renameTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Save Name</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showCreate} title="Create Organization" onclose={() => { showCreate = false; }}>
  <form onsubmit={createOrg}>
    <div class="field-group">
      <div class="field"><label class="label" for="og_n">Organization Name</label><input class="input" id="og_n" bind:value={orgName} placeholder="Acme Cloud" required /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create</button>
      </div>
    </div>
  </form>
</Dialog>

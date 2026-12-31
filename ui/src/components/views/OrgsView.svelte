<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let showCreate = $state(false);
  let orgName = $state('');
  let invEmail = $state('');
  let invRole = $state('member');

  let activeOrg = $derived(store.orgs.find(o => o.id === store.data.activeOrgId) || null);

  async function selectOrg(id) {
    store.data.activeOrgId = id;
    try {
      store.data.orgMembers = await api('GET', `/api/v1/orgs/${encodeURIComponent(id)}/members`);
    } catch (err) {
      notify(err.message, true);
    }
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
      await selectOrg(activeOrg.id);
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
          await selectOrg(activeOrg.id);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<div class="section" style="--gap: 1rem">
  <div class="col col-1-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Organizations</div>
        <div class="card-action"><button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New Org</button></div>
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
        <div class="card-header"><div class="card-title">Members — {activeOrg.name}</div></div>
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

{#if showCreate}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Organization">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Create Organization</div></div>
      <div class="card-content">
        <form onsubmit={createOrg}>
          <div class="field-group">
            <div class="field"><label class="label" for="og_n">Organization Name</label><input class="input" id="og_n" bind:value={orgName} placeholder="Acme Cloud" required /></div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
              <button class="button" type="submit">Create</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

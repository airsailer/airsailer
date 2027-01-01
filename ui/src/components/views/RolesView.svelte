<script>
  import { api, notify, openConfirm } from '../store.svelte';

  const ALL_STAFF_PERMS = [
    ['customers.read', 'Read customers'],
    ['support.read', 'Read support tickets'],
    ['support.reply', 'Reply to tickets'],
    ['support.transfer', 'Transfer tickets'],
    ['support.close', 'Close tickets'],
    ['nodes.read', 'View nodes'],
    ['nodes.manage', 'Manage nodes & IP pools'],
    ['dns.manage', 'Manage DNS service'],
    ['billing.read', 'Read billing/plans']
  ];

  let staffRoles = $state([]);
  let loaded = $state(false);
  let editRoleId = $state('');
  let roleName = $state('');
  let roleDesc = $state('');
  let rolePerms = $state([]);

  async function loadRoles() {
    try {
      staffRoles = (await api('GET', '/api/v1/admin/staff-roles')) || [];
      loaded = true;
    } catch (err) {
      notify(err.message || 'Failed to load staff roles', true);
    }
  }

  $effect(() => {
    if (!loaded) loadRoles();
  });

  function toggleRolePerm(p) {
    if (rolePerms.includes(p)) {
      rolePerms = rolePerms.filter(x => x !== p);
    } else {
      rolePerms = [...rolePerms, p];
    }
  }

  function startEditRole(r) {
    editRoleId = r.id;
    roleName = r.name;
    roleDesc = r.description || '';
    rolePerms = (r.permissions || '').split(',').map(x => x.trim()).filter(Boolean);
  }

  function resetRoleForm() {
    editRoleId = '';
    roleName = '';
    roleDesc = '';
    rolePerms = [];
  }

  async function saveStaffRole(e) {
    e.preventDefault();
    try {
      const payload = { name: roleName.trim(), description: roleDesc.trim(), permissions: rolePerms.join(',') };
      if (editRoleId) {
        await api('PUT', `/api/v1/admin/staff-roles/${encodeURIComponent(editRoleId)}`, payload);
        notify('Staff role updated');
      } else {
        await api('POST', '/api/v1/admin/staff-roles', payload);
        notify('Staff role created');
      }
      resetRoleForm();
      await loadRoles();
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteStaffRole(r) {
    openConfirm(
      `Delete staff role "${r.name}"?`,
      'Users currently assigned this role will lose its inherited permissions.',
      'Delete Role',
      async () => {
        try {
          await api('DELETE', `/api/v1/admin/staff-roles/${encodeURIComponent(r.id)}`);
          notify('Staff role deleted');
          await loadRoles();
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Staff Roles</h1>
  </div>
</header>

<div class="section" style="--gap: 1rem">
  <div class="col col-1-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Roles ({staffRoles.length})</div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Role</th><th>Permissions</th><th>Actions</th></tr></thead>
            <tbody>
              {#each staffRoles as r (r.id)}
                <tr>
                  <td>
                    <div style="font-weight: 500">{r.name} {#if r.is_builtin}<span class="badge badge-outline" style="font-size: 0.65rem">Built-in</span>{/if}</div>
                    {#if r.description}<div class="as-muted" style="font-size: var(--text-xs)">{r.description}</div>{/if}
                  </td>
                  <td class="as-mono" style="font-size: var(--text-xs)">{r.permissions || '—'}</td>
                  <td>
                    <div class="cluster" style="--cluster-gap: 0.375rem">
                      <button class="button button-outline button-sm" type="button" onclick={() => startEditRole(r)}>Edit</button>
                      {#if !r.is_builtin}
                        <button class="button button-destructive button-sm" type="button" onclick={() => deleteStaffRole(r)}>Delete</button>
                      {/if}
                    </div>
                  </td>
                </tr>
              {:else}
                <tr><td colspan="3" class="as-muted">No staff roles defined.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <div class="col col-1-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">{editRoleId ? 'Edit Role' : 'Create Role'}</div>
      </div>
      <div class="card-content">
        <form onsubmit={saveStaffRole}>
          <div class="field-group">
            <div class="field"><label class="label" for="sr_nm">Role Name</label><input class="input" id="sr_nm" bind:value={roleName} placeholder="NOC Engineer" required /></div>
            <div class="field"><label class="label" for="sr_ds">Description</label><input class="input" id="sr_ds" bind:value={roleDesc} placeholder="Optional summary" /></div>
            <div class="field">
              <span class="label">Permissions</span>
              <div class="cluster" style="--cluster-gap: 0.625rem; flex-wrap: wrap; margin-top: 0.35rem">
                {#each ALL_STAFF_PERMS as [perm, lbl]}
                  <label class="cluster" style="--cluster-gap: 0.375rem; font-size: var(--text-xs); cursor: pointer">
                    <input type="checkbox" class="checkbox" checked={rolePerms.includes(perm)} onchange={() => toggleRolePerm(perm)} />
                    <span>{lbl}</span>
                  </label>
                {/each}
              </div>
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem">
              <button class="button button-sm" type="submit">{editRoleId ? 'Update Role' : '+ Create Role'}</button>
              {#if editRoleId}
                <button class="button button-outline button-sm" type="button" onclick={resetRoleForm}>Cancel</button>
              {/if}
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>

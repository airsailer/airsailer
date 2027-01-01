<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  const PERM_MATRIX = [
    { key: 'support', label: 'Support Tickets', actions: ['read', 'write', 'delete'] },
    { key: 'customers', label: 'Customer Accounts & Orgs', actions: ['read', 'write', 'delete'] },
    { key: 'servers', label: 'Cloud Servers', actions: ['read', 'write', 'delete'] },
    { key: 'apps', label: 'Applications & Proxies', actions: ['read', 'write', 'delete'] },
    { key: 'services', label: 'Managed Services', actions: ['read', 'write', 'delete'] },
    { key: 'dns', label: 'Managed DNS & NSD Service', actions: ['read', 'write', 'delete'] },
    { key: 'backups', label: 'Backup Service & Snapshots', actions: ['read', 'write', 'delete'] },
    { key: 'nodes', label: 'Compute Nodes & Telemetry', actions: ['read', 'write', 'delete'] },
    { key: 'ips', label: 'Public IP Pools', actions: ['read', 'write', 'delete'] },
    { key: 'templates', label: 'OS & Custom Templates', actions: ['read', 'write', 'delete'] },
    { key: 'plans', label: 'Plans & Pricing', actions: ['read', 'write', 'delete'] },
    { key: 'roles', label: 'Staff Roles & Permissions', actions: ['read', 'write', 'delete'] },
    { key: 'audit', label: 'Audit Log', actions: ['read'] }
  ];

  let staffRoles = $derived(store.data.staffRoles || []);
  let editRoleId = $state('');
  let roleName = $state('');
  let roleDesc = $state('');
  let rolePerms = $state([]);

  async function loadRoles() {
    await loadTab('roles', true);
  }

  function normalizePerms(csv) {
    const out = [];
    const add = (p) => { if (p && !out.includes(p)) out.push(p); };
    for (const raw of String(csv || '').split(',')) {
      const p = raw.trim();
      if (!p) continue;
      if (p === 'support.reply' || p === 'support.transfer' || p === 'support.close') { add('support.write'); continue; }
      if (p === 'nodes.manage') { add('nodes.write'); add('ips.write'); continue; }
      if (p === 'dns.manage') { add('dns.write'); continue; }
      if (p === 'billing.read') { add('plans.read'); continue; }
      add(p);
    }
    return out;
  }

  function hasPerm(key, action) {
    return rolePerms.includes(`${key}.${action}`);
  }

  function togglePerm(key, action) {
    const p = `${key}.${action}`;
    if (rolePerms.includes(p)) {
      rolePerms = rolePerms.filter(x => x !== p);
    } else {
      rolePerms = [...rolePerms, p];
    }
  }

  function rowAllChecked(row) {
    return row.actions.every(a => rolePerms.includes(`${row.key}.${a}`));
  }

  function toggleRowAll(row) {
    const perms = row.actions.map(a => `${row.key}.${a}`);
    if (rowAllChecked(row)) {
      rolePerms = rolePerms.filter(x => !perms.includes(x));
    } else {
      const next = [...rolePerms];
      for (const p of perms) {
        if (!next.includes(p)) next.push(p);
      }
      rolePerms = next;
    }
  }

  function selectAllPerms() {
    const all = [];
    for (const row of PERM_MATRIX) {
      for (const a of row.actions) all.push(`${row.key}.${a}`);
    }
    rolePerms = all;
  }

  function clearAllPerms() {
    rolePerms = [];
  }

  function startEditRole(r) {
    editRoleId = r.id;
    roleName = r.name;
    roleDesc = r.description || '';
    rolePerms = normalizePerms(r.permissions);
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

<div class="stack" style="--stack-gap: 1.25rem">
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

  <div class="card">
    <div class="card-header">
      <div class="card-title">{editRoleId ? 'Edit Role' : 'Create Role'}</div>
      <div class="card-action">
        <div class="cluster" style="--cluster-gap: 0.375rem">
          <button class="button button-outline button-sm" type="button" onclick={selectAllPerms}>Select All</button>
          <button class="button button-ghost button-sm" type="button" onclick={clearAllPerms}>Clear</button>
        </div>
      </div>
    </div>
    <div class="card-content">
      <form onsubmit={saveStaffRole}>
        <div class="field-group">
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-2">
              <div class="field"><label class="label" for="sr_nm">Role Name</label><input class="input" id="sr_nm" bind:value={roleName} placeholder="NOC Engineer" required /></div>
            </div>
            <div class="col col-1-2">
              <div class="field"><label class="label" for="sr_ds">Description</label><input class="input" id="sr_ds" bind:value={roleDesc} placeholder="Optional summary" /></div>
            </div>
          </div>

          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th style="text-align: center; width: 6rem">Read</th>
                  <th style="text-align: center; width: 6rem">Write</th>
                  <th style="text-align: center; width: 6rem">Delete</th>
                  <th style="text-align: center; width: 6rem">All</th>
                </tr>
              </thead>
              <tbody>
                {#each PERM_MATRIX as row (row.key)}
                  <tr>
                    <td style="font-weight: 500">{row.label}</td>
                    {#each ['read', 'write', 'delete'] as act}
                      <td style="text-align: center">
                        {#if row.actions.includes(act)}
                          <input
                            type="checkbox"
                            class="checkbox"
                            aria-label={`${row.label} ${act}`}
                            checked={hasPerm(row.key, act)}
                            onchange={() => togglePerm(row.key, act)}
                          />
                        {:else}
                          <span class="as-muted">—</span>
                        {/if}
                      </td>
                    {/each}
                    <td style="text-align: center">
                      <input
                        type="checkbox"
                        class="checkbox"
                        aria-label={`All ${row.label} permissions`}
                        checked={rowAllChecked(row)}
                        onchange={() => toggleRowAll(row)}
                      />
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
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

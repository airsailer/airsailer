<script>
  import { goto } from 'alumna';
  import { store, api, notify, openConfirm, loadTab, enterActAs } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let editUserTarget = $state(null);
  let editRole = $state('user');
  let editStaffRoleId = $state('');
  let editStaffPerms = $state('');
  let editPassword = $state('');
  let editResetTotp = $state(false);
  let staffSearch = $state('');
  let userSearch = $state('');
  let email = $state('');
  let password = $state('');
  let firstName = $state('');
  let lastName = $state('');
  let role = $state('user');
  let createStaffRoleId = $state('');

  function isStaffAccount(u) {
    return u.role === 'super_admin' || u.role === 'admin' || Boolean(u.staff_role_id);
  }

  function roleNameById(rid) {
    if (!rid) return '';
    const r = store.data.staffRoles.find(x => x.id === rid);
    return r ? r.name : rid;
  }

  let staffAccounts = $derived(
    store.data.users.filter(u => {
      if (!isStaffAccount(u)) return false;
      const q = staffSearch.trim().toLowerCase();
      return !q || `${u.email} ${u.first_name || ''} ${u.last_name || ''} ${u.role} ${roleNameById(u.staff_role_id)}`.toLowerCase().includes(q);
    })
  );

  let customerAccounts = $derived(
    store.data.users.filter(u => {
      if (isStaffAccount(u)) return false;
      const q = userSearch.trim().toLowerCase();
      return !q || `${u.email} ${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(q);
    })
  );

  function openEditUser(u) {
    editUserTarget = u;
    editRole = u.role || 'user';
    editStaffRoleId = u.staff_role_id || '';
    editStaffPerms = '';
    editPassword = '';
    editResetTotp = false;
    api('GET', `/api/v1/admin/staff/${encodeURIComponent(u.id)}/permissions`)
      .then(r => { if (editUserTarget?.id === u.id) editStaffPerms = r.permissions || ''; })
      .catch(() => {});
  }

  async function saveEditUser(e) {
    e.preventDefault();
    if (!editUserTarget) return;
    const uid = editUserTarget.id;
    const payload = { role: editRole, reset_totp: Boolean(editResetTotp) };
    if (editPassword.trim()) payload.password = editPassword;
    try {
      await api('PATCH', `/api/v1/users/${encodeURIComponent(uid)}`, payload);
      if (editRole === 'user') {
        await api('PUT', `/api/v1/admin/users/${encodeURIComponent(uid)}/staff-role`, {
          staff_role_id: editStaffRoleId
        });
        await api('PUT', `/api/v1/admin/staff/${encodeURIComponent(uid)}/permissions`, {
          permissions: editStaffPerms.trim()
        });
      }
      editUserTarget = null;
      notify('User updated');
      await loadTab('users', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function createUser(e) {
    e.preventDefault();
    try {
      const payload = {
        email: email.trim(),
        password,
        role,
        first_name: firstName.trim(),
        last_name: lastName.trim()
      };
      if (role === 'user' && createStaffRoleId) {
        payload.staff_role_id = createStaffRoleId;
      }
      await api('POST', '/api/v1/users', payload);
      showCreate = false;
      email = ''; password = ''; firstName = ''; lastName = ''; role = 'user'; createStaffRoleId = '';
      notify('User created');
      await loadTab('users', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteUser(u) {
    openConfirm(
      `Delete user '${u.email}'?`,
      'Users owning active containers cannot be deleted. The last super_admin is always protected.',
      'Delete User',
      async () => {
        try {
          await api('DELETE', `/api/v1/users/${encodeURIComponent(u.id)}`);
          notify(`User '${u.email}' deleted`);
          await loadTab('users');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Users</h1>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New User</button>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">Staff Accounts ({staffAccounts.length})</div>
      <div class="card-action">
        <input class="input" type="search" style="width: 14rem" placeholder="Search staff…" bind:value={staffSearch} />
      </div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>2FA</th><th>Actions</th></tr></thead>
          <tbody>
            {#each staffAccounts as u (u.id)}
              <tr>
                <td style="font-weight: 500">{u.email}</td>
                <td class="as-muted">{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap">
                    <span class="badge badge-secondary">{u.role}</span>
                    {#if u.staff_role_id}
                      <span class="badge badge-outline">{roleNameById(u.staff_role_id)}</span>
                    {/if}
                  </div>
                </td>
                <td><span class="badge {u.totp_enabled ? 'badge-secondary' : 'badge-outline'}">{u.totp_enabled ? 'Enabled' : 'Off'}</span></td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem">
                    {#if u.id !== store.me?.user_id && u.role !== 'super_admin'}
                      <button class="button button-outline button-sm" type="button" onclick={async () => { try { await enterActAs(u.id, u.email); goto('/servers'); } catch (err) { notify(err.message, true); } }}>Open Account</button>
                    {/if}
                    <button class="button button-outline button-sm" type="button" onclick={() => openEditUser(u)}>Edit</button>
                    {#if u.id !== store.me?.user_id}
                      <button class="button button-destructive button-sm" type="button" onclick={() => deleteUser(u)}>Delete</button>
                    {/if}
                  </div>
                </td>
              </tr>
            {:else}
              <tr><td colspan="5" class="as-muted">No staff accounts match your search.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">User Accounts ({customerAccounts.length})</div>
      <div class="card-action">
        <input class="input" type="search" style="width: 14rem" placeholder="Search users…" bind:value={userSearch} />
      </div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Email</th><th>Name</th><th>2FA</th><th>Actions</th></tr></thead>
          <tbody>
            {#each customerAccounts as u (u.id)}
              <tr>
                <td style="font-weight: 500">{u.email}</td>
                <td class="as-muted">{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</td>
                <td><span class="badge {u.totp_enabled ? 'badge-secondary' : 'badge-outline'}">{u.totp_enabled ? 'Enabled' : 'Off'}</span></td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem">
                    {#if u.id !== store.me?.user_id && u.role !== 'super_admin'}
                      <button class="button button-outline button-sm" type="button" onclick={async () => { try { await enterActAs(u.id, u.email); goto('/servers'); } catch (err) { notify(err.message, true); } }}>Open Account</button>
                    {/if}
                    <button class="button button-outline button-sm" type="button" onclick={() => openEditUser(u)}>Edit</button>
                    {#if u.id !== store.me?.user_id}
                      <button class="button button-destructive button-sm" type="button" onclick={() => deleteUser(u)}>Delete</button>
                    {/if}
                  </div>
                </td>
              </tr>
            {:else}
              <tr><td colspan="4" class="as-muted">No user accounts found.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<Dialog
  open={Boolean(editUserTarget)}
  title={editUserTarget ? `Edit User — ${editUserTarget.email}` : 'Edit User'}
  maxWidth="30rem"
  onclose={() => { editUserTarget = null; }}
>
  <form onsubmit={saveEditUser}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="eu_r">Platform Role</label>
        <select class="select" id="eu_r" bind:value={editRole}>
          <option value="user">user (Customer / Staff)</option>
          <option value="admin">admin</option>
          <option value="super_admin">super_admin</option>
        </select>
      </div>
      {#if editRole === 'user'}
        <div class="field">
          <label class="label" for="eu_sr">Staff Role (optional)</label>
          <select class="select" id="eu_sr" bind:value={editStaffRoleId}>
            <option value="">None (regular customer)</option>
            {#each store.data.staffRoles as sr (sr.id)}
              <option value={sr.id}>{sr.name}</option>
            {/each}
          </select>
        </div>
        <div class="field">
          <label class="label" for="eu_sp">Direct Permission Overrides (CSV)</label>
          <input class="input as-mono" id="eu_sp" bind:value={editStaffPerms} placeholder="customers.read,support.read" />
        </div>
      {/if}
      <div class="field">
        <label class="label" for="eu_p">Reset Password (optional, 8–72 chars)</label>
        <input class="input" id="eu_p" type="password" minlength="8" maxlength="72" bind:value={editPassword} placeholder="Leave blank to keep current" />
      </div>
      {#if editUserTarget?.totp_enabled}
        <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
          <input type="checkbox" class="checkbox" bind:checked={editResetTotp} />
          <span>Reset / disable 2FA for account recovery</span>
        </label>
      {/if}
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { editUserTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Save Changes</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showCreate} title="Create User Account" maxWidth="30rem" onclose={() => { showCreate = false; }}>
  <form onsubmit={createUser}>
    <div class="field-group">
      <div class="field"><label class="label" for="nu_e">Email</label><input class="input" id="nu_e" type="email" bind:value={email} required /></div>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="nu_fn">First Name (optional)</label><input class="input" id="nu_fn" bind:value={firstName} placeholder="Jane" maxlength="80" /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="nu_ln">Last Name (optional)</label><input class="input" id="nu_ln" bind:value={lastName} placeholder="Doe" maxlength="80" /></div></div>
      </div>
      <div class="field"><label class="label" for="nu_p">Password (8–72 chars)</label><input class="input" id="nu_p" type="password" minlength="8" maxlength="72" bind:value={password} required /></div>
      <div class="field">
        <label class="label" for="nu_r">Platform Role</label>
        <select class="select" id="nu_r" bind:value={role}>
          <option value="user">user (Customer / Staff)</option>
          <option value="admin">admin</option>
          {#if store.me?.role === 'super_admin'}
            <option value="super_admin">super_admin</option>
          {/if}
        </select>
      </div>
      {#if role === 'user'}
        <div class="field">
          <label class="label" for="nu_sr">Staff Role (optional)</label>
          <select class="select" id="nu_sr" bind:value={createStaffRoleId}>
            <option value="">None (regular customer)</option>
            {#each store.data.staffRoles as sr (sr.id)}
              <option value={sr.id}>{sr.name}</option>
            {/each}
          </select>
        </div>
      {/if}
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create User</button>
      </div>
    </div>
  </form>
</Dialog>

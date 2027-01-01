<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showCreate = $state(false);
  let editUserTarget = $state(null);
  let editRole = $state('user');
  let editPassword = $state('');
  let editResetTotp = $state(false);
  let userSearch = $state('');
  let email = $state('');
  let password = $state('');
  let role = $state('user');

  let filteredUsers = $derived(
    store.data.users.filter(u => {
      const q = userSearch.trim().toLowerCase();
      return !q || `${u.email} ${u.role}`.toLowerCase().includes(q);
    })
  );

  function openEditUser(u) {
    editUserTarget = u;
    editRole = u.role || 'user';
    editPassword = '';
    editResetTotp = false;
  }

  async function saveEditUser(e) {
    e.preventDefault();
    if (!editUserTarget) return;
    const payload = { role: editRole, reset_totp: Boolean(editResetTotp) };
    if (editPassword.trim()) payload.password = editPassword;
    try {
      await api('PATCH', `/api/v1/users/${encodeURIComponent(editUserTarget.id)}`, payload);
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
      await api('POST', '/api/v1/users', { email: email.trim(), password, role });
      showCreate = false;
      email = ''; password = ''; role = 'user';
      notify('User created with personal account and default project');
      await loadTab('users');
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
    <h1 class="as-page-title">Platform Users</h1>
    <p class="as-page-desc">Provision customer accounts, adjust platform roles, and recover locked 2FA or passwords.</p>
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem">
    <input class="input" type="search" style="width: 14rem" placeholder="Search email or role…" bind:value={userSearch} />
    <button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New User</button>
  </div>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Accounts ({filteredUsers.length})</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>2FA</th><th>Actions</th></tr></thead>
        <tbody>
          {#each filteredUsers as u (u.id)}
            <tr>
              <td style="font-weight: 500">{u.email}</td>
              <td class="as-muted">{[u.first_name, u.last_name].filter(Boolean).join(' ') || '—'}</td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap">
                  <span class="badge badge-secondary">{u.role}</span>
                  {#if u.staff_role_id}
                    <span class="badge badge-outline">{u.staff_role_id}</span>
                  {/if}
                </div>
              </td>
              <td><span class="badge {u.totp_enabled ? 'badge-secondary' : 'badge-outline'}">{u.totp_enabled ? 'Enabled' : 'Off'}</span></td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.375rem">
                  <button class="button button-outline button-sm" type="button" onclick={() => openEditUser(u)}>Edit</button>
                  {#if u.id !== store.me?.user_id}
                    <button class="button button-destructive button-sm" type="button" onclick={() => deleteUser(u)}>Delete</button>
                  {/if}
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="5" class="as-muted">No users found.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog
  open={Boolean(editUserTarget)}
  title={editUserTarget ? `Edit User — ${editUserTarget.email}` : 'Edit User'}
  maxWidth="28rem"
  onclose={() => { editUserTarget = null; }}
>
  <form onsubmit={saveEditUser}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="eu_r">Role</label>
        <select class="select" id="eu_r" bind:value={editRole}>
          <option value="user">user (Customer / Tenant)</option>
          <option value="admin">admin</option>
          <option value="super_admin">super_admin</option>
        </select>
      </div>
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

<Dialog open={showCreate} title="Create User Account" onclose={() => { showCreate = false; }}>
  <form onsubmit={createUser}>
    <div class="field-group">
      <div class="field"><label class="label" for="nu_e">Email</label><input class="input" id="nu_e" type="email" bind:value={email} required /></div>
      <div class="field"><label class="label" for="nu_p">Password (8–72 chars)</label><input class="input" id="nu_p" type="password" minlength="8" maxlength="72" bind:value={password} required /></div>
      <div class="field">
        <label class="label" for="nu_r">Role</label>
        <select class="select" id="nu_r" bind:value={role}>
          <option value="user">user (Customer / Tenant)</option>
          <option value="admin">admin</option>
          <option value="super_admin">super_admin</option>
        </select>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create User</button>
      </div>
    </div>
  </form>
</Dialog>

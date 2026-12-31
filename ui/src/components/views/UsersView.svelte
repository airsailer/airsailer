<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let showCreate = $state(false);
  let email = $state('');
  let password = $state('');
  let role = $state('user');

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

<div class="card">
  <div class="card-header">
    <div class="card-title">Platform Users</div>
    <div class="card-description">Provision independent customer accounts or secondary platform administrators.</div>
    <div class="card-action"><button class="button button-sm" type="button" onclick={() => { showCreate = true; }}>+ New User</button></div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Email</th><th>Role</th><th>2FA</th><th>Action</th></tr></thead>
        <tbody>
          {#each store.data.users as u (u.id)}
            <tr>
              <td style="font-weight: 500">{u.email}</td>
              <td><span class="badge badge-secondary">{u.role}</span></td>
              <td><span class="badge {u.totp_enabled ? 'badge-secondary' : 'badge-outline'}">{u.totp_enabled ? 'Enabled' : 'Off'}</span></td>
              <td><button class="button button-destructive button-sm" type="button" onclick={() => deleteUser(u)}>Delete</button></td>
            </tr>
          {:else}
            <tr><td colspan="4" class="as-muted">No users found.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if showCreate}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New User">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Create User Account</div></div>
      <div class="card-content">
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
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
              <button class="button" type="submit">Create User</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

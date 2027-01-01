<script>
  import { store, api, notify, loadTab } from '../store.svelte';

  let smtpHost = $state('');
  let smtpPort = $state(587);
  let smtpTls = $state('starttls');
  let smtpUser = $state('');
  let smtpPass = $state('');
  let smtpFrom = $state('');

  let supportEnabled = $state(Boolean(store.features.support_enabled));
  let staffUserId = $state('');
  let staffPerms = $state('customers.read,support.read,support.reply,support.transfer,support.close');

  $effect(() => {
    if (store.data.smtp) {
      smtpHost = store.data.smtp.host || '';
      smtpPort = store.data.smtp.port || 587;
      smtpTls = store.data.smtp.tls_mode || 'starttls';
      smtpUser = store.data.smtp.username || '';
      smtpFrom = store.data.smtp.from_email || '';
    }
    supportEnabled = Boolean(store.features.support_enabled);
  });

  async function saveSmtp(e) {
    e.preventDefault();
    try {
      const payload = {
        host: smtpHost.trim(),
        port: Number(smtpPort),
        tls_mode: smtpTls,
        username: smtpUser.trim(),
        from_email: smtpFrom.trim()
      };
      if (smtpPass.length > 0) payload.password = smtpPass;
      await api('PUT', '/api/v1/admin/smtp', payload);
      smtpPass = '';
      notify('SMTP configuration saved (password encrypted at rest)');
      await loadTab('admin_ops');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function saveSupportToggle(e) {
    e.preventDefault();
    try {
      await api('PUT', '/api/v1/admin/support-service', { support_enabled: Boolean(supportEnabled) });
      store.features.support_enabled = Boolean(supportEnabled);
      notify(supportEnabled ? 'Support ticketing enabled' : 'Support ticketing disabled');
    } catch (err) {
      notify(err.message, true);
    }
  }

  $effect(() => {
    if (!staffUserId) return;
    const uid = staffUserId;
    api('GET', `/api/v1/admin/staff/${encodeURIComponent(uid)}/permissions`)
      .then(r => {
        if (staffUserId === uid) staffPerms = r.permissions || '';
      })
      .catch(() => {});
  });

  async function saveStaffPerms(e) {
    e.preventDefault();
    if (!staffUserId) { notify('Select a user first', true); return; }
    try {
      await api('PUT', `/api/v1/admin/staff/${encodeURIComponent(staffUserId)}/permissions`, {
        permissions: staffPerms.trim()
      });
      notify('Staff permissions updated');
    } catch (err) {
      notify(err.message, true);
    }
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Email &amp; Support</h1>
    <p class="as-page-desc">Configure encrypted SMTP email relay, optional customer ticketing, and granular staff permissions.</p>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">SMTP Email Relay</div>
      <div class="card-description">Optional SMTP configuration for password recovery and account alert emails. Password is encrypted at rest with AES-256-GCM.</div>
    </div>
    <div class="card-content">
      <form onsubmit={saveSmtp}>
        <div class="field-group">
          <div class="cluster" style="--cluster-gap: 0.5rem">
            <span class="badge {smtpHost.trim() ? 'badge-secondary' : 'badge-outline'}">{smtpHost.trim() ? 'SMTP Configured' : 'SMTP Not Configured'}</span>
            <span class="as-muted" style="font-size: var(--text-xs)">Leave host blank to disable outbound email.</span>
          </div>
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-2"><div class="field"><label class="label" for="sm_h">SMTP Host</label><input class="input as-mono" id="sm_h" bind:value={smtpHost} placeholder="smtp.example.com" /></div></div>
            <div class="col col-1-4"><div class="field"><label class="label" for="sm_p">Port</label><input class="input" id="sm_p" type="number" min="1" max="65535" bind:value={smtpPort} /></div></div>
            <div class="col col-1-4">
              <div class="field">
                <label class="label" for="sm_t">TLS Mode</label>
                <select class="select" id="sm_t" bind:value={smtpTls}>
                  <option value="starttls">STARTTLS</option>
                  <option value="tls">Implicit TLS</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          </div>
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_u">Username</label><input class="input" id="sm_u" bind:value={smtpUser} /></div></div>
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_pw">Password ({store.data.smtp?.password_configured ? 'configured — leave blank to keep' : 'not set'})</label><input class="input" id="sm_pw" type="password" bind:value={smtpPass} autocomplete="new-password" /></div></div>
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_f">From Email</label><input class="input" id="sm_f" type="email" bind:value={smtpFrom} placeholder="noreply@airsailer.io" /></div></div>
          </div>
          <div><button class="button button-sm" type="submit">Save SMTP Settings</button></div>
        </div>
      </form>
    </div>
  </div>

  <div class="section" style="--gap: 1rem">
    <div class="col col-1-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Optional Support Desk</div>
          <div class="card-description">Toggle customer support ticketing and staff queues.</div>
        </div>
        <div class="card-content">
          <form onsubmit={saveSupportToggle}>
            <div class="field-group">
              <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
                <input type="checkbox" class="checkbox" bind:checked={supportEnabled} />
                <span>Enable Support Ticketing</span>
              </label>
              <div><button class="button button-sm" type="submit">Save Support Setting</button></div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="col col-1-2">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Staff Permissions</div>
          <div class="card-description">Grant scoped read-only customer or support permissions to regular user accounts.</div>
        </div>
        <div class="card-content">
          <form onsubmit={saveStaffPerms}>
            <div class="field-group">
              <div class="field">
                <label class="label" for="st_uid">User Account</label>
                <select class="select" id="st_uid" bind:value={staffUserId}>
                  <option value="">Select a user…</option>
                  {#each store.data.users.filter(u => u.role === 'user') as u (u.id)}
                    <option value={u.id}>{u.email}</option>
                  {/each}
                </select>
              </div>
              <div class="field">
                <label class="label" for="st_p">Permissions CSV</label>
                <input class="input as-mono" id="st_p" bind:value={staffPerms} placeholder="customers.read,support.read,support.reply" />
              </div>
              <div><button class="button button-sm" type="submit">Update Staff Permissions</button></div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</div>

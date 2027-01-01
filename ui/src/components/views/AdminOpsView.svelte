<script>
  import { route } from 'alumna';
  import { store, api, notify, loadTab, fmtUsd } from '../store.svelte';

  let section = $derived(
    route.path === '/admin/email' ? 'email'
      : route.path === '/admin/support' ? 'support'
      : route.path === '/admin/backups' ? 'backups'
      : route.path === '/admin/ips' ? 'ips'
      : 'all'
  );
  let pageTitle = $derived(
    section === 'email' ? 'Email (SMTP)'
      : section === 'support' ? 'Support Desk'
      : section === 'backups' ? 'Backup Service (Garage S3)'
      : section === 'ips' ? 'Public IP Pools'
      : 'Platform Services'
  );
  let pageDesc = $derived(
    section === 'email' ? 'Configure encrypted outbound SMTP relay for password recovery and alert emails.'
      : section === 'support' ? 'Enable customer ticketing and manage granular staff permissions.'
      : section === 'backups' ? 'Configure optional full-backup storage backed by an Airsailer Garage S3 cluster or S3-compatible bucket.'
      : section === 'ips' ? 'Manage regional pools of dedicated and floating public IPv4 addresses with optional pricing.'
      : 'Configure outbound SMTP, customer support desk, full backups, and public IP pools.'
  );

  let bkpEnabled = $state(false);
  let bkpEndpoint = $state('');
  let bkpBucket = $state('airsailer-backups');
  let bkpRegion = $state('garage');
  let bkpAccess = $state('');
  let bkpSecret = $state('');
  let bkpPriceGb = $state(0);
  let bkpLoaded = $state(false);

  let ipPools = $state([]);
  let newIpAddr = $state('');
  let newIpKind = $state('dedicated');
  let newIpPrice = $state(0);

  async function loadExtras() {
    try {
      const [bs, ips] = await Promise.all([
        api('GET', '/api/v1/admin/backup-service'),
        api('GET', '/api/v1/admin/ips')
      ]);
      bkpEnabled = Boolean(bs.backup_enabled);
      bkpEndpoint = bs.s3_endpoint || '';
      bkpBucket = bs.s3_bucket || 'airsailer-backups';
      bkpRegion = bs.s3_region || 'garage';
      bkpAccess = bs.s3_access_key || '';
      bkpPriceGb = bs.price_gb_cents_mo || 0;
      ipPools = ips || [];
      bkpLoaded = true;
    } catch {}
  }

  $effect(() => {
    if (!bkpLoaded) loadExtras();
  });

  async function saveBackupService(e) {
    e.preventDefault();
    try {
      await api('PUT', '/api/v1/admin/backup-service', {
        backup_enabled: bkpEnabled,
        s3_endpoint: bkpEndpoint.trim(),
        s3_bucket: bkpBucket.trim(),
        s3_region: bkpRegion.trim(),
        s3_access_key: bkpAccess.trim(),
        s3_secret_key: bkpSecret.trim(),
        price_gb_cents_mo: Number(bkpPriceGb)
      });
      bkpSecret = '';
      notify('Backup service settings saved');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function addIpPool(e) {
    e.preventDefault();
    try {
      await api('POST', '/api/v1/admin/ips', {
        ip_address: newIpAddr.trim(),
        kind: newIpKind,
        price_cents_mo: Number(newIpPrice)
      });
      newIpAddr = '';
      notify('Public IP added to pool');
      await loadExtras();
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function removeIpPool(ip) {
    try {
      await api('DELETE', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`);
      notify('Public IP removed');
      await loadExtras();
    } catch (err) {
      notify(err.message, true);
    }
  }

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
    <h1 class="as-page-title">{pageTitle}</h1>
    <p class="as-page-desc">{pageDesc}</p>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  {#if section === 'all' || section === 'email'}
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
  {/if}

  {#if section === 'all' || section === 'support'}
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
  {/if}

  {#if section === 'all' || section === 'backups' || section === 'ips'}
  <div class="section" style="--gap: 1rem">
    {#if section === 'all' || section === 'backups'}
    <div class="{section === 'backups' ? 'col col-1-1' : 'col col-1-2'}">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Full-Backup Service (Garage S3)</div>
          <div class="card-description">Optional full-backup storage backed by an Airsailer Garage S3 cluster or any S3-compatible bucket.</div>
        </div>
        <div class="card-content">
          <form onsubmit={saveBackupService}>
            <div class="field-group">
              <label class="cluster" style="--cluster-gap: 0.5rem; align-items: center; cursor: pointer">
                <input type="checkbox" bind:checked={bkpEnabled} />
                <span style="font-weight: 500">Enable Full-Backup Service for customers</span>
              </label>
              <div class="field"><label class="label" for="bk_ep">S3 / Garage Endpoint URL</label><input class="input as-mono" id="bk_ep" bind:value={bkpEndpoint} placeholder="https://s3.hil1.airsailer.io" /></div>
              <div class="section" style="--gap: 0.75rem">
                <div class="col col-1-2"><div class="field"><label class="label" for="bk_bkt">Bucket</label><input class="input as-mono" id="bk_bkt" bind:value={bkpBucket} /></div></div>
                <div class="col col-1-2"><div class="field"><label class="label" for="bk_reg">Region</label><input class="input as-mono" id="bk_reg" bind:value={bkpRegion} /></div></div>
              </div>
              <div class="section" style="--gap: 0.75rem">
                <div class="col col-1-2"><div class="field"><label class="label" for="bk_ak">Access Key</label><input class="input as-mono" id="bk_ak" bind:value={bkpAccess} /></div></div>
                <div class="col col-1-2"><div class="field"><label class="label" for="bk_sk">Secret Key (blank = keep)</label><input class="input" id="bk_sk" type="password" bind:value={bkpSecret} /></div></div>
              </div>
              <div class="field"><label class="label" for="bk_pr">Optional Price per GB (cents/mo)</label><input class="input" id="bk_pr" type="number" min="0" bind:value={bkpPriceGb} /></div>
              <div><button class="button button-sm" type="submit">Save Backup Settings</button></div>
            </div>
          </form>
        </div>
      </div>
    </div>
    {/if}

    {#if section === 'all' || section === 'ips'}
    <div class="{section === 'ips' ? 'col col-1-1' : 'col col-1-2'}">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Dedicated &amp; Floating Public IP Pools</div>
          <div class="card-description">Manage extra dedicated IPv4s (e.g., mail servers) and movable floating IPs with separate pricing.</div>
        </div>
        <div class="card-content">
          <form onsubmit={addIpPool} style="margin-bottom: 0.75rem">
            <div class="section" style="--gap: 0.5rem">
              <div class="col col-1-3"><input class="input as-mono" bind:value={newIpAddr} placeholder="203.0.113.50" required /></div>
              <div class="col col-1-3">
                <select class="select" bind:value={newIpKind}>
                  <option value="dedicated">Dedicated</option>
                  <option value="floating">Floating</option>
                </select>
              </div>
              <div class="col col-1-3"><input class="input" type="number" min="0" bind:value={newIpPrice} placeholder="cents/mo" /></div>
            </div>
            <div style="margin-top: 0.5rem"><button class="button button-sm" type="submit">+ Add Public IP</button></div>
          </form>
          <div class="table-wrap">
            <table class="table">
              <thead><tr><th>IP</th><th>Kind</th><th>Price</th><th>Assigned</th><th></th></tr></thead>
              <tbody>
                {#each ipPools as ip (ip.id)}
                  <tr>
                    <td class="as-mono">{ip.ip_address}</td>
                    <td><span class="badge badge-outline">{ip.kind}</span></td>
                    <td class="as-mono">{ip.price_cents_mo > 0 ? `${fmtUsd(ip.price_cents_mo)}/mo` : 'Free'}</td>
                    <td class="as-mono" style="font-size: var(--text-xs)">{ip.assigned_container_id || 'Available'}</td>
                    <td><button class="button button-destructive button-sm" type="button" onclick={() => removeIpPool(ip)}>Remove</button></td>
                  </tr>
                {:else}
                  <tr><td colspan="5" class="as-muted">No extra public IPs configured.</td></tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    {/if}
  </div>
  {/if}
</div>

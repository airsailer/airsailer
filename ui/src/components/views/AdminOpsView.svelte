<script>
  import { route } from 'alumna';
  import { store, api, notify, loadTab, fmtUsd, openConfirm } from '../store.svelte';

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
      : section === 'backups' ? 'Backup Service'
      : section === 'ips' ? 'Public IP Pools'
      : 'Platform Services'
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
  let newIpNodeId = $state('');
  let newIpAddr = $state('');
  let newIpKind = $state('dedicated');
  let newIpPrice = $state(0);

  let smtpHost = $state('');
  let smtpPort = $state(587);
  let smtpTls = $state('starttls');
  let smtpUser = $state('');
  let smtpPass = $state('');
  let smtpFrom = $state('');

  let supportEnabled = $state(Boolean(store.features.support_enabled));

  async function loadExtras() {
    try {
      const [bs, ips] = await Promise.all([
        api('GET', '/api/v1/admin/backup-service').catch(() => null),
        api('GET', '/api/v1/admin/ips').catch(() => [])
      ]);
      if (bs) {
        bkpEnabled = Boolean(bs.backup_enabled);
        bkpEndpoint = bs.s3_endpoint || '';
        bkpBucket = bs.s3_bucket || 'airsailer-backups';
        bkpRegion = bs.s3_region || 'garage';
        bkpAccess = bs.s3_access_key || '';
        bkpPriceGb = bs.price_gb_cents_mo || 0;
      }
      ipPools = ips || [];
      bkpLoaded = true;
    } catch (err) {
      notify(err.message || 'Failed to load platform service settings', true);
    }
  }

  $effect(() => {
    if (!bkpLoaded) loadExtras();
  });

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
        node_id: newIpNodeId,
        ip_address: newIpAddr.trim(),
        kind: newIpKind,
        price_cents_mo: Number(newIpPrice),
        managed: true
      });
      newIpAddr = '';
      notify('Public IP added to pool');
      await loadExtras();
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function toggleIpManaged(ip) {
    try {
      await api('PATCH', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`, {
        managed: !ip.managed
      });
      notify(ip.managed ? 'IP set to Unmanaged' : 'IP set to Managed');
      await loadExtras();
    } catch (err) {
      notify(err.message, true);
    }
  }

  function removeIpPool(ip) {
    openConfirm(
      `Remove public IP ${ip.ip_address}?`,
      'This removes the IP from Airsailer management. Assigned IPs must be unassigned first.',
      'Remove IP',
      async () => {
        try {
          await api('DELETE', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`);
          notify('Public IP removed');
          await loadExtras();
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  function nodeNameById(nid) {
    if (!nid) return 'Unassigned';
    const nd = store.data.nodes.find(n => n.id === nid);
    return nd ? nd.name : nid;
  }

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
      notify('SMTP configuration saved');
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
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">{pageTitle}</h1>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  {#if section === 'all' || section === 'email'}
  <div class="card">
    <div class="card-header">
      <div class="card-title">SMTP Email Relay</div>
    </div>
    <div class="card-content">
      <form onsubmit={saveSmtp}>
        <div class="field-group">
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-2"><div class="field"><label class="label" for="sm_h">SMTP Host</label><input class="input" id="sm_h" bind:value={smtpHost} placeholder="smtp.postmarkapp.com" /></div></div>
            <div class="col col-1-4"><div class="field"><label class="label" for="sm_p">Port</label><input class="input" id="sm_p" type="number" min="1" max="65535" bind:value={smtpPort} /></div></div>
            <div class="col col-1-4">
              <div class="field">
                <label class="label" for="sm_t">TLS Mode</label>
                <select class="select" id="sm_t" bind:value={smtpTls}>
                  <option value="starttls">STARTTLS</option>
                  <option value="tls">Implicit TLS (465)</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
          </div>
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_u">Username</label><input class="input" id="sm_u" bind:value={smtpUser} /></div></div>
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_pw">Password {store.data.smtp?.password_configured ? '(configured)' : ''}</label><input class="input" id="sm_pw" type="password" bind:value={smtpPass} placeholder="Leave blank to keep" /></div></div>
            <div class="col col-1-3"><div class="field"><label class="label" for="sm_f">From Address</label><input class="input" id="sm_f" bind:value={smtpFrom} placeholder="noreply@airsailer.io" /></div></div>
          </div>
          <div><button class="button button-sm" type="submit">Save SMTP Settings</button></div>
        </div>
      </form>
    </div>
  </div>
  {/if}

  {#if section === 'all' || section === 'support'}
  <div class="card">
    <div class="card-header">
      <div class="card-title">Customer Support Ticketing</div>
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
  {/if}

  {#if section === 'all' || section === 'backups'}
  <div class="card">
    <div class="card-header">
      <div class="card-title">Full-Backup Storage (Garage S3)</div>
    </div>
    <div class="card-content">
      <form onsubmit={saveBackupService}>
        <div class="field-group">
          <label class="cluster" style="--cluster-gap: 0.5rem; align-items: center; cursor: pointer">
            <input type="checkbox" class="checkbox" bind:checked={bkpEnabled} />
            <span style="font-weight: 500">Enable Full-Backup Service</span>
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
  {/if}

  {#if section === 'all' || section === 'ips'}
  <div class="card">
    <div class="card-header">
      <div class="card-title">Dedicated &amp; Floating Public IP Pools</div>
    </div>
    <div class="card-content">
      <form onsubmit={addIpPool} style="margin-bottom: 0.75rem">
        <div class="section" style="--gap: 0.5rem; align-items: end">
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="ip_nd">Node</label>
              <select class="select" id="ip_nd" bind:value={newIpNodeId} required>
                <option value="">Select node…</option>
                {#each store.data.nodes as nd (nd.id)}
                  <option value={nd.id}>{nd.name} ({nd.public_ip || 'no IP'})</option>
                {/each}
              </select>
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="ip_addr">Public IPv4</label>
              <input class="input as-mono" id="ip_addr" bind:value={newIpAddr} placeholder="203.0.113.50" required />
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="ip_kind">Kind</label>
              <select class="select" id="ip_kind" bind:value={newIpKind}>
                <option value="dedicated">Dedicated</option>
                <option value="floating">Floating</option>
              </select>
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="ip_pr">Price (cents/mo)</label>
              <input class="input" id="ip_pr" type="number" min="0" bind:value={newIpPrice} />
            </div>
          </div>
        </div>
        <div style="margin-top: 0.5rem"><button class="button button-sm" type="submit">+ Add Public IP</button></div>
      </form>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>IP</th><th>Node</th><th>Kind</th><th>Price</th><th>Managed</th><th>Assigned</th><th></th></tr></thead>
          <tbody>
            {#each ipPools as ip (ip.id)}
              <tr>
                <td class="as-mono">{ip.ip_address}</td>
                <td class="as-mono" style="font-size: var(--text-xs)">{nodeNameById(ip.node_id)}</td>
                <td><span class="badge badge-outline">{ip.kind}</span></td>
                <td class="as-mono">{ip.price_cents_mo > 0 ? `${fmtUsd(ip.price_cents_mo)}/mo` : 'Free'}</td>
                <td>
                  <button
                    class="button button-sm {ip.managed ? 'button-secondary' : 'button-outline'}"
                    type="button"
                    disabled={Boolean(ip.assigned_container_id && ip.managed)}
                    title={ip.assigned_container_id ? 'Unassign from cloud server before disabling management' : 'Toggle managed state'}
                    onclick={() => toggleIpManaged(ip)}
                  >{ip.managed ? 'On' : 'Off'}</button>
                </td>
                <td style="font-size: var(--text-xs)">{ip.assigned_container_name || (ip.assigned_container_id ? 'Assigned' : 'Available')}</td>
                <td><button class="button button-destructive button-sm" type="button" disabled={Boolean(ip.assigned_container_id)} onclick={() => removeIpPool(ip)}>Remove</button></td>
              </tr>
            {:else}
              <tr><td colspan="7" class="as-muted">No extra public IPs configured.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>
  {/if}
</div>

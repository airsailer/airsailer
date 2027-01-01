<script>
  import { store, api, notify, openConfirm, loadTab, copyText } from '../store.svelte';

  let dnsClusterCfg = $state(null);
  async function loadClusterConfig() {
    try {
      dnsClusterCfg = await api('GET', '/api/v1/admin/dns-service/cluster-config');
      notify(`Loaded NSD cluster replication config for ${dnsClusterCfg.dns_node_count} DNS node(s)`);
    } catch (err) {
      notify(err.message, true);
    }
  }

  let enabled = $state(false);
  let baseDomain = $state('ns.airsailer.io');
  let nsLabel = $state('');
  let nsIp = $state('');

  $effect(() => {
    if (store.data.adminDns) {
      enabled = Boolean(store.data.adminDns.dns_enabled);
      baseDomain = store.data.adminDns.dns_base_domain || 'ns.airsailer.io';
    }
  });

  async function saveService(e) {
    e.preventDefault();
    try {
      await api('PUT', '/api/v1/admin/dns-service', {
        dns_enabled: Boolean(enabled),
        dns_base_domain: baseDomain.trim()
      });
      store.features.dns_enabled = Boolean(enabled);
      store.features.dns_base_domain = baseDomain.trim();
      notify('Managed DNS service settings saved');
      await loadTab('admin_dns');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function addNameserver(e) {
    e.preventDefault();
    try {
      await api('POST', '/api/v1/admin/dns-service/nameservers', {
        label: nsLabel.trim(),
        public_ip: nsIp.trim()
      });
      nsLabel = ''; nsIp = '';
      notify('Authoritative nameserver added');
      await loadTab('admin_dns');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function removeNameserver(ns) {
    openConfirm(
      `Remove nameserver '${ns.fqdn}'?`,
      'New zones will no longer be assigned this nameserver.',
      'Remove Nameserver',
      async () => {
        try {
          await api('DELETE', `/api/v1/admin/dns-service/nameservers/${encodeURIComponent(ns.id)}`);
          notify(`Removed '${ns.fqdn}'`);
          await loadTab('admin_dns');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">DNS Service (Admin)</h1>
    <p class="as-page-desc">Enable or disable authoritative NSD DNS hosting and manage the platform nameserver pool.</p>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">Platform Managed DNS Service (NSD)</div>
      <div class="card-description">Optional authoritative DNS service. When disabled, DNS navigation is hidden from tenants.</div>
    </div>
    <div class="card-content">
      <form onsubmit={saveService}>
        <div class="field-group">
          <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
            <input type="checkbox" class="checkbox" bind:checked={enabled} />
            <span>Enable Managed DNS Service for Tenants</span>
          </label>
          <div class="field">
            <label class="label" for="dns_base">Base Nameserver Subdomain</label>
            <input class="input as-mono" id="dns_base" bind:value={baseDomain} placeholder="ns.airsailer.io" required />
          </div>
          <div><button class="button button-sm" type="submit">Save DNS Service Settings</button></div>
        </div>
      </form>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Authoritative Nameserver Pool</div>
      <div class="card-description">Assign named hosts (e.g. mountain, flowers, river) under {baseDomain}. At least 3 nameservers enable multi-tenant distinct-pair verification.</div>
    </div>
    <div class="card-content">
      <form onsubmit={addNameserver} style="margin-bottom: 1rem">
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-3"><div class="field"><label class="label" for="ns_lbl">Label</label><input class="input as-mono" id="ns_lbl" bind:value={nsLabel} placeholder="mountain" required /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="ns_ip">Public IPv4</label><input class="input as-mono" id="ns_ip" bind:value={nsIp} placeholder="147.135.39.208" required /></div></div>
          <div class="col col-1-3" style="display: flex; align-items: end"><button class="button button-sm" type="submit">+ Add Nameserver</button></div>
        </div>
      </form>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>FQDN</th><th>Public IP</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {#each (store.data.adminDns?.nameservers || []) as ns (ns.id)}
              <tr>
                <td class="as-mono" style="font-weight: 500">{ns.fqdn}</td>
                <td class="as-mono">{ns.public_ip || '—'}</td>
                <td><span class="badge badge-secondary">{ns.enabled ? 'Active' : 'Disabled'}</span></td>
                <td><button class="button button-destructive button-sm" type="button" onclick={() => removeNameserver(ns)}>Remove</button></td>
              </tr>
            {:else}
              <tr><td colspan="4" class="as-muted">No nameservers configured yet.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">DNS Cluster Expansion (AXFR / IXFR)</div>
      <div class="card-description">Expand from 1 DNS node to multiple authoritative NSD nodes using TSIG HMAC-SHA256 authenticated replication.</div>
      <div class="card-action">
        <button class="button button-outline button-sm" type="button" onclick={loadClusterConfig}>Generate Cluster Config</button>
      </div>
    </div>
    {#if dnsClusterCfg}
      <div class="card-content">
        <div class="stack" style="--stack-gap: 0.75rem">
          <div class="as-muted" style="font-size: var(--text-xs)">
            Primary: <strong class="as-mono">{dnsClusterCfg.primary_fqdn} ({dnsClusterCfg.primary_ip})</strong> · Secondaries: <strong>{(dnsClusterCfg.secondaries || []).length}</strong>
          </div>
          <div class="section" style="--gap: 0.75rem">
            <div class="col col-1-2">
              <div class="cluster" style="justify-content: space-between; margin-bottom: 0.3rem">
                <span style="font-weight: 600; font-size: var(--text-xs)">Primary NSD Config</span>
                <button class="button button-outline button-sm" type="button" onclick={() => copyText(dnsClusterCfg.primary_conf, 'Primary NSD config')}>Copy</button>
              </div>
              <pre class="as-mono" style="font-size: 11px; padding: 0.6rem; border: 1px solid var(--border); border-radius: var(--radius-md); overflow-x: auto; max-height: 14rem">{dnsClusterCfg.primary_conf}</pre>
            </div>
            <div class="col col-1-2">
              <div class="cluster" style="justify-content: space-between; margin-bottom: 0.3rem">
                <span style="font-weight: 600; font-size: var(--text-xs)">Secondary DNS-Node NSD Config</span>
                <button class="button button-outline button-sm" type="button" onclick={() => copyText(dnsClusterCfg.secondary_conf, 'Secondary NSD config')}>Copy</button>
              </div>
              <pre class="as-mono" style="font-size: 11px; padding: 0.6rem; border: 1px solid var(--border); border-radius: var(--radius-md); overflow-x: auto; max-height: 14rem">{dnsClusterCfg.secondary_conf}</pre>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

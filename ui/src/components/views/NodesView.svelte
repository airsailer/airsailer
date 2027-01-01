<script>
  import { store, api, notify, openConfirm, loadTab, fmtRam, fmtStorage, pctOf, pctBadgeClass, copyText } from '../store.svelte';
  import { on_menu_toggle, menu_keydown } from '../ui/Place.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showJoinModal = $state(false);
  let showClusterModal = $state(false);
  let editingClusterId = $state('');
  let joinName = $state('');
  let joinIp = $state('');
  let joinMode = $state('wireguard');
  let joinTtl = $state(300);
  let joinResult = $state(null);

  let clsCode = $state('');
  let clsName = $state('');
  let clsCountry = $state('');
  let clsCity = $state('');
  let clsWgCidr = $state('100.64.0.0/16');
  let clsCtCidr = $state('10.100.0.0/16');
  let clsEnabled = $state(true);
  let clsVisibility = $state('public');

  let editNodeTarget = $state(null);
  let editNodeCluster = $state('');
  let editNodeTiers = $state('ssd');
  let editNodePlans = $state('all');
  let editNodeCordoned = $state(false);

  let pendingTickets = $derived(store.data.tickets.filter(t => t.status === 'pending'));
  let historyTickets = $derived(store.data.tickets.filter(t => t.status !== 'pending'));

  let filteredTel = $derived(
    store.data.activeClusterId
      ? store.data.telemetry.filter(t => {
          const nd = store.data.nodes.find(x => x.id === t.node_id);
          return (nd?.cluster_id || 'cls_hil1') === store.data.activeClusterId;
        })
      : store.data.telemetry
  );

  let totCores = $derived(filteredTel.reduce((a, n) => a + (n.total_cores || 0), 0));
  let usedCores = $derived(filteredTel.reduce((a, n) => a + (n.used_cores || 0), 0));
  let totRam = $derived(filteredTel.reduce((a, n) => a + (n.total_ram_mb || 0), 0));
  let usedRam = $derived(filteredTel.reduce((a, n) => a + (n.used_ram_mb || 0), 0));
  let totStor = $derived(filteredTel.reduce((a, n) => a + (n.total_storage_gb || 0), 0));
  let usedStor = $derived(filteredTel.reduce((a, n) => a + (n.used_storage_gb || 0), 0));
  let totHdd = $derived(filteredTel.reduce((a, n) => a + (n.hdd_total_gb || 0), 0));
  let usedHdd = $derived(filteredTel.reduce((a, n) => a + (n.hdd_used_gb || 0), 0));
  let onlineCnt = $derived(filteredTel.filter(n => n.status === 'online').length);

  let cpuPct = $derived(pctOf(usedCores, totCores));
  let ramPct = $derived(pctOf(usedRam, totRam));
  let storPct = $derived(pctOf(usedStor, totStor));
  let hddPct = $derived(pctOf(usedHdd, totHdd));
  let onlinePct = $derived(pctOf(onlineCnt, filteredTel.length));

  let attentionNodes = $derived(
    filteredTel.filter(n =>
      n.status !== 'online' ||
      !n.lxcfs_healthy ||
      n.thinpool_alert === 'warning' ||
      n.thinpool_alert === 'critical' ||
      pctOf(n.used_ram_mb, n.total_ram_mb) >= 85
    )
  );

  async function submitJoinTicket(e) {
    e.preventDefault();
    try {
      joinResult = await api('POST', '/api/v1/nodes/join-tickets', {
        node_name: joinName.trim(),
        expected_ip: joinIp.trim(),
        network_mode: joinMode,
        ttl_seconds: Number(joinTtl) || 300
      });
      notify(`Join ticket issued for '${joinName}'`);
      await loadTab('nodes');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function openNewCluster() {
    editingClusterId = '';
    clsCode = ''; clsName = ''; clsCountry = ''; clsCity = '';
    clsWgCidr = '100.64.0.0/16'; clsCtCidr = '10.100.0.0/16'; clsEnabled = true; clsVisibility = 'public';
    showClusterModal = true;
  }

  function openEditCluster(c) {
    editingClusterId = c.id;
    clsCode = c.code || '';
    clsName = c.display_name || '';
    clsCountry = c.country || '';
    clsCity = c.city || '';
    clsWgCidr = c.wg_cidr || '100.64.0.0/16';
    clsCtCidr = c.container_cidr || '10.100.0.0/16';
    clsEnabled = c.enabled !== false;
    clsVisibility = c.visibility || 'public';
    showClusterModal = true;
  }

  async function submitCluster(e) {
    e.preventDefault();
    const payload = {
      code: clsCode.trim(),
      display_name: clsName.trim(),
      country: clsCountry.trim(),
      city: clsCity.trim(),
      wg_cidr: clsWgCidr.trim() || '100.64.0.0/16',
      container_cidr: clsCtCidr.trim() || '10.100.0.0/16',
      enabled: Boolean(clsEnabled),
      visibility: clsVisibility
    };
    try {
      if (editingClusterId) {
        await api('PATCH', `/api/v1/clusters/${encodeURIComponent(editingClusterId)}`, payload);
        notify(`Region '${payload.display_name}' updated`);
      } else {
        await api('POST', '/api/v1/clusters', payload);
        notify('Region created');
      }
      showClusterModal = false;
      editingClusterId = '';
      await loadTab('nodes', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteCluster(c) {
    openConfirm(
      `Delete region '${c.code} — ${c.display_name}'?`,
      'Regions with assigned compute nodes cannot be deleted until nodes are moved.',
      'Delete Region',
      async () => {
        try {
          await api('DELETE', `/api/v1/clusters/${encodeURIComponent(c.id)}`);
          if (store.data.activeClusterId === c.id) store.data.activeClusterId = '';
          notify(`Region '${c.code}' deleted`);
          await loadTab('nodes', true);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  function openEditNode(n, nd) {
    editNodeTarget = n;
    editNodeCluster = nd?.cluster_id || store.data.clusters[0]?.id || 'cls_hil1';
    editNodeTiers = nd?.storage_tiers || 'ssd';
    editNodePlans = nd?.allowed_plan_modes || 'all';
    editNodeCordoned = Boolean(nd?.cordoned);
  }

  async function submitEditNode(e) {
    e.preventDefault();
    if (!editNodeTarget) return;
    try {
      await api('POST', `/api/v1/nodes/${encodeURIComponent(editNodeTarget.node_id)}/cordon`, {
        cluster_id: editNodeCluster,
        storage_tiers: editNodeTiers,
        allowed_plan_modes: editNodePlans,
        cordoned: Boolean(editNodeCordoned)
      });
      editNodeTarget = null;
      notify('Node placement attributes updated');
      await loadTab('nodes', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function fmtRemaining(expMs) {
    const sec = Math.max(0, Math.round((Number(expMs || 0) - Date.now()) / 1000));
    if (sec <= 0) return 'expired';
    return sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${sec}s`;
  }

  async function toggleCordon(n, currentlyCordoned) {
    const next = !currentlyCordoned;
    try {
      await api('POST', `/api/v1/nodes/${encodeURIComponent(n.node_id)}/cordon`, { cordoned: next });
      notify(next ? `Node '${n.name}' cordoned` : `Node '${n.name}' uncordoned`);
      await loadTab('nodes');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function revokeNodeCert(n) {
    openConfirm(
      `Revoke certificate for '${n.name}'?`,
      'This immediately cuts off mTLS control-plane communication with this host until it is re-joined.',
      'Revoke Certificate',
      async () => {
        try {
          await api('POST', `/api/v1/nodes/${encodeURIComponent(n.node_id)}/revoke-cert`);
          notify(`Certificate revoked for '${n.name}'`);
          await loadTab('nodes');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  function revokeTicket(t) {
    openConfirm(
      `Revoke join ticket for '${t.node_name}'?`,
      'The single-use token and its temporary firewall whitelist will be immediately removed.',
      'Revoke Ticket',
      async () => {
        try {
          await api('DELETE', `/api/v1/nodes/join-tickets/${encodeURIComponent(t.id)}`);
          notify('Join ticket revoked');
          await loadTab('nodes');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Nodes &amp; Telemetry</h1>
    <p class="as-page-desc">Monitor cluster hardware capacity, manage regions, and enroll or revoke bare-metal compute hosts.</p>
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
    <select class="select" id="cls_filter" style="width: auto; min-width: 12rem" bind:value={store.data.activeClusterId} aria-label="Filter by region">
      <option value="">All Regions ({store.data.clusters.length})</option>
      {#each store.data.clusters as c (c.id)}
        <option value={c.id}>{c.code} — {c.display_name}</option>
      {/each}
    </select>
    <button class="button button-outline button-sm" type="button" onclick={openNewCluster}>+ New Region</button>
    <button class="button button-sm" type="button" onclick={() => { joinResult = null; showJoinModal = true; }}>+ Join Node</button>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">

  {#if attentionNodes.length > 0}
    <div class="alert alert-destructive" role="alert">
      <div class="alert-title">Needs Attention ({attentionNodes.length} {attentionNodes.length === 1 ? 'node' : 'nodes'})</div>
      <div class="alert-description">
        {attentionNodes.map(n => `${n.name} (${n.status !== 'online' ? n.status : !n.lxcfs_healthy ? 'LXCFS unhealthy' : n.thinpool_alert !== 'ok' ? 'thinpool ' + n.thinpool_alert : 'high RAM'})`).join(', ')}
      </div>
    </div>
  {/if}

  <div class="section" style="--gap: 1rem">
    <div class="col col-1-4">
      <div class="card">
        <div class="card-header">
          <div class="card-description">Cluster CPU</div>
          <div class="card-title as-mono">{usedCores} / {totCores} cores</div>
          <div class="card-action"><span class="badge {pctBadgeClass(cpuPct)}">{cpuPct}%</span></div>
        </div>
        <div class="card-content">
          <progress class="progress" value={cpuPct} max="100"></progress>
        </div>
      </div>
    </div>
    <div class="col col-1-4">
      <div class="card">
        <div class="card-header">
          <div class="card-description">Cluster Memory</div>
          <div class="card-title as-mono">{fmtRam(usedRam)} / {fmtRam(totRam)}</div>
          <div class="card-action"><span class="badge {pctBadgeClass(ramPct)}">{ramPct}%</span></div>
        </div>
        <div class="card-content">
          <progress class="progress" value={ramPct} max="100"></progress>
        </div>
      </div>
    </div>
    <div class="col col-1-4">
      <div class="card">
        <div class="card-header">
          <div class="card-description">SSD / NVMe Storage</div>
          <div class="card-title as-mono">{fmtStorage(usedStor)} / {fmtStorage(totStor)}</div>
          <div class="card-action"><span class="badge {pctBadgeClass(storPct)}">{storPct}%</span></div>
        </div>
        <div class="card-content">
          <progress class="progress" value={storPct} max="100"></progress>
        </div>
      </div>
    </div>
    {#if totHdd > 0}
      <div class="col col-1-4">
        <div class="card">
          <div class="card-header">
            <div class="card-description">HDD Storage</div>
            <div class="card-title as-mono">{fmtStorage(usedHdd)} / {fmtStorage(totHdd)}</div>
            <div class="card-action"><span class="badge {pctBadgeClass(hddPct)}">{hddPct}%</span></div>
          </div>
          <div class="card-content">
            <progress class="progress" value={hddPct} max="100"></progress>
          </div>
        </div>
      </div>
    {/if}
    <div class="col col-1-4">
      <div class="card">
        <div class="card-header">
          <div class="card-description">Nodes Online</div>
          <div class="card-title as-mono">{onlineCnt} / {filteredTel.length}</div>
          <div class="card-action"><span class="badge badge-secondary">{onlinePct}%</span></div>
        </div>
        <div class="card-content">
          <progress class="progress" value={onlinePct} max="100"></progress>
        </div>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Cluster Nodes</div>
      <div class="card-description">Real-time hardware telemetry, thin-pool health, and maintenance controls</div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Node</th>
              <th>Subnet</th>
              <th>CPU</th>
              <th>Memory</th>
              <th>Storage</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {#each filteredTel as n (n.node_id)}
              {@const nd = store.data.nodes.find(x => x.id === n.node_id)}
              <tr>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
                    <span class="as-dot {n.status === 'online' ? 'as-dot-ok' : 'as-dot-bad'}" title={n.status}></span>
                    <span style="font-weight: 500">{n.name}</span>
                    {#if nd?.cordoned}<span class="badge badge-outline">Cordoned</span>{/if}
                  </div>
                </td>
                <td class="as-mono">{nd?.container_subnet || '—'}</td>
                <td class="as-mono">{n.used_cores || 0} / {n.total_cores || 0}</td>
                <td class="as-mono">{fmtRam(n.used_ram_mb)} / {fmtRam(n.total_ram_mb)}</td>
                <td class="as-mono">{fmtStorage(n.used_storage_gb)} / {fmtStorage(n.total_storage_gb)}</td>
                <td>
                  <button
                    class="button button-ghost button-icon button-sm"
                    type="button"
                    popovertarget={`node-pop-${n.node_id}`}
                    aria-label={`Details for ${n.name}`}
                  >⋯</button>
                  <div
                    id={`node-pop-${n.node_id}`}
                    popover
                    class="menu"
                    role="menu"
                    tabindex="-1"
                    data-side="bottom"
                    data-align="end"
                    style="min-width: 15rem; padding: 0.5rem"
                    ontoggle={on_menu_toggle}
                    onkeydown={menu_keydown}
                  >
                    <div class="stack" style="--stack-gap: 0.375rem; padding: 0.25rem 0.375rem; font-size: var(--text-xs)">
                      <div><strong>Status:</strong> {n.status}</div>
                      <div><strong>LXCFS:</strong> {n.lxcfs_healthy ? 'Healthy' : 'Unhealthy'}</div>
                      <div><strong>Thin-Pool Alert:</strong> {n.thinpool_alert || 'ok'} ({Number(n.thinpool_data_percent || 0).toFixed(1)}%)</div>
                      {#if nd?.public_ip}<div><strong>Public IPv4:</strong> <span class="as-mono">{nd.public_ip}</span></div>{/if}
                      {#if nd?.public_ipv6}<div><strong>Public IPv6:</strong> <span class="as-mono">{nd.public_ipv6}</span></div>{/if}
                      {#if nd?.private_ip}<div><strong>Private IP:</strong> <span class="as-mono">{nd.private_ip}</span></div>{/if}
                      <div><strong>Allowed Plans:</strong> <span class="badge badge-outline">{nd?.allowed_plan_modes || 'all'}</span></div>
                    </div>
                    <hr class="menu-sep" />
                    <button class="menu-item" type="button" role="menuitem" onclick={(e) => { e.currentTarget.closest('[popover]')?.hidePopover?.(); openEditNode(n, nd); }}>
                      Edit Region &amp; Storage Tiers
                    </button>
                    <button class="menu-item" type="button" role="menuitem" onclick={(e) => { e.currentTarget.closest('[popover]')?.hidePopover?.(); toggleCordon(n, Boolean(nd?.cordoned)); }}>
                      {nd?.cordoned ? 'Uncordon Node' : 'Cordon (Drain) Node'}
                    </button>
                    <button class="menu-item" type="button" role="menuitem" data-variant="destructive" onclick={(e) => { e.currentTarget.closest('[popover]')?.hidePopover?.(); revokeNodeCert(n); }}>
                      Revoke Node Certificate
                    </button>
                  </div>
                </td>
              </tr>
            {:else}
              <tr><td colspan="6" class="as-muted">No compute nodes registered yet. Click "+ Join Node" to add one.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Regions</div>
      <div class="card-description">Named clusters exposed to customers when provisioning Cloud Servers.</div>
      <div class="card-action">
        <button class="button button-outline button-sm" type="button" onclick={openNewCluster}>+ New Region</button>
      </div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Code</th><th>Display Name</th><th>Location</th><th>Networks</th><th>Nodes</th><th>Visibility</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {#each store.data.clusters as c (c.id)}
              {@const cnt = store.data.nodes.filter(nd => (nd.cluster_id || 'cls_hil1') === c.id).length}
              <tr>
                <td class="as-mono" style="font-weight: 600">{c.code}</td>
                <td>{c.display_name}</td>
                <td class="as-muted">{[c.city, c.country].filter(Boolean).join(', ') || '—'}</td>
                <td class="as-mono" style="font-size: var(--text-xs)">{c.container_cidr}</td>
                <td class="as-mono">{cnt}</td>
                <td><span class="badge {c.visibility === 'staff_only' ? 'badge-outline' : 'badge-secondary'}">{c.visibility === 'staff_only' ? 'Staff Only' : 'Public'}</span></td>
                <td><span class="badge {c.enabled ? 'badge-secondary' : 'badge-outline'}">{c.enabled ? 'Enabled' : 'Disabled'}</span></td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem">
                    <button class="button button-outline button-sm" type="button" onclick={() => openEditCluster(c)}>Edit</button>
                    <button class="button button-destructive button-sm" type="button" disabled={cnt > 0} title={cnt > 0 ? 'Move nodes out before deleting' : 'Delete region'} onclick={() => deleteCluster(c)}>Delete</button>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  {#if store.data.ca?.ca_fingerprint}
    <div class="card">
      <div class="card-header">
        <div class="card-title">Cluster Root CA</div>
        <div class="card-description">Pinned SHA-256 certificate authority used for zero-TOFU mTLS across all nodes and Tether devices.</div>
        <div class="card-action">
          <button class="button button-outline button-sm" type="button" onclick={() => copyText(store.data.ca.ca_fingerprint, 'CA fingerprint copied')}>Copy SHA-256</button>
        </div>
      </div>
      <div class="card-content">
        <code class="as-code-block">{store.data.ca.ca_fingerprint}</code>
      </div>
    </div>
  {/if}

  {#if pendingTickets.length > 0}
    <div class="card">
      <div class="card-header">
        <div class="card-title">Pending Join Tickets ({pendingTickets.length})</div>
        <div class="card-description">Active single-use IP-whitelisted enrollment tickets on port 9444. Revoking a pending ticket never affects already-joined nodes.</div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Node</th><th>Expected IP</th><th>Mode</th><th>Subnet</th><th>Expires</th><th>Action</th></tr></thead>
            <tbody>
              {#each pendingTickets as t (t.id)}
                <tr>
                  <td style="font-weight: 500">{t.node_name}</td>
                  <td class="as-mono">{t.expected_ip}</td>
                  <td><span class="badge badge-outline">{t.network_mode}</span></td>
                  <td class="as-mono">{t.allocated_subnet || '—'}</td>
                  <td class="as-mono">{fmtRemaining(t.expires_at)}</td>
                  <td><button class="button button-destructive button-sm" type="button" onclick={() => revokeTicket(t)}>Revoke</button></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  {/if}

  {#if historyTickets.length > 0}
    <details class="card" style="padding: 1rem">
      <summary style="cursor: pointer; font-weight: 500; font-size: var(--text-sm)">
        Recent Join Ticket History ({historyTickets.length} consumed / expired / revoked)
      </summary>
      <div class="table-wrap" style="margin-top: 0.75rem">
        <table class="table">
          <thead><tr><th>Node</th><th>Expected IP</th><th>Mode</th><th>Subnet</th><th>Status</th></tr></thead>
          <tbody>
            {#each historyTickets as t (t.id)}
              <tr style="opacity: 0.75">
                <td>{t.node_name}</td>
                <td class="as-mono">{t.expected_ip}</td>
                <td><span class="badge badge-outline">{t.network_mode}</span></td>
                <td class="as-mono">{t.allocated_subnet || '—'}</td>
                <td><span class="badge {t.status === 'consumed' ? 'badge-secondary' : 'badge-outline'}">{t.status}</span></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </details>
  {/if}
</div>

<Dialog
  open={showJoinModal}
  title="Join Compute Node"
  description="Issues an ephemeral single-use IP-whitelisted join ticket on port 9444."
  onclose={() => { showJoinModal = false; }}
>
  {#if joinResult}
    <div class="stack" style="--stack-gap: 0.75rem">
      <div class="alert"><div class="alert-title">Run on the new server:</div></div>
      <pre class="as-pre">{joinResult.join_command}</pre>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => copyText(joinResult.join_command, 'Join command copied')}>Copy Command</button>
        <button class="button" type="button" onclick={() => { showJoinModal = false; }}>Done</button>
      </div>
    </div>
  {:else}
    <form onsubmit={submitJoinTicket}>
      <div class="field-group">
        <div class="field"><label class="label" for="jn_name">Node Name</label><input class="input" id="jn_name" bind:value={joinName} placeholder="wing5" required /></div>
        <div class="field"><label class="label" for="jn_ip">Expected Source IP</label><input class="input as-mono" id="jn_ip" bind:value={joinIp} placeholder="203.0.113.50" required /></div>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="jn_mode">Network Mode</label>
              <select class="select" id="jn_mode" bind:value={joinMode}>
                <option value="wireguard">WireGuard Mesh</option>
                <option value="lan">Dedicated Private LAN</option>
              </select>
            </div>
          </div>
          <div class="col col-1-2">
            <div class="field"><label class="label" for="jn_ttl">TTL (seconds, 60–900)</label><input class="input" id="jn_ttl" type="number" min="60" max="900" bind:value={joinTtl} /></div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { showJoinModal = false; }}>Cancel</button>
          <button class="button" type="submit">Issue Join Ticket</button>
        </div>
      </div>
    </form>
  {/if}
</Dialog>

<Dialog
  open={showClusterModal}
  title={editingClusterId ? 'Edit Region' : 'New Region / Cluster'}
  description="Configure a named region such as hil1, iad1, or fra1."
  onclose={() => { showClusterModal = false; }}
>
  <form onsubmit={submitCluster}>
    <div class="field-group">
      <div class="field"><label class="label" for="cl_code">Region Code</label><input class="input as-mono" id="cl_code" bind:value={clsCode} placeholder="iad1" required /></div>
      <div class="field"><label class="label" for="cl_name">Display Name</label><input class="input" id="cl_name" bind:value={clsName} placeholder="US East — Ashburn 1" required /></div>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="cl_co">Country</label><input class="input" id="cl_co" bind:value={clsCountry} placeholder="US" /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="cl_ci">City</label><input class="input" id="cl_ci" bind:value={clsCity} placeholder="Ashburn" /></div></div>
      </div>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="cl_wg">WireGuard CIDR</label><input class="input as-mono" id="cl_wg" bind:value={clsWgCidr} required /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="cl_ct">Container CIDR</label><input class="input as-mono" id="cl_ct" bind:value={clsCtCidr} required /></div></div>
      </div>
      {#if editingClusterId}
        <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
          <input type="checkbox" class="checkbox" bind:checked={clsEnabled} />
          <span>Region Enabled</span>
        </label>
      {/if}
      <div class="field">
        <label class="label" for="cl_vis">Region Visibility</label>
        <select class="select" id="cl_vis" bind:value={clsVisibility}>
          <option value="public">Public (available to all customers)</option>
          <option value="staff_only">Managed / Staff Only (hidden from regular users)</option>
        </select>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showClusterModal = false; }}>Cancel</button>
        <button class="button" type="submit">{editingClusterId ? 'Save Region' : 'Create Region'}</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(editNodeTarget)}
  title={editNodeTarget ? `Edit Node — ${editNodeTarget.name}` : 'Edit Node'}
  description="Assign this host to a region, configure supported storage tiers, or toggle cordon."
  maxWidth="28rem"
  onclose={() => { editNodeTarget = null; }}
>
  <form onsubmit={submitEditNode}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="en_cls">Region</label>
        <select class="select" id="en_cls" bind:value={editNodeCluster}>
          {#each store.data.clusters as c (c.id)}
            <option value={c.id}>{c.code} — {c.display_name}</option>
          {/each}
        </select>
      </div>
      <div class="field">
        <label class="label" for="en_tr">Storage Tiers</label>
        <select class="select" id="en_tr" bind:value={editNodeTiers}>
          <option value="ssd">Fast SSD / NVMe Only</option>
          <option value="hdd">Budget HDD Only</option>
          <option value="ssd,hdd">Both SSD &amp; HDD</option>
        </select>
      </div>
      <div class="field">
        <label class="label" for="en_pm">Allowed Plan Modes</label>
        <select class="select" id="en_pm" bind:value={editNodePlans}>
          <option value="all">All Plans (Hybrid)</option>
          <option value="preconfigured">Pre-Configured Plans Only</option>
          <option value="flexible">Flexible (Exclusive) Plans Only</option>
        </select>
      </div>
      <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
        <input type="checkbox" class="checkbox" bind:checked={editNodeCordoned} />
        <span>Cordoned (pause new placements on this node)</span>
      </label>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { editNodeTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Save Changes</button>
      </div>
    </div>
  </form>
</Dialog>

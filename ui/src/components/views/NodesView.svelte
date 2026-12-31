<script>
  import { store, api, notify, openConfirm, loadTab, fmtRam, fmtStorage, pctOf, pctBadgeClass } from '../store.svelte';
  import { on_menu_toggle, menu_keydown } from '../ui/Place.svelte';

  let showJoinModal = $state(false);
  let showClusterModal = $state(false);
  let joinName = $state('');
  let joinIp = $state('');
  let joinMode = $state('wireguard');
  let joinTtl = $state(300);
  let joinResult = $state(null);

  let clsCode = $state('');
  let clsName = $state('');
  let clsCountry = $state('');
  let clsCity = $state('');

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
  let onlineCnt = $derived(filteredTel.filter(n => n.status === 'online').length);

  let cpuPct = $derived(pctOf(usedCores, totCores));
  let ramPct = $derived(pctOf(usedRam, totRam));
  let storPct = $derived(pctOf(usedStor, totStor));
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

  async function submitCluster(e) {
    e.preventDefault();
    try {
      await api('POST', '/api/v1/clusters', {
        code: clsCode.trim(),
        display_name: clsName.trim(),
        country: clsCountry.trim(),
        city: clsCity.trim()
      });
      showClusterModal = false;
      clsCode = ''; clsName = ''; clsCountry = ''; clsCity = '';
      notify('Region created');
      await loadTab('nodes');
    } catch (err) {
      notify(err.message, true);
    }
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

<div class="stack" style="--stack-gap: 1rem">
  <div class="cluster" style="justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem">
    <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
      <label class="label" for="cls_filter" style="margin: 0">Region:</label>
      <select class="select" id="cls_filter" style="width: auto; min-width: 12rem" bind:value={store.data.activeClusterId}>
        <option value="">All Regions ({store.data.clusters.length})</option>
        {#each store.data.clusters as c (c.id)}
          <option value={c.id}>{c.code} — {c.display_name}</option>
        {/each}
      </select>
    </div>
    <div class="cluster" style="--cluster-gap: 0.5rem">
      <button class="button button-outline button-sm" type="button" onclick={() => { showClusterModal = true; }}>+ New Region</button>
      <button class="button button-sm" type="button" onclick={() => { joinResult = null; showJoinModal = true; }}>+ Join Node</button>
    </div>
  </div>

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
          <div class="card-description">Thin-Pool Storage</div>
          <div class="card-title as-mono">{fmtStorage(usedStor)} / {fmtStorage(totStor)}</div>
          <div class="card-action"><span class="badge {pctBadgeClass(storPct)}">{storPct}%</span></div>
        </div>
        <div class="card-content">
          <progress class="progress" value={storPct} max="100"></progress>
        </div>
      </div>
    </div>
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
                      {#if nd?.public_ip}<div><strong>Public IP:</strong> <span class="as-mono">{nd.public_ip}</span></div>{/if}
                      {#if nd?.private_ip}<div><strong>Private IP:</strong> <span class="as-mono">{nd.private_ip}</span></div>{/if}
                    </div>
                    <hr class="menu-sep" />
                    <button class="menu-item" type="button" role="menuitem" onclick={() => toggleCordon(n, Boolean(nd?.cordoned))}>
                      {nd?.cordoned ? 'Uncordon Node' : 'Cordon (Drain) Node'}
                    </button>
                    <button class="menu-item" type="button" role="menuitem" data-variant="destructive" onclick={() => revokeNodeCert(n)}>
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

  {#if store.data.tickets.length > 0}
    <div class="card">
      <div class="card-header">
        <div class="card-title">Pending Join Tickets</div>
        <div class="card-description">Temporary IP-whitelisted enrollment tickets</div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Node</th><th>Expected IP</th><th>Mode</th><th>Subnet</th><th>Action</th></tr></thead>
            <tbody>
              {#each store.data.tickets as t (t.id)}
                <tr>
                  <td>{t.node_name}</td>
                  <td class="as-mono">{t.expected_ip}</td>
                  <td><span class="badge badge-outline">{t.network_mode}</span></td>
                  <td class="as-mono">{t.allocated_subnet || '—'}</td>
                  <td><button class="button button-destructive button-sm" type="button" onclick={() => revokeTicket(t)}>Revoke</button></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  {/if}
</div>

{#if showJoinModal}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Join Compute Node">
    <div class="card as-modal-card">
      <div class="card-header">
        <div class="card-title">Join Compute Node</div>
        <div class="card-description">Issues an ephemeral single-use IP-whitelisted join ticket on port 9444.</div>
      </div>
      <div class="card-content">
        {#if joinResult}
          <div class="stack" style="--stack-gap: 0.75rem">
            <div class="alert"><div class="alert-title">Run on the new server:</div></div>
            <pre class="as-pre">{joinResult.join_command}</pre>
            <div class="cluster" style="justify-content: flex-end">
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
              <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
                <button class="button button-outline" type="button" onclick={() => { showJoinModal = false; }}>Cancel</button>
                <button class="button" type="submit">Issue Join Ticket</button>
              </div>
            </div>
          </form>
        {/if}
      </div>
    </div>
  </div>
{/if}

{#if showClusterModal}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Region">
    <div class="card as-modal-card">
      <div class="card-header">
        <div class="card-title">New Region / Cluster</div>
        <div class="card-description">Create a named region such as hil2, iad1, or fra1.</div>
      </div>
      <div class="card-content">
        <form onsubmit={submitCluster}>
          <div class="field-group">
            <div class="field"><label class="label" for="cl_code">Region Code</label><input class="input as-mono" id="cl_code" bind:value={clsCode} placeholder="iad1" required /></div>
            <div class="field"><label class="label" for="cl_name">Display Name</label><input class="input" id="cl_name" bind:value={clsName} placeholder="US East — Ashburn 1" required /></div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-2"><div class="field"><label class="label" for="cl_co">Country</label><input class="input" id="cl_co" bind:value={clsCountry} placeholder="US" /></div></div>
              <div class="col col-1-2"><div class="field"><label class="label" for="cl_ci">City</label><input class="input" id="cl_ci" bind:value={clsCity} placeholder="Ashburn" /></div></div>
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showClusterModal = false; }}>Cancel</button>
              <button class="button" type="submit">Create Region</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<script>
  import { store, api, notify, openConfirm, loadTab, isAdmin, fmtRam, fmtUsd, ensureServerCatalogs, copyText } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import OsIcon from '../OsIcon.svelte';

  let showCreate = $state(false);
  let createMode = $state(''); // '' | 'plan' | 'flexible' (initially unselected)
  let cName = $state('');
  let cCluster = $state('cls_hil1');
  let cTier = $state('ssd');
  let cPlanId = $state('');
  let cDistro = $state('debian');
  let cRelease = $state('trixie');
  let cVcpus = $state(1);
  let cRam = $state(2048);
  let cDisk = $state(20);
  let cCustomNode = $state('');
  let cCustomIp = $state('');
  let showAdvanced = $state(false);

  // Resize, Clone, Monitor, Stats modals
  let resizeTarget = $state(null);
  let rRam = $state(2048);
  let rDisk = $state(20);

  let cloneTarget = $state(null);
  let cloneName = $state('');

  let monitorTarget = $state(null);
  let mEnabled = $state(true);
  let mPort = $state(80);
  let mPath = $state('/');
  let mMaxReboots = $state(3);
  let mWindow = $state(60);

  let statsTarget = $state(null);
  let statsData = $state(null);

  let enabledTemplates = $derived(store.data.templates.filter(t => t.enabled !== false));
  let availableTiers = $derived(() => {
    const activeNodes = store.data.nodes.filter(n => n.status !== 'revoked');
    const inRegion = activeNodes.filter(n => !cCluster || (n.cluster_id || 'cls_hil1') === cCluster);
    const pool = inRegion.length ? inRegion : activeNodes;
    const set = new Set();
    for (const n of pool) {
      for (const part of String(n.storage_tiers || 'ssd').split(',')) {
        const s = part.trim().toLowerCase();
        if (s === 'ssd' || s === 'hdd') set.add(s);
      }
    }
    if (!set.size) set.add('ssd');
    return [...set];
  });
  let plansForTier = $derived(store.data.plans.filter(p => p.storage_tier === cTier));

  $effect(() => {
    const tiers = availableTiers();
    if (tiers.length && !tiers.includes(cTier)) {
      cTier = tiers[0];
    }
  });

  $effect(() => {
    if (enabledTemplates.length && !enabledTemplates.some(r => r.distro === cDistro && r.release === cRelease)) {
      cDistro = enabledTemplates[0].distro;
      cRelease = enabledTemplates[0].release;
    }
  });

  $effect(() => {
    if (plansForTier.length && !plansForTier.some(p => p.id === cPlanId)) {
      cPlanId = plansForTier[0].id;
    }
  });

  let flexEstimateCents = $derived(() => {
    const fp = store.data.flexPricing || { cpu_cents_mo: 800, ram_gb_cents_mo: 400, ssd_gb_cents_mo: 20, hdd_gb_cents_mo: 5 };
    const storRate = cTier === 'hdd' ? fp.hdd_gb_cents_mo : fp.ssd_gb_cents_mo;
    return Math.round(Number(cVcpus) * fp.cpu_cents_mo + (Number(cRam) / 1024) * fp.ram_gb_cents_mo + Number(cDisk) * storRate);
  });

  let srvSearch = $state('');
  let projectContainers = $derived(
    (store.activeProject
      ? store.data.computing.filter(c => c.project_id === store.activeProject)
      : store.data.computing
    ).filter(c => {
      const q = srvSearch.trim().toLowerCase();
      return !q || `${c.name} ${c.primary_ip || ''} ${c.template} ${c.distro_release} ${c.state}`.toLowerCase().includes(q);
    })
  );

  function regionForContainer(c) {
    const nd = store.data.nodes.find(n => n.id === c.node_id);
    const cl = store.data.clusters.find(x => x.id === (nd?.cluster_id || 'cls_hil1'));
    return cl ? cl.code : 'hil1';
  }

  let createModalSeq = 0;

  async function openCreateModal() {
    const seq = ++createModalSeq;
    cName = '';
    cCluster = store.data.clusters[0]?.id || 'cls_hil1';
    cTier = 'ssd';
    cCustomNode = '';
    cCustomIp = '';
    showAdvanced = false;
    createMode = '';
    showCreate = true;
    await ensureServerCatalogs();
    if (!showCreate || seq !== createModalSeq) return;
    if (enabledTemplates.length && !enabledTemplates.some(t => t.distro === cDistro && t.release === cRelease)) {
      cDistro = enabledTemplates[0].distro;
      cRelease = enabledTemplates[0].release;
    }
  }

  async function submitCreate(e) {
    e.preventDefault();
    if (!createMode) {
      notify('Please select a Pre-Configured Plan or Flexible (Exclusive) Plan', true);
      return;
    }
    const payload = {
      project_id: store.activeProject,
      cluster_id: cCluster,
      name: cName.trim(),
      template: cDistro,
      distro_release: cRelease,
      storage_tier: cTier
    };
    if (createMode === 'plan') {
      if (!cPlanId) {
        notify('Select a pre-configured plan first', true);
        return;
      }
      payload.plan_id = cPlanId;
    } else {
      payload.vcpus = Number(cVcpus);
      payload.ram_mb = Number(cRam);
      payload.disk_gb = Number(cDisk);
    }
    if (isAdmin() && cCustomNode) payload.node_id = cCustomNode;
    if (isAdmin() && cCustomIp.trim()) payload.primary_ip = cCustomIp.trim();
    try {
      const r = await api('POST', '/api/v1/containers', payload);
      showCreate = false;
      notify(`Cloud Server '${r.name}' created (${r.primary_ip || 'auto-IP'})`);
      await loadTab('computing');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function powerAction(c, action) {
    const run = async () => {
      try {
        await api('POST', `/api/v1/containers/${encodeURIComponent(c.id)}/${action}`);
        const verb = action === 'stop' ? 'stopped' : action === 'start' ? 'started' : 'restarted';
        notify(`Server '${c.name}' ${verb}`);
        await loadTab('computing');
      } catch (err) {
        notify(err.message, true);
      }
    };
    if (action === 'stop' || action === 'restart') {
      openConfirm(
        `${action === 'stop' ? 'Stop' : 'Restart'} Cloud Server '${c.name}'?`,
        action === 'stop'
          ? 'This will shut down the running server and pause its auto-recovery monitor.'
          : 'This will reboot the running server.',
        action === 'stop' ? 'Stop Server' : 'Restart Server',
        run
      );
      return;
    }
    await run();
  }

  function deleteServer(c) {
    openConfirm(
      `Delete Cloud Server '${c.name}'?`,
      'This permanently destroys the container and its storage volume.',
      'Delete Server',
      async () => {
        try {
          await api('DELETE', `/api/v1/containers/${encodeURIComponent(c.id)}`);
          notify(`Server '${c.name}' deleted`);
          await loadTab('computing');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  async function submitResize(e) {
    e.preventDefault();
    try {
      await api('POST', `/api/v1/containers/${encodeURIComponent(resizeTarget.id)}/resize`, {
        ram_mb: Number(rRam),
        disk_gb: Number(rDisk)
      });
      notify(`Server '${resizeTarget.name}' resized online`);
      resizeTarget = null;
      await loadTab('computing');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function submitClone(e) {
    e.preventDefault();
    try {
      await api('POST', `/api/v1/containers/${encodeURIComponent(cloneTarget.id)}/clone`, {
        target_name: cloneName.trim()
      });
      notify(`Cloned '${cloneTarget.name}' to '${cloneName}'`);
      cloneTarget = null;
      await loadTab('computing');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function openMonitor(c) {
    monitorTarget = c;
    try {
      const m = await api('GET', `/api/v1/containers/${encodeURIComponent(c.id)}/monitor`);
      mEnabled = Boolean(m.enabled);
      mPort = m.check_port || 80;
      mPath = m.check_path || '/';
      mMaxReboots = m.max_reboots || 3;
      mWindow = m.window_minutes || 60;
    } catch {
      mEnabled = false;
      mPort = 80;
      mPath = '/';
      mMaxReboots = 3;
      mWindow = 60;
    }
  }

  async function saveMonitor(e) {
    e.preventDefault();
    try {
      await api('PUT', `/api/v1/containers/${encodeURIComponent(monitorTarget.id)}/monitor`, {
        enabled: Boolean(mEnabled),
        check_port: Number(mPort),
        check_path: mPath.trim() || '/',
        max_reboots: Number(mMaxReboots),
        window_minutes: Number(mWindow)
      });
      notify(`Auto-recovery monitor saved for '${monitorTarget.name}'`);
      monitorTarget = null;
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function openStats(c) {
    statsTarget = c;
    statsData = null;
    try {
      statsData = await api('GET', `/api/v1/containers/${encodeURIComponent(c.id)}/stats`);
    } catch (err) {
      notify(err.message, true);
      statsTarget = null;
    }
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Cloud Servers</h1>
    <p class="as-page-desc">Zero-overprovisioning cloud servers with automatic IP assignment, online resize, and auto-recovery monitors.</p>
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem">
    <input class="input" type="search" style="width: 14rem" placeholder="Search name, IP, OS…" bind:value={srvSearch} />
    <button class="button button-sm" type="button" onclick={openCreateModal}>+ Create Cloud Server</button>
  </div>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Active Servers ({projectContainers.length})</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Region</th>
            <th>OS</th>
            <th>Resources</th>
            <th>IP Address</th>
            <th>State</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each projectContainers as c (c.id)}
            <tr>
              <td style="font-weight: 500">{c.name}</td>
              <td><span class="badge badge-outline as-mono">{regionForContainer(c)}</span></td>
              <td>{c.template} / {c.distro_release}</td>
              <td class="as-mono">{c.vcpus} vCPU · {fmtRam(c.ram_mb)} · {c.disk_gb} GB</td>
              <td class="as-mono">
                {#if c.primary_ip}
                  <span>{c.primary_ip}</span>
                  <button class="button button-ghost button-sm" type="button" style="margin-left: 0.25rem" onclick={() => copyText(c.primary_ip, 'IP copied')}>Copy</button>
                {:else}
                  —
                {/if}
              </td>
              <td>
                <span class="badge {c.state === 'RUNNING' ? 'badge-secondary' : 'badge-outline'}">{c.state}</span>
              </td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap">
                  {#if c.state === 'RUNNING'}
                    <button class="button button-outline button-sm" type="button" onclick={() => powerAction(c, 'restart')}>Restart</button>
                    <button class="button button-outline button-sm" type="button" onclick={() => powerAction(c, 'stop')}>Stop</button>
                  {:else}
                    <button class="button button-outline button-sm" type="button" onclick={() => powerAction(c, 'start')}>Start</button>
                  {/if}
                  <button class="button button-outline button-sm" type="button" onclick={() => { resizeTarget = c; rRam = c.ram_mb; rDisk = c.disk_gb; }}>Resize</button>
                  <button class="button button-outline button-sm" type="button" onclick={() => { cloneTarget = c; cloneName = c.name + '-clone'; }}>Clone</button>
                  <button class="button button-outline button-sm" type="button" onclick={() => openMonitor(c)}>Monitor</button>
                  <button class="button button-outline button-sm" type="button" onclick={() => openStats(c)}>Stats</button>
                  <button class="button button-destructive button-sm" type="button" onclick={() => deleteServer(c)}>Delete</button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="7" class="as-muted">No cloud servers in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog
  open={showCreate}
  title="Create Cloud Server"
  description="Private IPv4 address is assigned automatically by Airsailer."
  onclose={() => { showCreate = false; }}
>
  <form onsubmit={submitCreate}>
    <div class="field-group">
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2">
          <div class="field">
            <label class="label" for="cs_name">Server Name</label>
            <input class="input" id="cs_name" bind:value={cName} placeholder="web-01" required />
          </div>
        </div>
        <div class="col col-1-2">
          <div class="field">
            <label class="label" for="cs_cls">Region</label>
            <select class="select" id="cs_cls" bind:value={cCluster}>
              {#each store.data.clusters as cl (cl.id)}
                <option value={cl.id}>{cl.code} — {cl.display_name}</option>
              {/each}
            </select>
          </div>
        </div>
      </div>

      <div class="field">
        <div class="label">Operating System</div>
        <div class="as-os-grid" role="radiogroup" aria-label="Operating System">
          {#each enabledTemplates as t (t.id)}
            {@const active = cDistro === t.distro && cRelease === t.release}
            <button
              type="button"
              class="as-os-card"
              class:as-os-card-active={active}
              onclick={() => { cDistro = t.distro; cRelease = t.release; }}
            >
              <OsIcon distro={t.distro} size={22} />
              <div>
                <div class="as-os-name">{t.distro} {t.version_prefix || t.release}</div>
                {#if t.version_prefix}
                  <div class="as-os-rel">{t.release}</div>
                {/if}
              </div>
            </button>
          {/each}
        </div>
      </div>

      <div class="field">
        <div class="label">Hardware Plan</div>
        <div class="as-plan-radios" role="radiogroup" aria-label="Hardware Plan">
          <label class="as-plan-radio" class:as-plan-radio-active={createMode === 'plan'}>
            <input type="radio" name="as_plan_mode" value="plan" checked={createMode === 'plan'} onchange={() => { createMode = 'plan'; }} />
            <div>
              <div style="font-weight: 600; font-size: var(--text-sm)">Pre-Configured Plan</div>
              <div class="as-muted" style="font-size: var(--text-xs)">Cost-optimized fixed resource packages</div>
            </div>
          </label>
          <label class="as-plan-radio" class:as-plan-radio-active={createMode === 'flexible'}>
            <input type="radio" name="as_plan_mode" value="flexible" checked={createMode === 'flexible'} onchange={() => { createMode = 'flexible'; }} />
            <div>
              <div style="font-weight: 600; font-size: var(--text-sm)">Flexible (Exclusive) Plan</div>
              <div class="as-muted" style="font-size: var(--text-xs)">Dedicated CPUs, RAM &amp; storage independently</div>
            </div>
          </label>
        </div>
      </div>

      {#if createMode && availableTiers().length > 1}
        <div class="field">
          <label class="label" for="cs_tier">Storage Tier</label>
          <select class="select" id="cs_tier" bind:value={cTier}>
            {#if availableTiers().includes('ssd')}<option value="ssd">Fast SSD / NVMe</option>{/if}
            {#if availableTiers().includes('hdd')}<option value="hdd">Budget HDD</option>{/if}
          </select>
        </div>
      {/if}

      {#if createMode === 'plan'}
        <div class="field">
          <label class="label" for="cs_plan">Select Plan</label>
          <select class="select" id="cs_plan" bind:value={cPlanId}>
            {#each plansForTier as p (p.id)}
              <option value={p.id}>
                {p.name} — {p.vcpus} vCPU, {fmtRam(p.ram_mb)}, {p.disk_gb} GB {p.storage_tier.toUpperCase()}{store.features.show_pricing && p.price_cents_mo > 0 ? ` (${fmtUsd(p.price_cents_mo)}/mo)` : ''}
              </option>
            {/each}
          </select>
        </div>
      {:else if createMode === 'flexible'}
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-3">
            <div class="field"><label class="label" for="cs_cpu">Exclusive CPUs</label><input class="input" id="cs_cpu" type="number" min="1" max="256" bind:value={cVcpus} /></div>
          </div>
          <div class="col col-1-3">
            <div class="field"><label class="label" for="cs_ram">RAM (MB)</label><input class="input" id="cs_ram" type="number" min="512" step="512" bind:value={cRam} /></div>
          </div>
          <div class="col col-1-3">
            <div class="field"><label class="label" for="cs_disk">Disk (GB)</label><input class="input" id="cs_disk" type="number" min="10" step="10" bind:value={cDisk} /></div>
          </div>
        </div>
        {#if store.features.show_pricing && flexEstimateCents() > 0}
          <div class="as-muted" style="font-size: var(--text-xs)">Estimated monthly cost: <strong class="as-mono">{fmtUsd(flexEstimateCents())}/mo</strong></div>
        {/if}
      {/if}

      {#if isAdmin()}
        <details bind:open={showAdvanced}>
          <summary class="as-muted" style="font-size: var(--text-xs); cursor: pointer">Advanced Admin Override (Optional Node / Custom IP)</summary>
          <div class="section" style="--gap: 0.75rem; margin-top: 0.5rem">
            <div class="col col-1-2">
              <div class="field">
                <label class="label" for="cs_node">Pin Specific Node</label>
                <select class="select" id="cs_node" bind:value={cCustomNode}>
                  <option value="">Automatic Placement</option>
                  {#each store.data.nodes as nd (nd.id)}
                    <option value={nd.id}>{nd.name} ({nd.container_subnet})</option>
                  {/each}
                </select>
              </div>
            </div>
            <div class="col col-1-2">
              <div class="field">
                <label class="label" for="cs_ip">Custom IPv4 (blank = auto)</label>
                <input class="input as-mono" id="cs_ip" bind:value={cCustomIp} placeholder="Auto-assigned" />
              </div>
            </div>
          </div>
        </details>
      {/if}

      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create Cloud Server</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(resizeTarget)}
  title={resizeTarget ? `Online Resize — ${resizeTarget.name}` : 'Online Resize'}
  onclose={() => { resizeTarget = null; }}
>
  {#if resizeTarget}
    <form onsubmit={submitResize}>
      <div class="field-group">
        <div class="field"><label class="label" for="rs_ram">RAM (MB)</label><input class="input" id="rs_ram" type="number" min="64" step="64" bind:value={rRam} required /></div>
        <div class="field"><label class="label" for="rs_disk">Disk (GB)</label><input class="input" id="rs_disk" type="number" min={resizeTarget.disk_gb} bind:value={rDisk} required /></div>
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { resizeTarget = null; }}>Cancel</button>
          <button class="button" type="submit">Resize Online</button>
        </div>
      </div>
    </form>
  {/if}
</Dialog>

<Dialog
  open={Boolean(cloneTarget)}
  title={cloneTarget ? `Clone — ${cloneTarget.name}` : 'Clone Server'}
  onclose={() => { cloneTarget = null; }}
>
  <form onsubmit={submitClone}>
    <div class="field-group">
      <div class="field"><label class="label" for="cln_name">New Server Name</label><input class="input" id="cln_name" bind:value={cloneName} required /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { cloneTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Clone Server</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(monitorTarget)}
  title={monitorTarget ? `Auto-Recovery Monitor — ${monitorTarget.name}` : 'Auto-Recovery Monitor'}
  description="Automatically reboots the server if its HTTP/TCP endpoint goes offline. Pauses automatically on manual stop."
  onclose={() => { monitorTarget = null; }}
>
  <form onsubmit={saveMonitor}>
    <div class="field-group">
      <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
        <input type="checkbox" class="checkbox" bind:checked={mEnabled} />
        <span>Enable Auto-Recovery Monitor</span>
      </label>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="mn_port">Check Port</label><input class="input" id="mn_port" type="number" min="1" max="65535" bind:value={mPort} /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="mn_path">HTTP Path</label><input class="input as-mono" id="mn_path" bind:value={mPath} /></div></div>
      </div>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="mn_max">Max Reboots</label><input class="input" id="mn_max" type="number" min="1" max="10" bind:value={mMaxReboots} /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="mn_win">Window (minutes)</label><input class="input" id="mn_win" type="number" min="5" max="1440" bind:value={mWindow} /></div></div>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { monitorTarget = null; }}>Cancel</button>
        <button class="button" type="submit">Save Monitor</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog
  open={Boolean(statsTarget)}
  title={statsTarget ? `Live Stats — ${statsTarget.name}` : 'Live Stats'}
  onclose={() => { statsTarget = null; }}
>
  <pre class="as-pre">{statsData ? JSON.stringify(statsData, null, 2) : 'Loading…'}</pre>
  <div class="dialog-footer">
    <button class="button" type="button" onclick={() => { statsTarget = null; }}>Close</button>
  </div>
</Dialog>

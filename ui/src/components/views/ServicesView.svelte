<script>
  import { route } from 'alumna';
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let kind = $derived(route.path === '/cache' ? 'cache' : route.path === '/storage' ? 'storage' : 'databases');

  let showCreate = $state(false);
  let deploying = $state(false);
  let detailSvc = $state(null);
  let sName = $state('');
  let sRecipe = $state('');
  let sTopo = $state('single');
  let sNodes = $state(3);

  function parseSvcCfg(s) {
    try { return JSON.parse(s.config_json || '{}'); } catch { return {}; }
  }

  async function copyConn(txt) {
    try {
      await navigator.clipboard.writeText(txt);
      notify('Connection string copied');
    } catch {
      notify('Copy failed', true);
    }
  }

  let category = $derived(kind === 'databases' ? 'database' : (kind === 'cache' ? 'cache_events' : 'object_storage'));
  let title = $derived(kind === 'databases' ? 'Managed Databases' : (kind === 'cache' ? 'Cache & Events' : 'Object Storage'));
  let matchingRecipes = $derived((store.data.recipes || []).filter(r => r.category === category));
  let selectedRecipe = $derived(matchingRecipes.find(r => r.id === sRecipe) || matchingRecipes[0] || null);
  let services = $derived(store.data[kind] || []);

  let nodeCountOptions = $derived(() => {
    const id = selectedRecipe?.id || '';
    if (id === 'mongodb' || id === 'nats' || id === 'garage') return [3, 5];
    if (id === 'postgresql') return [2, 3];
    if (id === 'valkey' || id === 'garnet') return [6, 9];
    return [3];
  });

  function openCreate() {
    sName = '';
    sRecipe = matchingRecipes[0]?.id || '';
    sTopo = 'single';
    sNodes = nodeCountOptions()[0] || 3;
    showCreate = true;
  }

  $effect(() => {
    const opts = nodeCountOptions();
    if (!opts.includes(Number(sNodes))) sNodes = opts[0] || 3;
  });

  async function createService(e) {
    e.preventDefault();
    deploying = true;
    const payload = {
      project_id: store.activeProject,
      name: sName.trim(),
      recipe: selectedRecipe?.id || sRecipe,
      topology: sTopo
    };
    if (sTopo === 'cluster') payload.cluster_nodes = Number(sNodes);
    try {
      const r = await api('POST', '/api/v1/services', payload);
      showCreate = false;
      notify(`Managed service '${r.name}' (${r.status})`);
      await loadTab(kind);
    } catch (err) {
      notify(err.message, true);
    } finally {
      deploying = false;
    }
  }

  function deleteService(s) {
    openConfirm(
      `Delete service '${s.name}'?`,
      'This tears down the managed service definition and its auto-managed records.',
      'Delete Service',
      async () => {
        try {
          await api('DELETE', `/api/v1/services/${encodeURIComponent(s.id)}`);
          notify(`Service '${s.name}' deleted`);
          await loadTab(kind);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<div class="card">
  <div class="card-header">
    <div class="card-title">{title}</div>
    <div class="card-description">Declarative single-node and clustered managed services compiled from curated recipes.</div>
    <div class="card-action">
      <button class="button button-sm" type="button" onclick={openCreate}>+ Deploy Service</button>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Name</th><th>Recipe</th><th>Topology</th><th>Status</th><th>Endpoints</th><th>Actions</th></tr></thead>
        <tbody>
          {#each services as s (s.id)}
            {@const cfg = parseSvcCfg(s)}
            <tr>
              <td style="font-weight: 500">{s.name}</td>
              <td class="as-mono">{s.recipe}</td>
              <td><span class="badge badge-outline">{s.topology}</span></td>
              <td><span class="badge {s.status === 'RUNNING' ? 'badge-secondary' : 'badge-outline'}">{s.status}</span></td>
              <td class="as-mono" style="font-size: var(--text-xs)">{(cfg.endpoints || []).map(e => `${e.ip}:${e.port}`).join(', ') || '—'}</td>
              <td>
                <div class="cluster" style="--cluster-gap: 0.375rem">
                  {#if cfg.connection_summary}
                    <button class="button button-outline button-sm" type="button" onclick={() => { detailSvc = s; }}>Connect</button>
                  {/if}
                  <button class="button button-destructive button-sm" type="button" onclick={() => deleteService(s)}>Delete</button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="6" class="as-muted">No {title.toLowerCase()} deployed in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if showCreate}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Deploy ${title}`}>
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Deploy {title}</div></div>
      <div class="card-content">
        <form onsubmit={createService}>
          <div class="field-group">
            <div class="field"><label class="label" for="sv_n">Service Name</label><input class="input" id="sv_n" bind:value={sName} placeholder="main-db" required /></div>
            <div class="field">
              <label class="label" for="sv_r">Recipe</label>
              <select class="select" id="sv_r" bind:value={sRecipe}>
                {#each matchingRecipes as r (r.id)}
                  <option value={r.id}>{r.name || r.id}</option>
                {/each}
              </select>
            </div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-2">
                <div class="field">
                  <label class="label" for="sv_t">Topology</label>
                  <select class="select" id="sv_t" bind:value={sTopo}>
                    <option value="single">Single Node</option>
                    {#if (selectedRecipe?.topologies || []).includes('cluster')}
                      <option value="cluster">Cluster (HA)</option>
                    {/if}
                  </select>
                </div>
              </div>
              {#if sTopo === 'cluster'}
                <div class="col col-1-2">
                  <div class="field">
                    <label class="label" for="sv_c">Cluster Nodes</label>
                    <select class="select" id="sv_c" bind:value={sNodes}>
                      {#each nodeCountOptions() as n}
                        <option value={n}>{n} Nodes</option>
                      {/each}
                    </select>
                  </div>
                </div>
              {/if}
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }} disabled={deploying}>Cancel</button>
              <button class="button" type="submit" disabled={deploying}>{deploying ? 'Provisioning…' : 'Deploy Service'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

{#if detailSvc}
  {@const cfg = parseSvcCfg(detailSvc)}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label={`Connection Details — ${detailSvc.name}`}>
    <div class="card as-modal-card">
      <div class="card-header">
        <div class="card-title">{detailSvc.name} ({detailSvc.recipe} · {detailSvc.topology})</div>
        <div class="card-description">Live private cluster connection details</div>
      </div>
      <div class="card-content">
        <div class="stack" style="--stack-gap: 0.75rem">
          {#if cfg.connection_summary}
            <div class="stack" style="--stack-gap: 0.25rem">
              <span class="as-muted" style="font-size: var(--text-xs)">Connection String</span>
              <pre class="as-pre">{cfg.connection_summary}</pre>
              <div><button class="button button-outline button-sm" type="button" onclick={() => copyConn(cfg.connection_summary)}>Copy Connection String</button></div>
            </div>
          {/if}
          {#if (cfg.endpoints || []).length > 0}
            <div class="table-wrap">
              <table class="table">
                <thead><tr><th>Container</th><th>Role</th><th>Node</th><th>IP:Port</th></tr></thead>
                <tbody>
                  {#each cfg.endpoints as ep}
                    <tr>
                      <td class="as-mono">{ep.name}</td>
                      <td><span class="badge badge-outline">{ep.role}</span></td>
                      <td>{ep.node}</td>
                      <td class="as-mono">{ep.ip}:{ep.port}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          {/if}
          <div class="cluster" style="justify-content: flex-end">
            <button class="button" type="button" onclick={() => { detailSvc = null; }}>Close</button>
          </div>
        </div>
      </div>
    </div>
  </div>
{/if}

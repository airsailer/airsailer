<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let { kind = 'databases' } = $props();

  let showCreate = $state(false);
  let sName = $state('');
  let sRecipe = $state('');
  let sTopo = $state('single');
  let sNodes = $state(3);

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
    const payload = {
      project_id: store.activeProject,
      name: sName.trim(),
      recipe: selectedRecipe?.id || sRecipe,
      topology: sTopo
    };
    if (sTopo === 'cluster') payload.cluster_nodes = Number(sNodes);
    try {
      await api('POST', '/api/v1/services', payload);
      showCreate = false;
      notify(`Managed service '${payload.name}' provisioned`);
      await loadTab(kind);
    } catch (err) {
      notify(err.message, true);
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
        <thead><tr><th>Name</th><th>Recipe</th><th>Topology</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          {#each services as s (s.id)}
            <tr>
              <td style="font-weight: 500">{s.name}</td>
              <td class="as-mono">{s.recipe}</td>
              <td><span class="badge badge-outline">{s.topology}</span></td>
              <td><span class="badge badge-secondary">{s.status}</span></td>
              <td><button class="button button-destructive button-sm" type="button" onclick={() => deleteService(s)}>Delete</button></td>
            </tr>
          {:else}
            <tr><td colspan="5" class="as-muted">No {title.toLowerCase()} deployed in this project yet.</td></tr>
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
                  <option value={r.id}>{r.display_name || r.id}</option>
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
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
              <button class="button" type="submit">Deploy Service</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

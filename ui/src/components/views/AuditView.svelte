<script>
  import { store, api, notify } from '../store.svelte';

  let q = $state('');
  let page = $state(0);
  const PAGE_SIZE = 50;

  async function fetchAudit(nextPage = 0) {
    page = Math.max(0, nextPage);
    const params = new URLSearchParams();
    params.set('limit', String(PAGE_SIZE));
    params.set('offset', String(page * PAGE_SIZE));
    if (q.trim()) params.set('q', q.trim());
    try {
      store.data.audit = await api('GET', `/api/v1/audit?${params.toString()}`);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function submitSearch(e) {
    e.preventDefault();
    fetchAudit(0);
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Audit Log</h1>
    <p class="as-page-desc">Immutable record of authentication, cluster, DNS, and workload mutations.</p>
  </div>
  <form onsubmit={submitSearch} class="cluster" style="--cluster-gap: 0.5rem">
    <input class="input" type="search" style="width: 15rem" placeholder="Filter actor, action, target…" bind:value={q} />
    <button class="button button-outline button-sm" type="submit">Search</button>
  </form>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Events (Page {page + 1})</div>
    <div class="card-action">
      <div class="cluster" style="--cluster-gap: 0.375rem">
        <button class="button button-outline button-sm" type="button" disabled={page === 0} onclick={() => fetchAudit(page - 1)}>Previous</button>
        <button class="button button-outline button-sm" type="button" disabled={store.data.audit.length < PAGE_SIZE} onclick={() => fetchAudit(page + 1)}>Next</button>
      </div>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead>
        <tbody>
          {#each store.data.audit as a (a.id)}
            <tr>
              <td class="as-mono" style="font-size: var(--text-xs)">{a.created_at ? new Date(a.created_at).toISOString().replace('T', ' ').slice(0, 19) : '—'}</td>
              <td style="font-size: var(--text-xs)">{a.actor_email || a.actor_user_id}</td>
              <td><span class="badge badge-outline">{a.action}</span></td>
              <td class="as-mono" style="font-size: var(--text-xs)">{a.target}</td>
            </tr>
          {:else}
            <tr><td colspan="4" class="as-muted">No matching audit events found.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

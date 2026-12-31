<script>
  import { store } from '../store.svelte';
</script>

<div class="card">
  <div class="card-header">
    <div class="card-title">Audit Log</div>
    <div class="card-description">Immutable record of authentication, cluster, DNS, and workload mutations.</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead>
        <tbody>
          {#each store.data.audit as a (a.id)}
            <tr>
              <td class="as-mono" style="font-size: var(--text-xs)">{a.created_at ? new Date(a.created_at).toISOString().replace('T', ' ').slice(0, 19) : '—'}</td>
              <td class="as-mono" style="font-size: var(--text-xs)">{a.actor_user_id}</td>
              <td><span class="badge badge-outline">{a.action}</span></td>
              <td class="as-mono" style="font-size: var(--text-xs)">{a.target}</td>
            </tr>
          {:else}
            <tr><td colspan="4" class="as-muted">No audit events recorded yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

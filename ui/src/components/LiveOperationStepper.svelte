<script>
  let { steps = [], title = '', status = '' } = $props();

  function fmtDur(s) {
    if (!s.started_at) return '';
    const end = s.finished_at || Date.now();
    const ms = Math.max(0, end - s.started_at);
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
  }
</script>

<div class="as-live-stepper">
  {#if title}
    <div class="as-live-header">
      <span style="font-weight: 600">{title}</span>
      {#if status}
        <span class="badge {status === 'done' ? 'badge-secondary' : status === 'failed' ? 'badge-destructive' : 'badge-outline'}">{status}</span>
      {/if}
    </div>
  {/if}
  <ol class="as-live-list">
    {#each steps as s, idx (s.seq ?? idx)}
      {@const st = s.status || 'pending'}
      <li class="as-live-item as-live-{st}">
        <div class="as-live-rail">
          {#if st === 'running'}
            <span class="as-spinner-dot" aria-label="Running"></span>
          {:else if st === 'done'}
            <span class="as-dot as-dot-done" aria-label="Completed"></span>
          {:else if st === 'failed'}
            <span class="as-dot as-dot-failed" aria-label="Failed"></span>
          {:else}
            <span class="as-dot as-dot-pending" aria-label="Pending"></span>
          {/if}
          {#if idx < steps.length - 1}
            <span class="as-live-connector" class:as-live-connector-done={st === 'done'}></span>
          {/if}
        </div>
        <div class="as-live-body">
          <div class="as-live-row">
            <span class="as-live-label">{s.label}</span>
            {#if fmtDur(s)}
              <span class="as-muted as-mono" style="font-size: var(--text-xs)">{fmtDur(s)}</span>
            {/if}
          </div>
          {#if s.detail}
            <div class="as-muted" style="font-size: var(--text-xs); margin-top: 0.125rem">{s.detail}</div>
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</div>

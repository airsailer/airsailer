<script>
  let { steps = [], active = 0, onselect = null } = $props();
</script>

<nav class="as-wizard-stepper" aria-label="Wizard steps">
  {#each steps as label, idx (idx)}
    {@const state = idx < active ? 'done' : idx === active ? 'active' : 'pending'}
    {#if idx > 0}
      <div class="as-wizard-line" class:as-wizard-line-done={idx <= active}></div>
    {/if}
    <button
      type="button"
      class="as-wizard-step as-wizard-{state}"
      disabled={!onselect || idx > active}
      onclick={() => onselect && idx <= active && onselect(idx)}
    >
      <span class="as-wizard-circle">
        {#if state === 'done'}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
        {:else}
          {idx + 1}
        {/if}
      </span>
      <span class="as-wizard-label">{label}</span>
    </button>
  {/each}
</nav>

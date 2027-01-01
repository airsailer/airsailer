<script>
  let {
    open = false,
    title = '',
    description = '',
    maxWidth = '34rem',
    onclose,
    children
  } = $props();

  let dlg = $state(null);

  $effect(() => {
    if (!dlg) return;
    if (open && !dlg.open) {
      try { dlg.showModal(); } catch {}
    } else if (!open && dlg.open) {
      try { dlg.close(); } catch {}
    }
  });

  function handleClose() {
    if (open) onclose?.();
  }

  function handleBackdropClick(e) {
    if (e.target === dlg) onclose?.();
  }
</script>

<dialog
  bind:this={dlg}
  class="dialog"
  style="width: min(calc(100vw - 2rem), {maxWidth}); max-width: calc(100vw - 2rem); max-height: 90dvh; overflow-y: auto"
  aria-label={title}
  onclose={handleClose}
  onclick={handleBackdropClick}
>
  {#if title || description}
    <div class="dialog-header" style="margin-bottom: 1rem">
      {#if title}<div class="dialog-title">{title}</div>{/if}
      {#if description}<div class="dialog-description">{description}</div>{/if}
    </div>
  {/if}
  {@render children?.()}
</dialog>

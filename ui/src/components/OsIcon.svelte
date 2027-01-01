<script>
  let { distro = '', size = 22 } = $props();
  let d = $derived(String(distro || '').toLowerCase());
</script>

{#if d === 'ubuntu'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" stroke="#E95420" stroke-width="2" />
    <circle cx="12" cy="5.2" r="1.9" fill="#E95420" />
    <circle cx="6.1" cy="15.4" r="1.9" fill="#E95420" />
    <circle cx="17.9" cy="15.4" r="1.9" fill="#E95420" />
  </svg>
{:else if d === 'debian'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12.6 3.5c-4.7 0-8.2 3.5-8.2 8.1 0 4.8 3.6 8.9 8.7 8.9 2.3 0 4.1-.7 5.2-1.7-1.6.7-3.2.8-4.8.4-3.7-.9-6.1-4.1-6.1-7.6 0-3.3 2.5-5.7 5.6-5.7 2.4 0 4.2 1.5 4.2 3.6 0 1.7-1.2 2.9-2.8 2.9-1.2 0-2-.8-2-1.9 0-.9.6-1.5 1.4-1.5.5 0 .9.2 1.1.6.1-1.2-.8-2.2-2.2-2.2-1.8 0-3.1 1.4-3.1 3.3 0 2.3 1.8 4.1 4.4 4.1 3.1 0 5.4-2.3 5.4-5.4 0-3.4-2.7-5.9-6.8-5.9z" fill="#D70A53" />
  </svg>
{:else if d === 'alpine'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 17.5 9.8 7l4.2 6.2 2.7-3.5L21 17.5H3z" stroke="#0D597F" stroke-width="2" stroke-linejoin="round" fill="rgba(13,89,127,0.14)" />
  </svg>
{:else if d === 'rocky'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" stroke="#10B981" stroke-width="2" />
    <path d="M7.5 16.5 12.2 10l2.8 3.6 2-2.2 2.2 3.3" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{:else if d === 'almalinux' || d === 'alma'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" stroke="#0069DA" stroke-width="2" stroke-linecap="round" />
    <circle cx="12" cy="12" r="3.2" fill="var(--bg)" stroke="#FF4649" stroke-width="2" />
  </svg>
{:else if d === 'fedora'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" stroke="#3C6EB4" stroke-width="2" />
    <path d="M14.5 7.5a2.5 2.5 0 0 0-2.5 2.5v4a2.5 2.5 0 0 1-2.5 2.5M9.5 12H15" stroke="#3C6EB4" stroke-width="2" stroke-linecap="round" />
  </svg>
{:else if d === 'archlinux' || d === 'arch'}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 3.5 4.5 20c2.2-1.2 4.1-1.9 5.9-2.1-.3-.8-.4-1.7-.1-2.6.4-1.2 1.2-2.1 1.7-2.1s1.3.9 1.7 2.1c.3.9.2 1.8-.1 2.6 1.8.2 3.7.9 5.9 2.1L12 3.5z" fill="#1793D1" />
  </svg>
{:else}
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="m7 10 3 2-3 2M12 14h5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{/if}

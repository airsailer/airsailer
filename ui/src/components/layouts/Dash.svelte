<script>
  import { onMount } from 'svelte';
  import { route } from 'alumna';
  import {
    store, api, ensureBoot, loadTab, notify, clearToast, closeConfirm, tabForPath
  } from '../store.svelte';
  import { on_menu_toggle, menu_keydown } from '../ui/Place.svelte';

  let { sidebar, content } = $props();

  const TAB_TITLES = {
    nodes: 'Nodes & Telemetry',
    templates: 'OS Templates',
    plans: 'Plans & Pricing',
    admin_dns: 'DNS Service (Admin)',
    admin_ops: 'Email & Support (Admin)',
    computing: 'Cloud Servers',
    dns: 'Managed DNS',
    applications: 'Applications',
    databases: 'Databases',
    cache: 'Cache & Events',
    storage: 'Object Storage',
    certificates: 'Certificates',
    support: 'Support',
    tether: 'Tether Devices',
    orgs: 'Organizations',
    users: 'Users',
    audit: 'Audit Log',
    profile: 'Profile & Security'
  };

  let currentTab = $derived(tabForPath(route.path));
  let activeProjObj = $derived(store.projects.find(p => p.id === store.activeProject) || store.projects[0] || null);
  let unreadCount = $derived(store.data.notifications.filter(n => !n.read).length);

  onMount(() => {
    ensureBoot();
  });

  $effect(() => {
    const t = tabForPath(route.path);
    store.tab = t;
    loadTab(t);
  });

  async function markAllNotificationsRead() {
    try {
      await api('POST', '/api/v1/notifications/read-all');
      store.data.notifications = store.data.notifications.map(n => ({ ...n, read: true }));
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function runConfirm() {
    const fn = store.confirm?.onConfirm;
    closeConfirm();
    if (typeof fn === 'function') await fn();
  }
</script>

<div class="shell" data-open={store.sidebarOpen ? 'true' : undefined} data-collapsed={store.sidebarCollapsed ? 'true' : undefined}>
  <button class="shell-backdrop" type="button" tabindex="-1" onclick={() => { store.sidebarOpen = false; }} aria-label="Close menu"></button>

  {@render sidebar?.()}

  <div class="shell-main">
    <header class="topbar">
      <button
        class="button button-ghost button-icon shell-fold"
        type="button"
        aria-pressed={store.sidebarCollapsed}
        aria-controls="as-sidebar"
        onclick={() => { store.sidebarCollapsed = !store.sidebarCollapsed; }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>
        <span class="sr-only">{store.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}</span>
      </button>
      <button
        class="button button-ghost button-icon shell-menu"
        type="button"
        aria-expanded={store.sidebarOpen}
        aria-controls="as-sidebar"
        onclick={() => { store.sidebarOpen = !store.sidebarOpen; }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        <span class="sr-only">Open menu</span>
      </button>
      <hr class="separator separator-vertical" style="height: 1rem" />
      <nav aria-label="breadcrumb" style="flex: 1">
        <ol class="breadcrumb">
          <li>{activeProjObj?.name || 'Airsailer'}</li>
          <li class="breadcrumb-sep" aria-hidden="true">/</li>
          <li aria-current="page">{TAB_TITLES[currentTab] || currentTab}</li>
        </ol>
      </nav>

      <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center">
        <button
          class="button button-ghost button-icon"
          type="button"
          popovertarget="as-notif-pop"
          aria-label="Notifications"
          style="position: relative"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          {#if unreadCount > 0}
            <span class="badge badge-destructive" style="position: absolute; top: 0; right: 0; font-size: 0.65rem; padding: 0 0.3rem">{unreadCount}</span>
          {/if}
        </button>
        <div
          id="as-notif-pop"
          popover
          class="menu"
          role="menu"
          tabindex="-1"
          data-side="bottom"
          data-align="end"
          style="min-width: 19rem; max-height: 22rem; overflow-y: auto; padding: 0.5rem"
          ontoggle={on_menu_toggle}
          onkeydown={menu_keydown}
        >
          <div class="cluster" style="justify-content: space-between; padding: 0.25rem 0.375rem">
            <strong style="font-size: var(--text-sm)">Notifications</strong>
            {#if unreadCount > 0}
              <button class="button button-ghost button-sm" type="button" onclick={markAllNotificationsRead}>Mark all read</button>
            {/if}
          </div>
          <hr class="menu-sep" />
          {#each store.data.notifications as n (n.id)}
            <div style="padding: 0.375rem; border-radius: var(--radius-sm); opacity: {n.read ? 0.65 : 1}">
              <div style="font-size: var(--text-xs); font-weight: 600">{n.title}</div>
              <div class="as-muted" style="font-size: var(--text-xs)">{n.body}</div>
            </div>
          {:else}
            <div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>
          {/each}
        </div>

        <button class="button button-ghost button-icon" type="button" aria-label="Refresh" onclick={() => loadTab(currentTab)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/></svg>
        </button>
      </div>
    </header>

    <div class="shell-body">
      <div class="stack" style="--stack-gap: 1rem">
        {#if store.me?.tether_bootstrap_warning}
          <div class="alert" role="alert">
            <div class="alert-title">Bootstrap Mode — No Tether Device Enrolled</div>
            <div class="alert-description">
              Direct Web UI login is temporarily allowed for super_admin only. Enroll your workstation under
              <a class="button button-link button-sm" href="/admin/tether">Access &amp; System → Tether</a>
              to automatically lock all admin and staff logins to airsailer-tether mTLS.
            </div>
          </div>
        {/if}

        {#if store.toast}
          <div class="alert {store.toast.isErr ? 'alert-destructive' : ''}" role="status">
            <div class="cluster" style="justify-content: space-between; align-items: center">
              <span>{store.toast.msg}</span>
              <button class="button button-ghost button-sm" type="button" onclick={clearToast}>✕</button>
            </div>
          </div>
        {/if}

        {@render content?.()}
      </div>
    </div>
  </div>
</div>

{#if store.confirm}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label={store.confirm.title}>
    <div class="card as-modal-card">
      <div class="card-header">
        <div class="card-title">{store.confirm.title}</div>
        <div class="card-description">{store.confirm.desc}</div>
      </div>
      <div class="card-content">
        <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
          <button class="button button-outline" type="button" onclick={closeConfirm}>Cancel</button>
          <button class="button button-destructive" type="button" onclick={runConfirm}>{store.confirm.confirmLabel || 'Confirm'}</button>
        </div>
      </div>
    </div>
  </div>
{/if}

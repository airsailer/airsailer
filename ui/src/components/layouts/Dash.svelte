<script>
  import { onMount, untrack } from 'svelte';
  import { route } from 'alumna';
  import {
    store, api, ensureBoot, loadTab, notify, clearToast, closeConfirm, tabForPath, toggleSidebarCollapsed, toggleTheme, exitActAs, isAdmin
  } from '../store.svelte';
  import { goto } from 'alumna';
  import { on_menu_toggle, menu_keydown } from '../ui/Place.svelte';
  import Dialog from '../ui/Dialog.svelte';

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
    roles: 'Staff Roles',
    audit: 'Audit Log',
    profile: 'Profile & Security'
  };

  const PATH_TITLES = {
    '/admin/ips': 'Public IP Pools',
    '/admin/backups': 'Backup Service',
    '/admin/email': 'Email (SMTP)',
    '/admin/support': 'Support Desk',
    '/admin/ops': 'Platform Services'
  };

  let currentTab = $derived(tabForPath(route.path));
  let currentTitle = $derived(PATH_TITLES[route.path] || TAB_TITLES[currentTab] || currentTab);
  let activeProjObj = $derived(store.projects.find(p => p.id === store.activeProject) || store.projects[0] || null);
  let unreadNotifCount = $derived(store.data.notifications.filter(n => !n.read).length);
  let unreadSupportCount = $derived(Number(store.me?.unread_support || 0));
  let unreadCount = $derived(unreadNotifCount + unreadSupportCount);

  onMount(() => {
    ensureBoot();
  });

  $effect(() => {
    const t = tabForPath(route.path);
    const paramId = route.params?.id || '';
    if (typeof document !== 'undefined') {
      document.title = `${PATH_TITLES[route.path] || TAB_TITLES[t] || t} — Airsailer`;
    }
    untrack(() => {
      store.tab = t;
      loadTab(t, false, paramId);
    });
  });

  async function openNotification(n) {
    if (!n.read) {
      store.data.notifications = store.data.notifications.map(x => x.id === n.id ? { ...x, read: true } : x);
      api('POST', `/api/v1/notifications/${encodeURIComponent(n.id)}/read`).catch(() => {});
    }
    if (n.kind === 'support') {
      document.getElementById('as-notif-pop')?.hidePopover?.();
      goto('/support');
    }
  }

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
        onclick={toggleSidebarCollapsed}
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
      <nav aria-label="breadcrumb" style="flex: 1; min-width: 0; overflow: hidden">
        <ol class="breadcrumb">
          <li>{activeProjObj?.name || 'Airsailer'}</li>
          <li class="breadcrumb-sep" aria-hidden="true">/</li>
          <li aria-current="page">{currentTitle}</li>
        </ol>
      </nav>

      <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center; flex-wrap: nowrap; flex-shrink: 0">
        <button
          class="button button-ghost button-icon"
          type="button"
          onclick={toggleTheme}
          aria-label={store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {#if store.theme === 'dark'}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
          {:else}
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
          {/if}
        </button>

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
          style="width: min(19rem, calc(100vw - 1rem)); min-width: 0; max-height: 22rem; overflow-y: auto; padding: 0.5rem"
          ontoggle={on_menu_toggle}
          onkeydown={menu_keydown}
        >
          <div class="cluster" style="justify-content: space-between; padding: 0.25rem 0.375rem">
            <strong style="font-size: var(--text-sm)">Alerts &amp; Notifications</strong>
            {#if unreadNotifCount > 0}
              <button class="button button-ghost button-sm" type="button" onclick={markAllNotificationsRead}>Mark all read</button>
            {/if}
          </div>
          <hr class="menu-sep" />
          {#if unreadSupportCount > 0}
            <button
              type="button"
              class="menu-item"
              style="width: 100%; justify-content: space-between; margin-bottom: 0.25rem"
              onclick={() => { document.getElementById('as-notif-pop')?.hidePopover?.(); goto('/support'); }}
            >
              <span>Unread Support Tickets</span>
              <span class="badge badge-destructive">{unreadSupportCount}</span>
            </button>
            <hr class="menu-sep" />
          {/if}
          {#each store.data.notifications as n (n.id)}
            <button
              type="button"
              style="display: block; width: 100%; text-align: left; background: none; border: 0; cursor: pointer; padding: 0.375rem; border-radius: var(--radius-sm); opacity: {n.read ? 0.65 : 1}"
              onclick={() => openNotification(n)}
            >
              <div class="cluster" style="justify-content: space-between; gap: 0.375rem">
                <div style="font-size: var(--text-xs); font-weight: 600">{n.title}</div>
                <span class="badge badge-outline" style="font-size: 0.62rem">{n.kind}</span>
              </div>
              <div class="as-muted" style="font-size: var(--text-xs)">{n.body}</div>
            </button>
          {:else}
            <div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>
          {/each}
        </div>

        <button class="button button-ghost button-icon" type="button" aria-label="Refresh" onclick={() => loadTab(currentTab, true, route.params?.id || '')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/></svg>
        </button>
      </div>
    </header>

    <div class="shell-body">
      <div class="stack" style="--stack-gap: 1rem">
        {#if store.me?.acting_as_user_id}
          <div class="alert" role="status">
            <div class="cluster" style="justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap">
              <div>
                <div class="alert-title">Viewing Customer Account: {store.me.acting_as_email}</div>
                <div class="alert-description">Cloud resources and projects are scoped to this customer. All actions are audited under your staff account.</div>
              </div>
              <button class="button button-outline button-sm" type="button" onclick={async () => { try { await exitActAs(); goto(isAdmin() ? '/admin/users' : '/support'); } catch (err) { notify(err.message, true); } }}>Exit Account View</button>
            </div>
          </div>
        {/if}
        {#if store.me?.tether_bootstrap_warning}
          <div class="alert" role="alert">
            <div class="alert-title">Bootstrap Mode — No Tether Device Enrolled</div>
            <div class="alert-description">
              Direct Web UI login is temporarily allowed for super_admin only. Enroll your workstation under
              <a class="button button-link button-sm" href="/admin/tether">Users &amp; Access → Tether</a>
              to automatically lock all admin and staff logins to airsailer-tether mTLS.
            </div>
          </div>
        {/if}

        {@render content?.()}
      </div>
    </div>
  </div>
</div>

{#if store.toast}
  <div class="toast" role={store.toast.isErr ? 'alert' : 'status'} style={store.toast.isErr ? 'border: 1px solid var(--destructive); color: var(--destructive)' : ''}>
    <span>{store.toast.msg}</span>
    <button class="button button-ghost button-sm" type="button" onclick={clearToast} aria-label="Dismiss">✕</button>
  </div>
{/if}

<Dialog
  open={Boolean(store.confirm)}
  title={store.confirm?.title || ''}
  description={store.confirm?.desc || ''}
  maxWidth="28rem"
  onclose={closeConfirm}
>
  <div class="dialog-footer">
    <button class="button button-outline" type="button" onclick={closeConfirm}>Cancel</button>
    <button class="button button-destructive" type="button" onclick={runConfirm}>{store.confirm?.confirmLabel || 'Confirm'}</button>
  </div>
</Dialog>

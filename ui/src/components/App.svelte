<script>
  import { onMount } from 'svelte';
  import {
    store, api, boot, loadTab, logout, setToken, toggleTheme,
    isAdmin, isStaff, notify, clearToast, closeConfirm, initials
  } from './store.svelte';
  import { on_menu_toggle, menu_keydown, choose_item, tip_enter, tip_leave, hide_on_escape } from './ui/Place.svelte';

  import NodesView from './views/NodesView.svelte';
  import TemplatesView from './views/TemplatesView.svelte';
  import PlansView from './views/PlansView.svelte';
  import AdminDnsView from './views/AdminDnsView.svelte';
  import AdminOpsView from './views/AdminOpsView.svelte';
  import ServersView from './views/ServersView.svelte';
  import DnsView from './views/DnsView.svelte';
  import AppsView from './views/AppsView.svelte';
  import ServicesView from './views/ServicesView.svelte';
  import CertsView from './views/CertsView.svelte';
  import SupportView from './views/SupportView.svelte';
  import TetherView from './views/TetherView.svelte';
  import OrgsView from './views/OrgsView.svelte';
  import UsersView from './views/UsersView.svelte';
  import AuditView from './views/AuditView.svelte';
  import ProfileView from './views/ProfileView.svelte';

  // Login & TOTP local state
  let loginEmail = $state('');
  let loginPassword = $state('');
  let loginRemember = $state(false);
  let loginBusy = $state(false);
  let totpInput = $state('');
  let totpBusy = $state(false);

  // Collapsed sidebar tooltip ref
  let rail_tip = $state(null);
  let rail_label = $state('');

  // Workspace / Project Switcher Popover state
  let wsSearch = $state('');
  let wsOrgDrill = $state(''); // '' = overview, 'personal' or org.id = filtered
  let showNewProj = $state(false);
  let newProjName = $state('');
  let newProjAcc = $state('');
  let renameProjTarget = $state(null);
  let renameProjVal = $state('');
  let showNewOrg = $state(false);
  let newOrgName = $state('');

  onMount(() => {
    boot();
  });

  function rail_enter(event, label, wait) {
    if (!rail_tip || !store.sidebarCollapsed) return;
    if (window.matchMedia('(max-width: 40rem)').matches) return;
    rail_label = label;
    tip_enter(event, rail_tip, wait);
  }

  function rail_leave(event, wait) {
    if (!rail_tip) return;
    tip_leave(event, rail_tip, wait);
  }

  function hide_rail() {
    rail_tip?.hidePopover?.();
  }

  async function doLogin(e) {
    e.preventDefault();
    loginBusy = true;
    store.loginError = '';
    try {
      const r = await api('POST', '/api/v1/auth/login', {
        email: loginEmail.trim(),
        password: loginPassword,
        remember_me: Boolean(loginRemember)
      });
      setToken(r.token, loginRemember);
      loginPassword = '';
      if (r.totp_required) {
        store.screen = 'totp';
        return;
      }
      await boot();
    } catch (err) {
      store.loginError = err.message || 'Sign in failed';
    } finally {
      loginBusy = false;
    }
  }

  async function doTotpVerify(e) {
    e.preventDefault();
    totpBusy = true;
    store.totpError = '';
    try {
      const r = await api('POST', '/api/v1/auth/totp/verify', { code: totpInput.trim() });
      if (r.token) setToken(r.token, store.rememberMe);
      totpInput = '';
      await boot();
    } catch (err) {
      store.totpError = err.message || 'Invalid code';
    } finally {
      totpBusy = false;
    }
  }

  // Active project & adaptive org/project grouping
  let activeProjObj = $derived(store.projects.find(p => p.id === store.activeProject) || store.projects[0] || null);
  let orgAccountIds = $derived(new Set(store.orgs.map(o => o.account_id || o.id)));
  let personalProjects = $derived(store.projects.filter(p => !orgAccountIds.has(p.account_id)));
  let totalWsItems = $derived(store.projects.length + store.orgs.length);
  let useOrgDrilldown = $derived(totalWsItems > 12);
  let showWsSearch = $derived(store.projects.length > 10 || store.orgs.length > 10);

  function filterBySearch(list, getName) {
    const q = wsSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(x => String(getName(x) || '').toLowerCase().includes(q));
  }

  function pickProject(event, pid) {
    store.activeProject = pid;
    choose_item(event);
    loadTab(store.tab);
  }

  function openRenameProject(event, proj) {
    event.stopPropagation();
    renameProjTarget = proj;
    renameProjVal = proj.name;
    document.getElementById('as-workspace-menu')?.hidePopover?.();
  }

  async function submitRenameProject(e) {
    e.preventDefault();
    if (!renameProjTarget) return;
    try {
      await api('PATCH', `/api/v1/projects/${encodeURIComponent(renameProjTarget.id)}`, {
        name: renameProjVal.trim()
      });
      renameProjTarget = null;
      notify('Project renamed');
      await boot();
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function submitNewProject(e) {
    e.preventDefault();
    const payload = { name: newProjName.trim() };
    if (newProjAcc) payload.account_id = newProjAcc;
    try {
      const r = await api('POST', '/api/v1/projects', payload);
      showNewProj = false;
      newProjName = '';
      newProjAcc = '';
      store.activeProject = r.id;
      notify(`Project '${r.name}' created`);
      await boot();
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function submitNewOrg(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/orgs', { name: newOrgName.trim() });
      showNewOrg = false;
      newOrgName = '';
      notify(`Organization '${r.name}' created`);
      await boot();
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function markAllNotificationsRead() {
    try {
      await api('POST', '/api/v1/notifications/read-all');
      store.data.notifications = store.data.notifications.map(n => ({ ...n, read_at: Date.now() }));
    } catch (err) {
      notify(err.message, true);
    }
  }

  let unreadCount = $derived(store.data.notifications.filter(n => !n.read_at).length);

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

  async function runConfirm() {
    const fn = store.confirm?.onConfirm;
    closeConfirm();
    if (typeof fn === 'function') await fn();
  }
</script>

{#snippet chevrons()}
  <svg class="sidebar-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="m7 15 5 5 5-5"></path>
    <path d="m7 9 5-5 5 5"></path>
  </svg>
{/snippet}

{#snippet navBtn(id, label, iconSvg)}
  <button
    class="sidebar-link"
    type="button"
    data-active={store.tab === id ? '' : undefined}
    aria-label={store.sidebarCollapsed ? label : undefined}
    data-tip={label}
    onclick={() => { hide_rail(); loadTab(id); }}
    onmouseenter={(e) => rail_enter(e, label)}
    onmouseleave={(e) => rail_leave(e)}
    onfocus={(e) => rail_enter(e, label, 0)}
    onblur={(e) => rail_leave(e, 0)}
    onkeydown={(e) => hide_on_escape(e, rail_tip)}
  >
    {@html iconSvg}
    <span>{label}</span>
  </button>
{/snippet}

{#if store.screen === 'boot'}
  <div class="login" data-surface="page">
    <div class="login-inner"><div class="card"><div class="card-content as-muted">Loading Airsailer…</div></div></div>
  </div>

{:else if store.screen === 'login'}
  <div class="login" data-surface="page">
    <div class="login-inner">
      <div class="card">
        <div class="card-header">
          <div class="cluster" style="--cluster-gap: 0.625rem">
            <span class="login-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"/><path d="M5 17 12 4l7 13H5Z"/></svg>
            </span>
            <div class="stack" style="--stack-gap: 0.125rem">
              <div class="card-title">Airsailer</div>
              <div class="card-description">Cloud Control Plane</div>
            </div>
          </div>
        </div>
        <div class="card-content">
          {#if store.loginError}
            <div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem">
              <div class="alert-title">Sign in failed</div>
              <div class="alert-description">{store.loginError}</div>
            </div>
          {/if}
          <form onsubmit={doLogin}>
            <div class="field-group">
              <div class="field">
                <label class="label" for="em">Email</label>
                <input class="input" id="em" type="email" bind:value={loginEmail} placeholder="you@example.com" autocomplete="username" required />
              </div>
              <div class="field">
                <label class="label" for="pw">Password</label>
                <input class="input" id="pw" type="password" bind:value={loginPassword} placeholder="••••••••••••" autocomplete="current-password" required />
              </div>
              <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer; font-size: var(--text-sm)">
                <input type="checkbox" class="checkbox" id="rem" bind:checked={loginRemember} />
                <span>Remember me for 30 days</span>
              </label>
              <div class="field">
                <button class="button" type="submit" disabled={loginBusy}>{loginBusy ? 'Signing in…' : 'Sign In'}</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

{:else if store.screen === 'totp'}
  <div class="login" data-surface="page">
    <div class="login-inner">
      <div class="card">
        <div class="card-header">
          <div class="card-title">Two-Factor Verification</div>
          <div class="card-description">Enter the 6-digit TOTP code from your authenticator app</div>
        </div>
        <div class="card-content">
          {#if store.totpError}
            <div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem">
              <div class="alert-title">Verification failed</div>
              <div class="alert-description">{store.totpError}</div>
            </div>
          {/if}
          <form onsubmit={doTotpVerify}>
            <div class="field-group">
              <div class="field">
                <label class="label" for="tc">Authentication Code</label>
                <input class="input as-mono" id="tc" bind:value={totpInput} placeholder="123456" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required />
              </div>
              <div class="cluster" style="--cluster-gap: 0.5rem">
                <button class="button" type="submit" disabled={totpBusy}>{totpBusy ? 'Verifying…' : 'Verify'}</button>
                <button class="button button-outline" type="button" onclick={logout}>Back to Login</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

{:else}
  <div class="shell" data-open={store.sidebarOpen ? 'true' : undefined} data-collapsed={store.sidebarCollapsed ? 'true' : undefined}>
    <button class="shell-backdrop" type="button" tabindex="-1" onclick={() => { store.sidebarOpen = false; }} aria-label="Close menu"></button>

    <aside class="sidebar" id="as-sidebar">
      <div class="sidebar-header">
        <button
          class="sidebar-link"
          type="button"
          popovertarget="as-workspace-menu"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-label={store.sidebarCollapsed ? (activeProjObj?.name || 'Airsailer') : undefined}
          data-tip={activeProjObj?.name || 'Airsailer'}
          onclick={hide_rail}
          onmouseenter={(e) => rail_enter(e, activeProjObj?.name || 'Airsailer')}
          onmouseleave={(e) => rail_leave(e)}
          onfocus={(e) => rail_enter(e, activeProjObj?.name || 'Airsailer', 0)}
          onblur={(e) => rail_leave(e, 0)}
          onkeydown={(e) => hide_on_escape(e, rail_tip)}
        >
          <span class="login-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"/><path d="M5 17 12 4l7 13H5Z"/></svg>
          </span>
          <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left">
            <span style="font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">Airsailer</span>
            <span style="font-size: var(--text-xs); color: var(--muted-foreground); overflow: hidden; text-overflow: ellipsis; white-space: nowrap">
              {activeProjObj?.name || 'Default'}
            </span>
          </span>
          {@render chevrons()}
        </button>

        <div
          id="as-workspace-menu"
          popover
          class="menu"
          role="menu"
          tabindex="-1"
          data-side="end"
          data-align="start"
          style="min-width: 17rem; max-height: 26rem; overflow-y: auto"
          ontoggle={on_menu_toggle}
          onkeydown={menu_keydown}
        >
          {#if showWsSearch}
            <div style="padding: 0.375rem">
              <input class="input" type="search" placeholder="Filter projects / orgs…" bind:value={wsSearch} />
            </div>
          {/if}

          {#if useOrgDrilldown && !wsOrgDrill}
            <div class="menu-label">Workspaces</div>
            <button class="menu-item" type="button" role="menuitem" onclick={() => { wsOrgDrill = 'personal'; }}>
              Personal ({personalProjects.length})
            </button>
            {#each filterBySearch(store.orgs, o => o.name) as org (org.id)}
              <button class="menu-item" type="button" role="menuitem" onclick={() => { wsOrgDrill = org.account_id || org.id; }}>
                {org.name} ({store.projects.filter(p => p.account_id === (org.account_id || org.id)).length})
              </button>
            {/each}
          {:else}
            {#if useOrgDrilldown && wsOrgDrill}
              <button class="menu-item" type="button" role="menuitem" onclick={() => { wsOrgDrill = ''; }}>
                ← All Workspaces
              </button>
              <hr class="menu-sep" />
            {/if}

            {#if !wsOrgDrill || wsOrgDrill === 'personal'}
              <div class="menu-label">Personal Projects</div>
              {#each filterBySearch(personalProjects, p => p.name) as p (p.id)}
                <div class="cluster" style="--cluster-gap: 0.25rem; align-items: center; padding-right: 0.25rem">
                  <button class="menu-item" style="flex: 1" type="button" role="menuitem" onclick={(e) => pickProject(e, p.id)}>
                    <span style="flex: 1; text-align: left">{p.name}{p.id === store.activeProject ? ' ✓' : ''}</span>
                  </button>
                  <button class="button button-ghost button-icon button-sm" type="button" title="Rename project" aria-label={`Rename ${p.name}`} onclick={(e) => openRenameProject(e, p)}>✎</button>
                </div>
              {/each}
            {/if}

            {#each store.orgs as org (org.id)}
              {@const accId = org.account_id || org.id}
              {#if !wsOrgDrill || wsOrgDrill === accId}
                {@const orgProjs = filterBySearch(store.projects.filter(p => p.account_id === accId), p => p.name)}
                <div class="menu-label">{org.name}</div>
                {#each orgProjs as p (p.id)}
                  <div class="cluster" style="--cluster-gap: 0.25rem; align-items: center; padding-right: 0.25rem">
                    <button class="menu-item" style="flex: 1" type="button" role="menuitem" onclick={(e) => pickProject(e, p.id)}>
                      <span style="flex: 1; text-align: left">{p.name}{p.id === store.activeProject ? ' ✓' : ''}</span>
                    </button>
                    <button class="button button-ghost button-icon button-sm" type="button" title="Rename project" aria-label={`Rename ${p.name}`} onclick={(e) => openRenameProject(e, p)}>✎</button>
                  </div>
                {:else}
                  <div class="as-muted" style="padding: 0.25rem 0.5rem; font-size: var(--text-xs)">No projects yet</div>
                {/each}
              {/if}
            {/each}
          {/if}

          <hr class="menu-sep" />
          <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); showNewProj = true; }}>
            + New Project
          </button>
          <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); showNewOrg = true; }}>
            + New Organization
          </button>
        </div>
      </div>

      <div class="sidebar-content">
        {#if isAdmin()}
          <div class="sidebar-group">
            <div class="sidebar-label">Platform Admin</div>
            <nav class="sidebar-menu" aria-label="Platform Admin">
              {@render navBtn('nodes', 'Nodes & Telemetry', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/></svg>')}
              {@render navBtn('templates', 'OS Templates', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>')}
              {@render navBtn('plans', 'Plans & Pricing', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>')}
              {@render navBtn('admin_dns', 'DNS Service', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>')}
              {@render navBtn('admin_ops', 'Email & Support', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>')}
            </nav>
          </div>
        {/if}

        <div class="sidebar-group">
          <div class="sidebar-label">Infrastructure</div>
          <nav class="sidebar-menu" aria-label="Infrastructure">
            {@render navBtn('computing', 'Cloud Servers', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>')}
            {#if store.features.dns_enabled || isAdmin()}
              {@render navBtn('dns', 'DNS', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>')}
            {/if}
          </nav>
        </div>

        <div class="sidebar-group">
          <div class="sidebar-label">Platform</div>
          <nav class="sidebar-menu" aria-label="Platform">
            {@render navBtn('applications', 'Applications', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>')}
            {@render navBtn('databases', 'Databases', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>')}
            {@render navBtn('cache', 'Cache & Events', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>')}
            {@render navBtn('storage', 'Object Storage', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>')}
            {@render navBtn('certificates', 'Certificates', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>')}
          </nav>
        </div>

        <div class="sidebar-group">
          <div class="sidebar-label">Access & System</div>
          <nav class="sidebar-menu" aria-label="Access and System">
            {#if store.features.support_enabled || isStaff()}
              {@render navBtn('support', 'Support', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>')}
            {/if}
            {@render navBtn('orgs', 'Organizations', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>')}
            {#if isAdmin()}
              {@render navBtn('tether', 'Tether', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>')}
              {@render navBtn('users', 'Users', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>')}
              {@render navBtn('audit', 'Audit Log', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>')}
            {/if}
          </nav>
        </div>
      </div>

      <div class="sidebar-footer">
        <button
          class="sidebar-link"
          type="button"
          popovertarget="as-user-menu"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-label={store.sidebarCollapsed ? (store.me?.email || 'Account') : undefined}
          data-tip={store.me?.email || 'Account'}
          onclick={hide_rail}
          onmouseenter={(e) => rail_enter(e, store.me?.email || 'Account')}
          onmouseleave={(e) => rail_leave(e)}
          onfocus={(e) => rail_enter(e, store.me?.email || 'Account', 0)}
          onblur={(e) => rail_leave(e, 0)}
          onkeydown={(e) => hide_on_escape(e, rail_tip)}
        >
          <span class="avatar">{initials(store.me?.email)}</span>
          <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left">
            <span style="font-size: var(--text-sm); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">{store.me?.email || ''}</span>
            <span style="font-size: var(--text-xs); color: var(--muted-foreground)">{store.me?.role || 'user'}</span>
          </span>
          {@render chevrons()}
        </button>

        <div
          id="as-user-menu"
          popover
          class="menu"
          role="menu"
          tabindex="-1"
          data-side="end"
          data-align="end"
          style="min-width: 15rem"
          ontoggle={on_menu_toggle}
          onkeydown={menu_keydown}
        >
          <div class="cluster" style="--cluster-gap: 0.5rem; padding: 0.375rem 0.5rem">
            <span class="avatar">{initials(store.me?.email)}</span>
            <span class="stack" style="--stack-gap: 0; min-width: 0">
              <span style="font-size: var(--text-sm); font-weight: 500">{store.me?.email}</span>
              <span style="font-size: var(--text-xs); color: var(--muted-foreground)">{store.me?.role}{store.me?.totp_enabled ? ' · 2FA On' : ''}</span>
            </span>
          </div>
          <hr class="menu-sep" />
          <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); loadTab('profile'); }}>
            Profile & Security
          </button>
          <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); toggleTheme(); }}>
            Switch to {store.theme === 'dark' ? 'Light' : 'Dark'} Theme
          </button>
          <hr class="menu-sep" />
          <button class="menu-item" type="button" role="menuitem" data-variant="destructive" onclick={(e) => { choose_item(e); logout(); }}>
            Sign Out
          </button>
        </div>
      </div>
    </aside>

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
            <li aria-current="page">{TAB_TITLES[store.tab] || store.tab}</li>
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
              <div style="padding: 0.375rem; border-radius: var(--radius-sm); opacity: {n.read_at ? 0.65 : 1}">
                <div style="font-size: var(--text-xs); font-weight: 600">{n.title}</div>
                <div class="as-muted" style="font-size: var(--text-xs)">{n.body}</div>
              </div>
            {:else}
              <div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>
            {/each}
          </div>

          <button class="button button-ghost button-icon" type="button" aria-label="Refresh" onclick={() => loadTab(store.tab)}>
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
                <button class="button button-link button-sm" type="button" onclick={() => loadTab('tether')}>Access &amp; System → Tether</button>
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

          {#if store.tab === 'nodes'}
            <NodesView />
          {:else if store.tab === 'templates'}
            <TemplatesView />
          {:else if store.tab === 'plans'}
            <PlansView />
          {:else if store.tab === 'admin_dns'}
            <AdminDnsView />
          {:else if store.tab === 'admin_ops'}
            <AdminOpsView />
          {:else if store.tab === 'computing'}
            <ServersView />
          {:else if store.tab === 'dns'}
            <DnsView />
          {:else if store.tab === 'applications'}
            <AppsView />
          {:else if store.tab === 'databases' || store.tab === 'cache' || store.tab === 'storage'}
            <ServicesView kind={store.tab} />
          {:else if store.tab === 'certificates'}
            <CertsView />
          {:else if store.tab === 'support'}
            <SupportView />
          {:else if store.tab === 'tether'}
            <TetherView />
          {:else if store.tab === 'orgs'}
            <OrgsView />
          {:else if store.tab === 'users'}
            <UsersView />
          {:else if store.tab === 'audit'}
            <AuditView />
          {:else if store.tab === 'profile'}
            <ProfileView />
          {/if}
        </div>
      </div>
    </div>

    <div id="as-rail-tip" bind:this={rail_tip} popover="manual" class="tooltip" data-side="end" data-align="middle">{rail_label}</div>
  </div>
{/if}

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

{#if showNewProj}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Project">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">New Project</div></div>
      <div class="card-content">
        <form onsubmit={submitNewProject}>
          <div class="field-group">
            <div class="field"><label class="label" for="np_n">Project Name</label><input class="input" id="np_n" bind:value={newProjName} placeholder="production" required /></div>
            {#if store.orgs.length > 0}
              <div class="field">
                <label class="label" for="np_acc">Workspace</label>
                <select class="select" id="np_acc" bind:value={newProjAcc}>
                  <option value="">Personal Account</option>
                  {#each store.orgs as o (o.id)}
                    <option value={o.account_id || o.id}>{o.name}</option>
                  {/each}
                </select>
              </div>
            {/if}
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showNewProj = false; }}>Cancel</button>
              <button class="button" type="submit">Create Project</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

{#if renameProjTarget}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Rename Project">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Rename Project</div></div>
      <div class="card-content">
        <form onsubmit={submitRenameProject}>
          <div class="field-group">
            <div class="field"><label class="label" for="rp_n">New Project Name</label><input class="input" id="rp_n" bind:value={renameProjVal} required /></div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { renameProjTarget = null; }}>Cancel</button>
              <button class="button" type="submit">Save Name</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

{#if showNewOrg}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Organization">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">New Organization</div></div>
      <div class="card-content">
        <form onsubmit={submitNewOrg}>
          <div class="field-group">
            <div class="field"><label class="label" for="no_n">Organization Name</label><input class="input" id="no_n" bind:value={newOrgName} placeholder="Acme Cloud" required /></div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showNewOrg = false; }}>Cancel</button>
              <button class="button" type="submit">Create Organization</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<script>
  import { route } from 'alumna';
  import {
    store, api, boot, loadTab, logout, toggleTheme,
    isAdmin, isStaff, notify, initials, tabForPath
  } from './store.svelte';
  import { on_menu_toggle, menu_keydown, choose_item, tip_enter, tip_leave, hide_on_escape } from './ui/Place.svelte';

  let rail_tip = $state(null);
  let rail_label = $state('');

  // Workspace / Project Switcher Popover state
  let wsSearch = $state('');
  let wsOrgDrill = $state('');
  let showNewProj = $state(false);
  let newProjName = $state('');
  let newProjAcc = $state('');
  let renameProjTarget = $state(null);
  let renameProjVal = $state('');
  let showNewOrg = $state(false);
  let newOrgName = $state('');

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

  let activeProjObj = $derived(store.projects.find(p => p.id === store.activeProject) || store.projects[0] || null);
  let personalProjects = $derived(store.projects.filter(p => !store.orgs.some(o => (o.account_id || o.id) === p.account_id)));
  let totalWsItems = $derived(store.projects.length + store.orgs.length);
  let showWsSearch = $derived(totalWsItems >= 8);
  let useOrgDrilldown = $derived(store.orgs.length >= 2 && totalWsItems >= 10);

  function filterBySearch(list, getName) {
    const q = wsSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(x => String(getName(x) || '').toLowerCase().includes(q));
  }

  async function pickProject(e, pid) {
    choose_item(e);
    store.activeProject = pid;
    await loadTab(tabForPath(route.path));
  }

  function openRenameProject(e, proj) {
    choose_item(e);
    renameProjTarget = proj;
    renameProjVal = proj.name;
  }

  async function submitRenameProject(e) {
    e.preventDefault();
    if (!renameProjTarget) return;
    try {
      const updated = await api('PATCH', `/api/v1/projects/${encodeURIComponent(renameProjTarget.id)}`, { name: renameProjVal.trim() });
      store.projects = store.projects.map(p => p.id === updated.id ? updated : p);
      renameProjTarget = null;
      notify(`Project renamed to '${updated.name}'`);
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
</script>

{#snippet chevrons()}
  <svg class="sidebar-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="m7 15 5 5 5-5"></path>
    <path d="m7 9 5-5 5 5"></path>
  </svg>
{/snippet}

{#snippet navLink(href, label, iconSvg)}
  <a
    class="sidebar-link"
    {href}
    data-active={route.path === href ? '' : undefined}
    aria-current={route.path === href ? 'page' : undefined}
    aria-label={store.sidebarCollapsed ? label : undefined}
    data-tip={label}
    onclick={() => { hide_rail(); store.sidebarOpen = false; }}
    onmouseenter={(e) => rail_enter(e, label)}
    onmouseleave={(e) => rail_leave(e)}
    onfocus={(e) => rail_enter(e, label, 0)}
    onblur={(e) => rail_leave(e, 0)}
    onkeydown={(e) => hide_on_escape(e, rail_tip)}
  >
    {@html iconSvg}
    <span>{label}</span>
  </a>
{/snippet}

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
          {@render navLink('/nodes', 'Nodes & Telemetry', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/></svg>')}
          {@render navLink('/admin/templates', 'OS Templates', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>')}
          {@render navLink('/admin/plans', 'Plans & Pricing', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>')}
          {@render navLink('/admin/dns', 'DNS Service', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>')}
          {@render navLink('/admin/ops', 'Email & Support', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>')}
        </nav>
      </div>
    {/if}

    <div class="sidebar-group">
      <div class="sidebar-label">Infrastructure</div>
      <nav class="sidebar-menu" aria-label="Infrastructure">
        {@render navLink('/servers', 'Cloud Servers', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>')}
        {#if store.features.dns_enabled || isAdmin()}
          {@render navLink('/dns', 'DNS', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>')}
        {/if}
      </nav>
    </div>

    <div class="sidebar-group">
      <div class="sidebar-label">Platform</div>
      <nav class="sidebar-menu" aria-label="Platform">
        {@render navLink('/apps', 'Applications', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>')}
        {@render navLink('/databases', 'Databases', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>')}
        {@render navLink('/cache', 'Cache & Events', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>')}
        {@render navLink('/storage', 'Object Storage', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>')}
        {@render navLink('/certificates', 'Certificates', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>')}
      </nav>
    </div>

    <div class="sidebar-group">
      <div class="sidebar-label">Access & System</div>
      <nav class="sidebar-menu" aria-label="Access and System">
        {#if store.features.support_enabled || isStaff()}
          {@render navLink('/support', 'Support', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>')}
        {/if}
        {@render navLink('/orgs', 'Organizations', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>')}
        {#if isAdmin()}
          {@render navLink('/admin/tether', 'Tether', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>')}
          {@render navLink('/admin/users', 'Users', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>')}
          {@render navLink('/admin/audit', 'Audit Log', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>')}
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
      <a class="menu-item" href="/profile" role="menuitem" onclick={choose_item}>
        Profile &amp; Security
      </a>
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

<div id="as-rail-tip" bind:this={rail_tip} popover="manual" class="tooltip" data-side="end" data-align="middle">{rail_label}</div>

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

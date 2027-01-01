<script>
  import { store, api, notify, openConfirm, loadTab, copyText } from '../store.svelte';
  import { on_menu_toggle, menu_keydown, choose_item } from '../ui/Place.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import WizardStepper from '../WizardStepper.svelte';
  import LiveOperationStepper from '../LiveOperationStepper.svelte';

  let showCreate = $state(false);
  let createMode = $state('managed'); // 'managed' | 'proxy'
  let maName = $state('');
  let maPreset = $state('wordpress');
  let maCluster = $state('');
  let maInstances = $state(1);
  let maDomain = $state('');
  let maTls = $state('letsencrypt');
  let maVcpus = $state(2);
  let maRam = $state(2048);
  let maDisk = $state(20);
  let maJob = $state(null);
  let maBusy = $state(false);
  // 4-Step Git App Onboarding Wizard
  let showGitWizard = $state(false);
  let gitStep = $state(0);
  let gName = $state('');
  let gRepo = $state('');
  let gBranch = $state('main');
  let gRuntime = $state('rails');
  let gDomain = $state('');
  let gTls = $state('letsencrypt');
  let gInstances = $state(1);
  let gPort = $state(3000);
  let gRam = $state(1024);
  let gDisk = $state(20);
  let gitJob = $state(null);
  let gitResult = $state(null);

  // Classical Backup Migration modal
  let showMigrate = $state(false);
  let mServerId = $state('');
  let mFilesUrl = $state('');
  let mDbUrl = $state('');
  let migrateJob = $state(null);
  let pName = $state('');
  let pProtocol = $state('https'); // 'https' | 'http' | 'tcp'
  let pTlsMode = $state('letsencrypt'); // 'letsencrypt' | 'self_signed' | 'custom_origin'
  let pVis = $state('public');
  let pDomains = $state('');
  let pListenPort = $state(443);
  let pSelectedServers = $state([]);
  let pBackendPort = $state(8080);
  let pManualIp = $state('');
  let pCertPem = $state('');
  let pKeyPem = $state('');

  // External DNS Recommendations modal
  let dnsRecs = $state(null);

  function fmtDomains(raw) {
    try {
      const arr = JSON.parse(raw || '[]');
      if (Array.isArray(arr) && arr.length) return arr.join(', ');
    } catch {}
    return raw && raw !== '[]' ? raw : '—';
  }

  let projectProxies = $derived(
    store.activeProject
      ? store.data.applications.filter(p => p.project_id === store.activeProject)
      : store.data.applications
  );

  let projectServers = $derived(
    (store.activeProject
      ? store.data.computing.filter(c => c.project_id === store.activeProject)
      : store.data.computing
    ).filter(c => c.primary_ip)
  );

  function toggleServer(id) {
    if (pSelectedServers.includes(id)) {
      pSelectedServers = pSelectedServers.filter(x => x !== id);
    } else {
      pSelectedServers = [...pSelectedServers, id];
    }
  }

  async function ensureServersLoaded() {
    if (store.data.computing.length) return;
    try {
      const pid = store.activeProject ? '?project_id=' + encodeURIComponent(store.activeProject) : '';
      const rows = await api('GET', '/api/v1/containers' + pid);
      store.data.computing = rows || [];
    } catch {}
  }

  function openCreate() {
    createMode = 'managed';
    maName = '';
    maPreset = 'wordpress';
    maCluster = store.data.clusters[0]?.id || '';
    maInstances = 1;
    maDomain = '';
    maTls = 'letsencrypt';
    maVcpus = 2;
    maRam = 2048;
    maDisk = 20;
    maJob = null;
    pName = '';
    pProtocol = 'https';
    pTlsMode = 'letsencrypt';
    pVis = 'public';
    pDomains = '';
    pListenPort = 443;
    pSelectedServers = projectServers.length === 1 ? [projectServers[0].id] : [];
    pBackendPort = 8080;
    pManualIp = '';
    pCertPem = '';
    pKeyPem = '';
    showCreate = true;
    ensureServersLoaded();
    if (!store.data.clusters.length) {
      api('GET', '/api/v1/clusters').then(r => {
        store.data.clusters = r || [];
        if (!maCluster && store.data.clusters[0]) maCluster = store.data.clusters[0].id;
      }).catch(() => {});
    }
  }

  async function submitManagedApp(e) {
    e.preventDefault();
    maBusy = true;
    maJob = null;
    try {
      const r = await api('POST', '/api/v1/apps/create-managed', {
        project_id: store.activeProject,
        cluster_id: maCluster,
        name: maName.trim(),
        preset: maPreset,
        instances: Number(maInstances),
        domain: maDomain.trim(),
        tls_mode: maDomain.trim() ? maTls : 'none',
        vcpus: Number(maVcpus),
        ram_mb: Number(maRam),
        disk_gb: Number(maDisk)
      });
      if (r.job_id) {
        maJob = await api('GET', `/api/v1/jobs/${encodeURIComponent(r.job_id)}`);
      }
      notify(`Managed ${maPreset} app '${maName.trim()}' created`);
      await loadTab('applications', true);
      if (r.proxy_id) {
        await openDnsRecommendations(r.proxy_id);
      }
    } catch (err) {
      notify(err.message, true);
    } finally {
      maBusy = false;
    }
  }

  async function openDnsRecommendations(proxyId) {
    try {
      dnsRecs = await api('GET', `/api/v1/proxies/${encodeURIComponent(proxyId)}/dns-recommendations`);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function createProxy(e) {
    e.preventDefault();
    const isWeb = pProtocol === 'http' || pProtocol === 'https';
    const doms = isWeb ? pDomains.split(',').map(s => s.trim()).filter(Boolean) : [];
    const payload = {
      project_id: store.activeProject,
      name: pName.trim(),
      kind: pProtocol,
      visibility: pVis,
      listen_port: pProtocol === 'https' ? 443 : pProtocol === 'http' ? 80 : Number(pListenPort),
      domains_json: JSON.stringify(doms),
      target_port: Number(pBackendPort)
    };
    if (pSelectedServers.length > 0) {
      payload.container_ids = pSelectedServers;
    } else if (pManualIp.trim()) {
      payload.backends_json = JSON.stringify([{ ip: pManualIp.trim(), port: Number(pBackendPort) }]);
    } else {
      notify('Select at least one Cloud Server (or enter a custom upstream IP)', true);
      return;
    }
    if (pProtocol === 'https') {
      payload.tls_mode = pTlsMode;
      if (pTlsMode === 'custom_origin') {
        payload.cert_pem = pCertPem;
        payload.key_pem = pKeyPem;
      }
    }
    try {
      const created = await api('POST', '/api/v1/proxies', payload);
      showCreate = false;
      notify(`Application '${pName.trim()}' created`);
      await loadTab('applications', true);
      if (isWeb && created?.id) {
        const recs = await api('GET', `/api/v1/proxies/${encodeURIComponent(created.id)}/dns-recommendations`).catch(() => null);
        if (recs && !recs.managed_by_airsailer_dns && recs.records?.length) {
          dnsRecs = recs;
        }
      }
    } catch (err) {
      notify(err.message, true);
    }
  }

  function openGitWizard() {
    gitStep = 0;
    gName = '';
    gRepo = '';
    gBranch = 'main';
    gRuntime = 'rails';
    gDomain = '';
    gTls = 'letsencrypt';
    gInstances = 1;
    gPort = 3000;
    gRam = 1024;
    gDisk = 20;
    gitJob = null;
    gitResult = null;
    showGitWizard = true;
  }

  async function submitGitDeploy(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/apps/deploy-git', {
        project_id: store.activeProject,
        name: gName.trim(),
        repo_url: gRepo.trim(),
        branch: gBranch.trim() || 'main',
        runtime: gRuntime,
        domain: gDomain.trim(),
        tls_mode: gTls,
        instances: Number(gInstances),
        app_port: Number(gPort),
        ram_mb: Number(gRam),
        disk_gb: Number(gDisk)
      });
      gitResult = r;
      gitStep = 3;
      if (r.job_id) {
        gitJob = await api('GET', `/api/v1/jobs/${encodeURIComponent(r.job_id)}`).catch(() => null);
      }
      notify(`Git application '${gName.trim()}' deployed`);
      await loadTab('applications', true);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function submitBackupMigrate(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/apps/migrate-backup', {
        project_id: store.activeProject,
        container_id: mServerId,
        files_url: mFilesUrl.trim(),
        db_dump_url: mDbUrl.trim()
      });
      if (r.job_id) {
        migrateJob = await api('GET', `/api/v1/jobs/${encodeURIComponent(r.job_id)}`).catch(() => null);
      }
      notify('Backup migration pipeline completed');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteProxy(p) {
    openConfirm(
      `Delete application '${p.name}'?`,
      'Nginx routing rules for this application will be removed from all host nodes.',
      'Delete Application',
      async () => {
        try {
          await api('DELETE', `/api/v1/proxies/${encodeURIComponent(p.id)}`);
          notify(`Application '${p.name}' deleted`);
          await loadTab('applications', true);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Applications</h1>
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem">
    <button class="button button-outline button-sm" type="button" onclick={async () => { await ensureServersLoaded(); migrateJob = null; mServerId = projectServers[0]?.id || ''; mFilesUrl = ''; mDbUrl = ''; showMigrate = true; }}>Migrate Backup</button>
    <button class="button button-outline button-sm" type="button" onclick={openGitWizard}>Deploy Git App</button>
    <button class="button button-sm" type="button" onclick={openCreate}>+ New Application</button>
  </div>
</header>

<div class="card">
  <div class="card-header">
    <div class="card-title">Active Applications ({projectProxies.length})</div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Name</th><th>Protocol</th><th>Visibility</th><th>Port</th><th>Domains</th><th style="width: 4rem">Actions</th></tr></thead>
        <tbody>
          {#each projectProxies as p (p.id)}
            <tr>
              <td style="font-weight: 500">{p.name}</td>
              <td>
                <span class="badge badge-outline">
                  {p.kind === 'http' && p.certificate_id ? 'HTTPS' : String(p.kind || '').toUpperCase()}
                </span>
              </td>
              <td><span class="badge badge-secondary">{p.visibility}</span></td>
              <td class="as-mono">{p.listen_port}</td>
              <td class="as-mono" style="font-size: var(--text-xs)">{fmtDomains(p.domains_json)}</td>
              <td>
                <button
                  class="button button-ghost button-icon button-sm"
                  type="button"
                  popovertarget={`app-menu-${p.id}`}
                  aria-label={`Actions for ${p.name}`}
                >⋮</button>
                <div
                  id={`app-menu-${p.id}`}
                  popover
                  class="menu"
                  role="menu"
                  tabindex="-1"
                  data-side="bottom"
                  data-align="end"
                  ontoggle={on_menu_toggle}
                  onkeydown={menu_keydown}
                >
                  {#if p.kind === 'http'}
                    <button class="menu-item" type="button" role="menuitem" onclick={(e) => { choose_item(e); openDnsRecommendations(p.id); }}>
                      Recommended DNS Records
                    </button>
                  {/if}
                  <button class="menu-item" data-variant="destructive" type="button" role="menuitem" onclick={(e) => { choose_item(e); deleteProxy(p); }}>
                    Delete Application
                  </button>
                </div>
              </td>
            </tr>
          {:else}
            <tr><td colspan="6" class="as-muted">No applications in this project yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

<Dialog open={showGitWizard} title="Deploy Git Application" maxWidth="44rem" onclose={() => { showGitWizard = false; }}>
  <WizardStepper
    steps={['Repository', 'Compute', 'Ingress & TLS', 'Deploy']}
    active={gitStep}
    onselect={(idx) => { if (idx < 3) gitStep = idx; }}
  />
  <form onsubmit={submitGitDeploy}>
    <div class="field-group">
      {#if gitStep === 0}
        <div class="field"><label class="label" for="gw_n">Application Name</label><input class="input" id="gw_n" bind:value={gName} placeholder="my-rails-app" required /></div>
        <div class="field"><label class="label" for="gw_r">GitHub / GitLab Repository URL</label><input class="input as-mono" id="gw_r" bind:value={gRepo} placeholder="https://github.com/org/repo.git" required /></div>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-2"><div class="field"><label class="label" for="gw_b">Branch</label><input class="input as-mono" id="gw_b" bind:value={gBranch} /></div></div>
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="gw_rt">Runtime Preset</label>
              <select class="select" id="gw_rt" bind:value={gRuntime}>
                <option value="rails">Ruby on Rails</option>
                <option value="laravel">Laravel (PHP)</option>
                <option value="node">Node.js</option>
                <option value="avant">Avant</option>
                <option value="go">Go</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { showGitWizard = false; }}>Cancel</button>
          <button class="button" type="button" onclick={() => { if (gName.trim() && gRepo.trim()) gitStep = 1; else notify('Enter application name and Git URL', true); }}>Next →</button>
        </div>
      {:else if gitStep === 1}
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-3"><div class="field"><label class="label" for="gw_i">Instances</label><input class="input" id="gw_i" type="number" min="1" max="10" bind:value={gInstances} /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="gw_m">RAM (MB)</label><input class="input" id="gw_m" type="number" min="512" step="512" bind:value={gRam} /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="gw_d">Disk (GB)</label><input class="input" id="gw_d" type="number" min="10" step="10" bind:value={gDisk} /></div></div>
        </div>
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { gitStep = 0; }}>← Back</button>
          <button class="button" type="button" onclick={() => { gitStep = 2; }}>Next →</button>
        </div>
      {:else if gitStep === 2}
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-2-3"><div class="field"><label class="label" for="gw_dom">Public Domain</label><input class="input as-mono" id="gw_dom" bind:value={gDomain} placeholder="app.example.com" /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="gw_p">App Port</label><input class="input" id="gw_p" type="number" min="1" max="65535" bind:value={gPort} /></div></div>
        </div>
        <div class="field">
          <label class="label" for="gw_tls">TLS Mode</label>
          <select class="select" id="gw_tls" bind:value={gTls}>
            <option value="letsencrypt">Let's Encrypt (Automatic)</option>
            <option value="self_signed">Self-Signed</option>
            <option value="none">HTTP Only</option>
          </select>
        </div>
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { gitStep = 1; }}>← Back</button>
          <button class="button" type="submit">Deploy Application</button>
        </div>
      {:else}
        {#if gitJob}
          <LiveOperationStepper title={gitJob.title} status={gitJob.status} steps={gitJob.steps || []} />
        {/if}
        {#if gitResult?.webhook_secret}
          <div class="field" style="margin-top: 0.75rem">
            <div class="label">Git Webhook Secret</div>
            <div class="cluster" style="--cluster-gap: 0.5rem">
              <code class="as-mono" style="font-size: var(--text-xs)">{gitResult.webhook_secret}</code>
              <button class="button button-outline button-sm" type="button" onclick={() => copyText(gitResult.webhook_secret, 'Webhook secret')}>Copy</button>
            </div>
          </div>
        {/if}
        <div class="dialog-footer">
          {#if gitResult?.proxy_id}
            <button class="button button-outline" type="button" onclick={() => { showGitWizard = false; openDnsRecommendations(gitResult.proxy_id); }}>View DNS Records</button>
          {/if}
          <button class="button" type="button" onclick={() => { showGitWizard = false; }}>Done</button>
        </div>
      {/if}
    </div>
  </form>
</Dialog>

<Dialog open={showMigrate} title="Migrate Classical App from Backup" description="Stream files (.tar.gz/.zip) and SQL database dump from temporary staging or S3." onclose={() => { showMigrate = false; }}>
  <form onsubmit={submitBackupMigrate}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="mg_srv">Target Cloud Server</label>
        <select class="select" id="mg_srv" bind:value={mServerId} required>
          {#each projectServers as srv (srv.id)}
            <option value={srv.id}>{srv.name} ({srv.primary_ip})</option>
          {/each}
        </select>
      </div>
      <div class="field"><label class="label" for="mg_f">Files Backup URL (S3 / HTTPS .tar.gz or .zip)</label><input class="input as-mono" id="mg_f" bind:value={mFilesUrl} placeholder="https://s3.example.com/staging/files.tar.gz" required /></div>
      <div class="field"><label class="label" for="mg_db">Database Dump URL (optional .sql / .sql.gz)</label><input class="input as-mono" id="mg_db" bind:value={mDbUrl} placeholder="https://s3.example.com/staging/db.sql.gz" /></div>
      {#if migrateJob}
        <LiveOperationStepper title={migrateJob.title} status={migrateJob.status} steps={migrateJob.steps || []} />
      {/if}
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showMigrate = false; }}>Close</button>
        <button class="button" type="submit">Start Migration</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showCreate} title="Create Application" maxWidth="40rem" onclose={() => { showCreate = false; }}>
  <div class="as-plan-radios" role="radiogroup" aria-label="Application mode" style="margin-bottom: 1rem">
    <label class="as-plan-radio" class:as-plan-radio-active={createMode === 'managed'}>
      <input type="radio" name="as_app_mode" value="managed" checked={createMode === 'managed'} onchange={() => { createMode = 'managed'; }} />
      <div>
        <div style="font-weight: 600; font-size: var(--text-sm)">New Managed Application</div>
        <div class="as-muted" style="font-size: var(--text-xs)">WordPress, Laravel, Rails, Node.js, or Avant</div>
      </div>
    </label>
    <label class="as-plan-radio" class:as-plan-radio-active={createMode === 'proxy'}>
      <input type="radio" name="as_app_mode" value="proxy" checked={createMode === 'proxy'} onchange={() => { createMode = 'proxy'; }} />
      <div>
        <div style="font-weight: 600; font-size: var(--text-sm)">Attach Proxy to Existing Server(s)</div>
        <div class="as-muted" style="font-size: var(--text-xs)">Route HTTP, HTTPS, or TCP to existing servers</div>
      </div>
    </label>
  </div>

  {#if createMode === 'managed'}
    <form onsubmit={submitManagedApp}>
      <div class="field-group">
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="ma_n">Application Name</label>
              <input class="input" id="ma_n" bind:value={maName} placeholder="my-wordpress" required />
            </div>
          </div>
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="ma_p">Application Stack</label>
              <select class="select" id="ma_p" bind:value={maPreset}>
                <option value="wordpress">WordPress (PHP + Nginx)</option>
                <option value="laravel">Laravel (PHP + Nginx)</option>
                <option value="rails">Ruby on Rails (Puma)</option>
                <option value="nodejs">Node.js</option>
                <option value="avant">Avant Web App</option>
              </select>
            </div>
          </div>
        </div>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="ma_cl">Region</label>
              <select class="select" id="ma_cl" bind:value={maCluster}>
                {#each store.data.clusters as cl (cl.id)}
                  <option value={cl.id}>{cl.code} — {cl.display_name}</option>
                {/each}
              </select>
            </div>
          </div>
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="ma_inst">Instances</label>
              <input class="input" id="ma_inst" type="number" min="1" max="10" bind:value={maInstances} required />
            </div>
          </div>
        </div>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-3"><div class="field"><label class="label" for="ma_cpu">vCPUs</label><input class="input" id="ma_cpu" type="number" min="1" max="64" bind:value={maVcpus} required /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="ma_ram">RAM (MB)</label><input class="input" id="ma_ram" type="number" min="256" step="256" bind:value={maRam} required /></div></div>
          <div class="col col-1-3"><div class="field"><label class="label" for="ma_dsk">Disk (GB)</label><input class="input" id="ma_dsk" type="number" min="5" bind:value={maDisk} required /></div></div>
        </div>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-2"><div class="field"><label class="label" for="ma_dom">Domain (optional)</label><input class="input as-mono" id="ma_dom" bind:value={maDomain} placeholder="blog.example.com" /></div></div>
          <div class="col col-1-2">
            <div class="field">
              <label class="label" for="ma_tls">TLS Certificate</label>
              <select class="select" id="ma_tls" bind:value={maTls} disabled={!maDomain.trim()}>
                <option value="letsencrypt">Let's Encrypt</option>
                <option value="self_signed">Self-Signed</option>
                <option value="none">HTTP Only</option>
              </select>
            </div>
          </div>
        </div>
        {#if maJob}
          <LiveOperationStepper title={maJob.title} status={maJob.status} steps={maJob.steps || []} />
        {/if}
        <div class="dialog-footer">
          <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Close</button>
          <button class="button" type="submit" disabled={maBusy}>{maBusy ? 'Provisioning…' : 'Create Application'}</button>
        </div>
      </div>
    </form>
  {:else}
  <form onsubmit={createProxy}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="px_n">Application Name</label>
        <input class="input" id="px_n" bind:value={pName} placeholder="web-edge" required />
      </div>

      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-3">
          <div class="field">
            <label class="label" for="px_k">Kind</label>
            <select class="select" id="px_k" bind:value={pProtocol}>
              <option value="https">HTTPS</option>
              <option value="http">HTTP</option>
              <option value="tcp">TCP</option>
            </select>
          </div>
        </div>
        <div class="col col-1-3">
          <div class="field">
            <label class="label" for="px_v">Visibility</label>
            <select class="select" id="px_v" bind:value={pVis}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
        <div class="col col-1-3">
          {#if pProtocol === 'tcp'}
            <div class="field">
              <label class="label" for="px_lp">Listen Port</label>
              <input class="input" id="px_lp" type="number" min="1" max="65535" bind:value={pListenPort} required />
            </div>
          {:else}
            <div class="field">
              <label class="label" for="px_bp">App Port</label>
              <input class="input" id="px_bp" type="number" min="1" max="65535" bind:value={pBackendPort} required />
            </div>
          {/if}
        </div>
      </div>

      {#if pProtocol === 'http' || pProtocol === 'https'}
        <div class="field">
          <label class="label" for="px_dom">Domains (comma-separated)</label>
          <input class="input as-mono" id="px_dom" bind:value={pDomains} placeholder="app.example.com" required />
        </div>
      {/if}

      {#if pProtocol === 'https'}
        <div class="field">
          <div class="label">TLS Certificate</div>
          <div class="as-plan-radios" role="radiogroup" aria-label="TLS Certificate">
            <label class="as-plan-radio" class:as-plan-radio-active={pTlsMode === 'letsencrypt'}>
              <input type="radio" name="as_tls_mode" value="letsencrypt" checked={pTlsMode === 'letsencrypt'} onchange={() => { pTlsMode = 'letsencrypt'; }} />
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm)">Let's Encrypt</div>
                <div class="as-muted" style="font-size: var(--text-xs)">Automatic ACME TLS &amp; renewal</div>
              </div>
            </label>
            <label class="as-plan-radio" class:as-plan-radio-active={pTlsMode === 'self_signed'}>
              <input type="radio" name="as_tls_mode" value="self_signed" checked={pTlsMode === 'self_signed'} onchange={() => { pTlsMode = 'self_signed'; }} />
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm)">Self-Signed</div>
                <div class="as-muted" style="font-size: var(--text-xs)">Instant internal/staging TLS</div>
              </div>
            </label>
          </div>
          <div style="margin-top: 0.35rem">
            <label class="cluster" style="--cluster-gap: 0.4rem; align-items: center; font-size: var(--text-xs); cursor: pointer">
              <input type="radio" name="as_tls_mode" value="custom_origin" checked={pTlsMode === 'custom_origin'} onchange={() => { pTlsMode = 'custom_origin'; }} />
              <span>Use Custom / Cloudflare Origin PEM Certificate</span>
            </label>
          </div>
          {#if pTlsMode === 'custom_origin'}
            <div class="field" style="margin-top: 0.5rem">
              <label class="label" for="px_cpem">Fullchain PEM</label>
              <textarea class="textarea as-mono" id="px_cpem" rows="3" bind:value={pCertPem} required></textarea>
            </div>
            <div class="field">
              <label class="label" for="px_kpem">Private Key PEM</label>
              <textarea class="textarea as-mono" id="px_kpem" rows="3" bind:value={pKeyPem} required></textarea>
            </div>
          {/if}
        </div>
      {/if}

      <div class="field">
        <div class="label">Upstream Cloud Servers</div>
        {#if projectServers.length > 0}
          <div class="as-server-picker">
            {#each projectServers as srv (srv.id)}
              <label class="as-server-pick-row">
                <span class="cluster" style="--cluster-gap: 0.5rem; align-items: center">
                  <input type="checkbox" checked={pSelectedServers.includes(srv.id)} onchange={() => toggleServer(srv.id)} />
                  <span style="font-weight: 500">{srv.name}</span>
                </span>
                <span class="as-muted as-mono" style="font-size: var(--text-xs)">{srv.primary_ip}</span>
              </label>
            {/each}
          </div>
        {:else}
          <div class="as-muted" style="font-size: var(--text-xs)">No Cloud Servers in this project yet. You can enter a private upstream IP below.</div>
          <input class="input as-mono" bind:value={pManualIp} placeholder="10.100.1.2" />
        {/if}
      </div>

      {#if pProtocol === 'tcp'}
        <div class="field">
          <label class="label" for="px_tbp">Target Server Port</label>
          <input class="input" id="px_tbp" type="number" min="1" max="65535" bind:value={pBackendPort} required />
        </div>
      {/if}

      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
        <button class="button" type="submit">Create Application</button>
      </div>
    </div>
  </form>
  {/if}
</Dialog>

<Dialog
  open={Boolean(dnsRecs)}
  title={dnsRecs ? `Recommended DNS Records — ${dnsRecs.name}` : 'Recommended DNS Records'}
  description={dnsRecs?.managed_by_airsailer_dns
    ? 'This domain is managed automatically by Airsailer DNS.'
    : 'Create these DNS records at your external DNS provider so traffic and Let’s Encrypt validation reach your application.'}
  onclose={() => { dnsRecs = null; }}
>
  {#if dnsRecs}
    <div class="stack" style="--stack-gap: 0.75rem">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Type</th><th>Host / Domain</th><th>Value</th><th>TTL</th><th></th></tr></thead>
          <tbody>
            {#each dnsRecs.records || [] as rec, idx (idx)}
              <tr>
                <td><span class="badge badge-outline">{rec.rtype}</span></td>
                <td class="as-mono" style="font-size: var(--text-xs)">{rec.domain}</td>
                <td class="as-mono" style="font-size: var(--text-xs)">{rec.value}</td>
                <td class="as-mono">{rec.ttl}</td>
                <td><button class="button button-outline button-sm" type="button" onclick={() => copyText(rec.value, `${rec.rtype} record`)}>Copy</button></td>
              </tr>
            {:else}
              <tr><td colspan="5" class="as-muted">No public IPv4 or IPv6 ingress addresses detected yet.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
      <div class="dialog-footer">
        <button class="button" type="button" onclick={() => { dnsRecs = null; }}>Done</button>
      </div>
    </div>
  {/if}
</Dialog>

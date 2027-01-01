<script>
  import { goto } from 'alumna';
  import { store, api, notify, openConfirm, loadTab, copyText } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showZoneModal = $state(false);
  let showRecModal = $state(false);
  let editingRecId = $state('');
  let showBindModal = $state(false);
  let recSearch = $state('');

  let zDomain = $state('');
  let rName = $state('@');
  let rType = $state('A');
  let rValue = $state('');
  let rTtl = $state(300);
  let rPrio = $state(0);
  let bindText = $state('');

  function parseNsList(raw) {
    try {
      const arr = JSON.parse(raw || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  let activeZone = $derived(store.data.dns.find(z => z.id === store.data.activeZoneId) || null);
  let filteredRecords = $derived(
    store.data.dnsRecords.filter(r => {
      const q = recSearch.trim().toLowerCase();
      return !q || `${r.name} ${r.rtype} ${r.value}`.toLowerCase().includes(q);
    })
  );

  function openNewRecord() {
    editingRecId = '';
    rName = '@'; rType = 'A'; rValue = ''; rTtl = 300; rPrio = 0;
    showRecModal = true;
  }

  function openEditRecord(rec) {
    editingRecId = rec.id;
    rName = rec.name || '@';
    rType = rec.rtype || 'A';
    rValue = rec.value || '';
    rTtl = rec.ttl || 300;
    rPrio = rec.priority || 0;
    showRecModal = true;
  }

  async function exportBind() {
    if (!activeZone) return;
    try {
      const r = await api('GET', `/api/v1/dns/zones/${encodeURIComponent(activeZone.id)}/zonefile`);
      await copyText(r.zonefile || '', `BIND zonefile for '${activeZone.domain}' copied`);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function selectZone(id) {
    store.data.activeZoneId = id;
    goto('/dns/' + encodeURIComponent(id));
  }

  async function createZone(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/dns/zones', {
        project_id: store.activeProject,
        domain: zDomain.trim(),
        provider: 'nsd'
      });
      showZoneModal = false;
      zDomain = '';
      store.data.activeZoneId = r.id;
      notify(`Zone '${r.domain}' added (${r.status})`);
      await loadTab('dns');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function verifyZone(z) {
    try {
      const r = await api('POST', `/api/v1/dns/zones/${encodeURIComponent(z.id)}/verify`, {});
      notify(r.verified ? `Zone '${z.domain}' verified & active!` : (r.message || 'Nameserver delegation not yet detected'), !r.verified);
      await loadTab('dns');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteZone(z) {
    openConfirm(
      `Delete DNS zone '${z.domain}'?`,
      'All records in this zone will be permanently removed.',
      'Delete Zone',
      async () => {
        try {
          await api('DELETE', `/api/v1/dns/zones/${encodeURIComponent(z.id)}`);
          store.data.activeZoneId = '';
          notify(`Zone '${z.domain}' deleted`);
          await loadTab('dns');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  async function createRecord(e) {
    e.preventDefault();
    if (!activeZone) return;
    const payload = {
      name: rName.trim(),
      rtype: rType,
      value: rValue.trim(),
      ttl: Number(rTtl) || 300,
      priority: Number(rPrio) || 0
    };
    try {
      if (editingRecId) {
        await api('PUT', `/api/v1/dns/zones/${encodeURIComponent(activeZone.id)}/records/${encodeURIComponent(editingRecId)}`, payload);
        notify('DNS record updated');
      } else {
        await api('POST', `/api/v1/dns/zones/${encodeURIComponent(activeZone.id)}/records`, payload);
        notify('DNS record added');
      }
      showRecModal = false;
      editingRecId = '';
      rName = '@'; rValue = '';
      await loadTab('dns', true, activeZone.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function importBind(e) {
    e.preventDefault();
    if (!activeZone) return;
    try {
      const r = await api('POST', `/api/v1/dns/zones/${encodeURIComponent(activeZone.id)}/import-bind`, {
        zonefile: bindText
      });
      showBindModal = false;
      bindText = '';
      notify(`Imported ${r.imported} DNS records from BIND zonefile`);
      await loadTab('dns', true, activeZone.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deleteRecord(rec) {
    openConfirm(
      `Delete ${rec.rtype} record '${rec.name}'?`,
      'This removes the record from the zone.',
      'Delete Record',
      async () => {
        try {
          await api('DELETE', `/api/v1/dns/zones/${encodeURIComponent(activeZone.id)}/records/${encodeURIComponent(rec.id)}`);
          notify('Record deleted');
          await loadTab('dns', true, activeZone.id);
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Managed DNS</h1>
    <p class="as-page-desc">Stage records or import BIND zonefiles immediately; propagation activates once domain nameservers match your assigned pair.</p>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={() => { showZoneModal = true; }}>+ Add Domain</button>
  </div>
</header>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">DNS Zones ({store.data.dns.length})</div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Domain</th><th>Status</th><th>Assigned Nameservers</th><th>Actions</th></tr></thead>
          <tbody>
            {#each store.data.dns as z (z.id)}
              {@const nsList = parseNsList(z.assigned_ns_json)}
              <tr style={z.id === store.data.activeZoneId ? 'background: var(--muted)' : ''}>
                <td>
                  <button class="button button-ghost button-sm" type="button" onclick={() => selectZone(z.id)}>
                    <strong class="as-mono">{z.domain}</strong>
                  </button>
                </td>
                <td><span class="badge {z.status === 'active' ? 'badge-secondary' : 'badge-outline'}">{z.status}</span></td>
                <td class="as-mono" style="font-size: var(--text-xs)">
                  <span>{nsList.join(', ') || '—'}</span>
                  {#if nsList.length > 0}
                    <button class="button button-ghost button-sm" type="button" style="margin-left: 0.25rem" onclick={() => copyText(nsList.join('\n'), 'Nameservers copied')}>Copy</button>
                  {/if}
                </td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem">
                    {#if z.status !== 'active'}
                      <button class="button button-outline button-sm" type="button" onclick={() => verifyZone(z)}>Verify NS</button>
                    {/if}
                    <button class="button button-destructive button-sm" type="button" onclick={() => deleteZone(z)}>Delete</button>
                  </div>
                </td>
              </tr>
            {:else}
              <tr><td colspan="4" class="as-muted">No DNS zones in this project yet.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  {#if activeZone}
    <div class="card">
      <div class="card-header">
        <div class="card-title">Records — {activeZone.domain} ({filteredRecords.length})</div>
        <div class="card-action">
          <div class="cluster" style="--cluster-gap: 0.5rem">
            <input class="input" type="search" style="width: 12rem" placeholder="Filter records…" bind:value={recSearch} />
            <button class="button button-outline button-sm" type="button" onclick={exportBind}>Export BIND</button>
            <button class="button button-outline button-sm" type="button" onclick={() => { showBindModal = true; }}>Import BIND</button>
            <button class="button button-sm" type="button" onclick={openNewRecord}>+ Add Record</button>
          </div>
        </div>
      </div>
      <div class="card-content">
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Name</th><th>Type</th><th>Value</th><th>TTL</th><th>Priority</th><th>Actions</th></tr></thead>
            <tbody>
              {#each filteredRecords as rec (rec.id)}
                <tr>
                  <td class="as-mono">{rec.name}</td>
                  <td><span class="badge badge-outline">{rec.rtype}</span></td>
                  <td class="as-mono" style="max-width: 22rem; overflow: hidden; text-overflow: ellipsis">{rec.value}</td>
                  <td class="as-mono">{rec.ttl}</td>
                  <td class="as-mono">{rec.rtype === 'MX' || rec.rtype === 'SRV' ? rec.priority : '—'}</td>
                  <td>
                    <div class="cluster" style="--cluster-gap: 0.375rem">
                      <button class="button button-outline button-sm" type="button" onclick={() => openEditRecord(rec)}>Edit</button>
                      <button class="button button-destructive button-sm" type="button" onclick={() => deleteRecord(rec)}>Delete</button>
                    </div>
                  </td>
                </tr>
              {:else}
                <tr><td colspan="6" class="as-muted">No DNS records yet.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  {/if}
</div>

<Dialog open={showZoneModal} title="Add Domain" onclose={() => { showZoneModal = false; }}>
  <form onsubmit={createZone}>
    <div class="field-group">
      <div class="field"><label class="label" for="zn_d">Domain Name</label><input class="input as-mono" id="zn_d" bind:value={zDomain} placeholder="example.com" required /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showZoneModal = false; }}>Cancel</button>
        <button class="button" type="submit">Create Zone</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showRecModal} title={`${editingRecId ? 'Edit' : 'Add'} DNS Record — ${activeZone?.domain || ''}`} onclose={() => { showRecModal = false; }}>
  <form onsubmit={createRecord}>
    <div class="field-group">
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="dr_n">Name</label><input class="input as-mono" id="dr_n" bind:value={rName} required /></div></div>
        <div class="col col-1-2">
          <div class="field">
            <label class="label" for="dr_t">Type</label>
            <select class="select" id="dr_t" bind:value={rType}>
              <option value="A">A</option><option value="AAAA">AAAA</option><option value="CNAME">CNAME</option>
              <option value="TXT">TXT</option><option value="MX">MX</option><option value="SRV">SRV</option><option value="CAA">CAA</option>
            </select>
          </div>
        </div>
      </div>
      <div class="field"><label class="label" for="dr_v">Value</label><input class="input as-mono" id="dr_v" bind:value={rValue} placeholder="147.135.39.208" required /></div>
      <div class="section" style="--gap: 0.75rem">
        <div class="col col-1-2"><div class="field"><label class="label" for="dr_ttl">TTL</label><input class="input" id="dr_ttl" type="number" min="60" bind:value={rTtl} /></div></div>
        <div class="col col-1-2"><div class="field"><label class="label" for="dr_pr">Priority (MX/SRV)</label><input class="input" id="dr_pr" type="number" min="0" bind:value={rPrio} /></div></div>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showRecModal = false; }}>Cancel</button>
        <button class="button" type="submit">{editingRecId ? 'Save Record' : 'Add Record'}</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showBindModal} title={`Import BIND Zonefile — ${activeZone?.domain || ''}`} onclose={() => { showBindModal = false; }}>
  <form onsubmit={importBind}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="bind_txt">BIND Text Zonefile</label>
        <textarea class="textarea as-mono" id="bind_txt" rows="8" bind:value={bindText} placeholder="$TTL 300&#10;@ IN A 203.0.113.10" required></textarea>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showBindModal = false; }}>Cancel</button>
        <button class="button" type="submit">Import Records</button>
      </div>
    </div>
  </form>
</Dialog>

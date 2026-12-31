<script>
  import { store, api, notify, openConfirm, loadTab, fmtRam, fmtUsd } from '../store.svelte';

  let showCreate = $state(false);
  let editingId = $state('');

  // Create / Edit plan form state
  let pName = $state('');
  let pTier = $state('ssd');
  let pVcpus = $state(1);
  let pShare = $state(25);
  let pRam = $state(2048);
  let pDisk = $state(50);
  let pPriceUsd = $state('10.00');
  let pEnabled = $state(true);

  // Flexible pricing form state
  let fCpu = $state(((store.data.flexPricing?.cpu_cents_mo ?? 800) / 100).toFixed(2));
  let fRam = $state(((store.data.flexPricing?.ram_gb_cents_mo ?? 400) / 100).toFixed(2));
  let fSsd = $state(((store.data.flexPricing?.ssd_gb_cents_mo ?? 20) / 100).toFixed(2));
  let fHdd = $state(((store.data.flexPricing?.hdd_gb_cents_mo ?? 5) / 100).toFixed(2));

  $effect(() => {
    if (store.data.flexPricing) {
      fCpu = ((store.data.flexPricing.cpu_cents_mo ?? 800) / 100).toFixed(2);
      fRam = ((store.data.flexPricing.ram_gb_cents_mo ?? 400) / 100).toFixed(2);
      fSsd = ((store.data.flexPricing.ssd_gb_cents_mo ?? 20) / 100).toFixed(2);
      fHdd = ((store.data.flexPricing.hdd_gb_cents_mo ?? 5) / 100).toFixed(2);
    }
  });

  function openNewPlan() {
    editingId = '';
    pName = '';
    pTier = 'ssd';
    pVcpus = 1;
    pShare = 25;
    pRam = 2048;
    pDisk = 50;
    pPriceUsd = '0.00';
    pEnabled = true;
    showCreate = true;
  }

  function openEditPlan(p) {
    editingId = p.id;
    pName = p.name;
    pTier = p.storage_tier;
    pVcpus = p.vcpus;
    pShare = p.cpu_share_pct ?? 100;
    pRam = p.ram_mb;
    pDisk = p.disk_gb;
    pPriceUsd = ((p.price_cents_mo ?? 0) / 100).toFixed(2);
    pEnabled = Boolean(p.enabled);
    showCreate = true;
  }

  async function savePlan(e) {
    e.preventDefault();
    const cents = Math.max(0, Math.round((parseFloat(pPriceUsd) || 0) * 100));
    const payload = {
      name: pName.trim(),
      storage_tier: pTier,
      vcpus: Number(pVcpus),
      cpu_share_pct: Number(pShare),
      ram_mb: Number(pRam),
      disk_gb: Number(pDisk),
      price_cents_mo: cents,
      enabled: Boolean(pEnabled)
    };
    try {
      if (editingId) {
        await api('PUT', '/api/v1/plans/' + encodeURIComponent(editingId), payload);
        notify(`Plan '${payload.name}' updated`);
      } else {
        await api('POST', '/api/v1/plans', payload);
        notify(`Plan '${payload.name}' created`);
      }
      showCreate = false;
      await loadTab('plans');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function deletePlan(p) {
    openConfirm(
      `Delete plan '${p.name}'?`,
      'Existing servers created from this plan are not affected, but tenants will no longer be able to select it.',
      'Delete Plan',
      async () => {
        try {
          await api('DELETE', '/api/v1/plans/' + encodeURIComponent(p.id));
          notify(`Plan '${p.name}' deleted`);
          await loadTab('plans');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }

  async function saveFlexiblePricing(e) {
    e.preventDefault();
    try {
      await api('PUT', '/api/v1/pricing/flexible', {
        cpu_cents_mo: Math.max(0, Math.round((parseFloat(fCpu) || 0) * 100)),
        ram_gb_cents_mo: Math.max(0, Math.round((parseFloat(fRam) || 0) * 100)),
        ssd_gb_cents_mo: Math.max(0, Math.round((parseFloat(fSsd) || 0) * 100)),
        hdd_gb_cents_mo: Math.max(0, Math.round((parseFloat(fHdd) || 0) * 100))
      });
      notify('Flexible resource pricing saved');
      await loadTab('plans');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function toggleShowPricing() {
    const next = !store.features.show_pricing;
    try {
      await api('PUT', '/api/v1/admin/pricing/settings', { show_pricing: next });
      store.features.show_pricing = next;
      notify(next ? 'Pricing is now visible to tenants' : 'Pricing hidden (private/self-hosted mode)');
    } catch (err) {
      notify(err.message, true);
    }
  }
</script>

<div class="stack" style="--stack-gap: 1rem">
  <div class="card">
    <div class="card-header">
      <div class="card-title">Pricing Visibility</div>
      <div class="card-description">Optional billing display — disable for private/self-hosted installations or enable to display monthly prices to customers.</div>
      <div class="card-action">
        <button class="button button-outline button-sm" type="button" onclick={toggleShowPricing}>
          {store.features.show_pricing ? 'Hide Pricing' : 'Show Pricing'}
        </button>
      </div>
    </div>
    <div class="card-content">
      <span class="badge {store.features.show_pricing ? 'badge-secondary' : 'badge-outline'}">
        {store.features.show_pricing ? 'Prices Visible to Tenants' : 'Prices Hidden (Self-Hosted Mode)'}
      </span>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Pre-Configured Server Plans</div>
      <div class="card-description">Fixed hardware packages (e.g. cs.small, cs.medium, cs.large) across Fast SSD/NVMe and Budget HDD tiers. Internal CPU share % is visible only to admins.</div>
      <div class="card-action">
        <button class="button button-sm" type="button" onclick={openNewPlan}>+ New Plan</button>
      </div>
    </div>
    <div class="card-content">
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Plan Name</th>
              <th>Tier</th>
              <th>vCPUs</th>
              <th>Internal CPU Share</th>
              <th>RAM</th>
              <th>Disk</th>
              <th>Price / mo</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {#each store.data.plans as p (p.id)}
              <tr>
                <td class="as-mono" style="font-weight: 500">{p.name}</td>
                <td><span class="badge {p.storage_tier === 'ssd' ? 'badge-secondary' : 'badge-outline'}">{p.storage_tier.toUpperCase()}</span></td>
                <td>{p.vcpus}</td>
                <td><span class="badge badge-outline">{p.cpu_share_pct ?? 100}%</span></td>
                <td>{fmtRam(p.ram_mb)}</td>
                <td>{p.disk_gb} GB</td>
                <td class="as-mono">{p.price_cents_mo > 0 ? fmtUsd(p.price_cents_mo) : 'Optional ($0)'}</td>
                <td><span class="badge {p.enabled ? 'badge-secondary' : 'badge-destructive'}">{p.enabled ? 'Enabled' : 'Disabled'}</span></td>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem">
                    <button class="button button-outline button-sm" type="button" onclick={() => openEditPlan(p)}>Edit</button>
                    <button class="button button-destructive button-sm" type="button" onclick={() => deletePlan(p)}>Delete</button>
                  </div>
                </td>
              </tr>
            {:else}
              <tr><td colspan="9" class="as-muted">No server plans configured.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-header">
      <div class="card-title">Flexible Resource Pricing (100% Exclusive Resources)</div>
      <div class="card-description">Unit prices applied when users configure independent exclusive CPUs, RAM, and Fast SSD or Cheap HDD storage. Set 0.00 for non-billed installs.</div>
    </div>
    <div class="card-content">
      <form onsubmit={saveFlexiblePricing}>
        <div class="section" style="--gap: 0.75rem">
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="fp_cpu">Per Exclusive CPU ($/mo)</label>
              <input class="input as-mono" id="fp_cpu" type="number" step="0.01" min="0" bind:value={fCpu} required />
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="fp_ram">Per GB RAM ($/mo)</label>
              <input class="input as-mono" id="fp_ram" type="number" step="0.01" min="0" bind:value={fRam} required />
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="fp_ssd">Per GB Fast SSD ($/mo)</label>
              <input class="input as-mono" id="fp_ssd" type="number" step="0.01" min="0" bind:value={fSsd} required />
            </div>
          </div>
          <div class="col col-1-4">
            <div class="field">
              <label class="label" for="fp_hdd">Per GB Cheap HDD ($/mo)</label>
              <input class="input as-mono" id="fp_hdd" type="number" step="0.01" min="0" bind:value={fHdd} required />
            </div>
          </div>
        </div>
        <div style="margin-top: 0.75rem">
          <button class="button button-sm" type="submit">Save Flexible Pricing</button>
        </div>
      </form>
    </div>
  </div>
</div>

{#if showCreate}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label={editingId ? 'Edit Server Plan' : 'New Server Plan'}>
    <div class="card as-modal-card">
      <div class="card-header">
        <div class="card-title">{editingId ? 'Edit Server Plan' : 'New Server Plan'}</div>
        <div class="card-description">Set price to 0.00 if pricing is optional for this plan.</div>
      </div>
      <div class="card-content">
        <form onsubmit={savePlan}>
          <div class="field-group">
            <div class="field">
              <label class="label" for="pl_name">Plan Name</label>
              <input class="input as-mono" id="pl_name" bind:value={pName} placeholder="cs.small" required />
            </div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-2">
                <div class="field">
                  <label class="label" for="pl_tier">Storage Tier</label>
                  <select class="select" id="pl_tier" bind:value={pTier}>
                    <option value="ssd">Fast SSD / NVMe</option>
                    <option value="hdd">Budget HDD</option>
                  </select>
                </div>
              </div>
              <div class="col col-1-2">
                <div class="field">
                  <label class="label" for="pl_share">Internal CPU Share %</label>
                  <select class="select" id="pl_share" bind:value={pShare}>
                    <option value={25}>25% (Shared)</option>
                    <option value={50}>50% (Shared)</option>
                    <option value={100}>100% (Exclusive)</option>
                  </select>
                </div>
              </div>
            </div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-3">
                <div class="field">
                  <label class="label" for="pl_vcpus">vCPUs</label>
                  <input class="input" id="pl_vcpus" type="number" min="1" max="256" bind:value={pVcpus} required />
                </div>
              </div>
              <div class="col col-1-3">
                <div class="field">
                  <label class="label" for="pl_ram">RAM (MB)</label>
                  <input class="input" id="pl_ram" type="number" min="64" step="64" bind:value={pRam} required />
                </div>
              </div>
              <div class="col col-1-3">
                <div class="field">
                  <label class="label" for="pl_disk">Disk (GB)</label>
                  <input class="input" id="pl_disk" type="number" min="1" bind:value={pDisk} required />
                </div>
              </div>
            </div>
            <div class="section" style="--gap: 0.75rem">
              <div class="col col-1-2">
                <div class="field">
                  <label class="label" for="pl_price">Monthly Price (USD, optional)</label>
                  <input class="input as-mono" id="pl_price" type="number" step="0.01" min="0" bind:value={pPriceUsd} />
                </div>
              </div>
              <div class="col col-1-2" style="display: flex; align-items: end; padding-bottom: 0.5rem">
                <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer">
                  <input type="checkbox" class="checkbox" bind:checked={pEnabled} />
                  <span>Enabled</span>
                </label>
              </div>
            </div>
            <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
              <button class="button button-outline" type="button" onclick={() => { showCreate = false; }}>Cancel</button>
              <button class="button" type="submit">{editingId ? 'Save Changes' : 'Create Plan'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
{/if}

<script>
  import { store, api, notify, openConfirm, loadTab } from '../store.svelte';

  let showEnroll = $state(false);
  let devName = $state('');
  let expIp = $state('');
  let ttl = $state(300);
  let enrollResult = $state(null);

  async function issueTicket(e) {
    e.preventDefault();
    try {
      enrollResult = await api('POST', '/api/v1/tether/tickets', {
        device_name: devName.trim(),
        expected_ip: expIp.trim(),
        ttl_seconds: Number(ttl) || 300
      });
      notify(`Tether ticket issued for '${devName}'`);
      await loadTab('tether');
    } catch (err) {
      notify(err.message, true);
    }
  }

  function revokeDevice(d) {
    openConfirm(
      `Revoke Tether device '${d.name}'?`,
      'This workstation will immediately lose access to the mTLS admin tunnel on port 9445.',
      'Revoke Device',
      async () => {
        try {
          await api('DELETE', `/api/v1/tether/devices/${encodeURIComponent(d.id)}`);
          notify(`Revoked '${d.name}'`);
          await loadTab('tether');
        } catch (err) {
          notify(err.message, true);
        }
      }
    );
  }
</script>

<div class="card">
  <div class="card-header">
    <div class="card-title">Airsailer Tether Devices</div>
    <div class="card-description">Zero-trust mTLS workstation access. Once at least one device is enrolled, admin and staff logins are locked exclusively to Tether.</div>
    <div class="card-action">
      <button class="button button-sm" type="button" onclick={() => { enrollResult = null; showEnroll = true; }}>+ Enroll Tether Device</button>
    </div>
  </div>
  <div class="card-content">
    <div class="table-wrap">
      <table class="table">
        <thead><tr><th>Device</th><th>Serial</th><th>Status</th><th>Expires</th><th>Action</th></tr></thead>
        <tbody>
          {#each store.data.tether as d (d.id)}
            <tr>
              <td style="font-weight: 500">{d.name}</td>
              <td class="as-mono">{d.serial_hex}</td>
              <td><span class="badge {d.revoked ? 'badge-destructive' : 'badge-secondary'}">{d.revoked ? 'Revoked' : 'Active'}</span></td>
              <td class="as-mono">{d.expires_at ? new Date(d.expires_at).toISOString().slice(0, 10) : '—'}</td>
              <td>
                {#if !d.revoked}
                  <button class="button button-destructive button-sm" type="button" onclick={() => revokeDevice(d)}>Revoke</button>
                {/if}
              </td>
            </tr>
          {:else}
            <tr><td colspan="5" class="as-muted">No Tether devices enrolled yet.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>

{#if showEnroll}
  <div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Enroll Tether Device">
    <div class="card as-modal-card">
      <div class="card-header"><div class="card-title">Enroll Tether Workstation</div></div>
      <div class="card-content">
        {#if enrollResult}
          <div class="stack" style="--stack-gap: 0.75rem">
            <div class="alert"><div class="alert-title">Run on your workstation:</div></div>
            <pre class="as-pre">{enrollResult.enroll_command}</pre>
            <div class="cluster" style="justify-content: flex-end">
              <button class="button" type="button" onclick={() => { showEnroll = false; }}>Done</button>
            </div>
          </div>
        {:else}
          <form onsubmit={issueTicket}>
            <div class="field-group">
              <div class="field"><label class="label" for="tt_n">Device Name</label><input class="input" id="tt_n" bind:value={devName} placeholder="laptop-main" required /></div>
              <div class="field"><label class="label" for="tt_ip">Workstation Public IP</label><input class="input as-mono" id="tt_ip" bind:value={expIp} placeholder="203.0.113.10" required /></div>
              <div class="field"><label class="label" for="tt_ttl">TTL (seconds, 60–900)</label><input class="input" id="tt_ttl" type="number" min="60" max="900" bind:value={ttl} /></div>
              <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end">
                <button class="button button-outline" type="button" onclick={() => { showEnroll = false; }}>Cancel</button>
                <button class="button" type="submit">Issue Enrollment Ticket</button>
              </div>
            </div>
          </form>
        {/if}
      </div>
    </div>
  </div>
{/if}

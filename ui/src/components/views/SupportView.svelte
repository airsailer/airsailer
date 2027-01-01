<script>
  import { goto } from 'alumna';
  import { store, api, notify, loadTab, isStaff } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showNew = $state(false);
  let showTransfer = $state(false);
  let transferUid = $state('');
  let subj = $state('');
  let firstMsg = $state('');
  let replyBody = $state('');
  let queueFilter = $state('all');

  let activeTicket = $derived(store.data.supportTickets.find(t => t.id === store.data.activeTicketId) || null);
  let filteredTickets = $derived(
    queueFilter === 'all'
      ? store.data.supportTickets
      : queueFilter === 'unassigned'
        ? store.data.supportTickets.filter(t => t.status !== 'closed' && !t.holder_user_id)
        : queueFilter === 'mine'
          ? store.data.supportTickets.filter(t => t.holder_user_id === store.me?.user_id && t.status !== 'closed')
          : store.data.supportTickets.filter(t => t.status === queueFilter)
  );

  async function selectTicket(id) {
    store.data.activeTicketId = id;
    goto('/support/' + encodeURIComponent(id));
  }

  async function createTicket(e) {
    e.preventDefault();
    try {
      const r = await api('POST', '/api/v1/support/tickets', {
        subject: subj.trim(),
        message: firstMsg.trim()
      });
      showNew = false;
      subj = ''; firstMsg = '';
      store.data.activeTicketId = r.id;
      notify('Support ticket opened');
      await loadTab('support');
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!activeTicket || !replyBody.trim()) return;
    try {
      await api('POST', `/api/v1/support/tickets/${encodeURIComponent(activeTicket.id)}/messages`, {
        message: replyBody.trim()
      });
      replyBody = '';
      await loadTab('support', true, activeTicket.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function ticketAction(action) {
    if (!activeTicket) return;
    if (action === 'transfer') {
      transferUid = '';
      showTransfer = true;
      return;
    }
    try {
      await api('POST', `/api/v1/support/tickets/${encodeURIComponent(activeTicket.id)}/action`, { action });
      notify(`Ticket ${action} completed`);
      await loadTab('support', true, activeTicket.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function submitTransfer(e) {
    e.preventDefault();
    if (!activeTicket || !transferUid.trim()) return;
    try {
      await api('POST', `/api/v1/support/tickets/${encodeURIComponent(activeTicket.id)}/action`, {
        action: 'transfer',
        to_user_id: transferUid.trim()
      });
      showTransfer = false;
      transferUid = '';
      notify('Ticket transferred');
      await loadTab('support', true, activeTicket.id);
    } catch (err) {
      notify(err.message, true);
    }
  }
</script>

<header class="as-page-header">
  <div>
    <h1 class="as-page-title">Support</h1>
    <p class="as-page-desc">Open and manage technical support tickets with platform staff.</p>
  </div>
  <div>
    <button class="button button-sm" type="button" onclick={() => { showNew = true; }}>+ New Ticket</button>
  </div>
</header>

<div class="section" style="--gap: 1rem">
  <div class="col col-1-2">
    <div class="card">
      <div class="card-header">
        <div class="card-title">Tickets ({filteredTickets.length})</div>
      </div>
      <div class="card-content">
        {#if isStaff()}
          <div class="cluster" style="--cluster-gap: 0.375rem; margin-bottom: 0.75rem; flex-wrap: wrap">
            {#each [['all', 'All'], ['unassigned', 'Unassigned'], ['mine', 'Mine'], ['open', 'Active'], ['closed', 'Closed']] as [k, lbl]}
              <button class="button button-sm {queueFilter === k ? '' : 'button-outline'}" type="button" onclick={() => { queueFilter = k; }}>{lbl}</button>
            {/each}
          </div>
        {/if}
        <div class="stack" style="--stack-gap: 0.5rem">
          {#each filteredTickets as t (t.id)}
            <button
              class="card"
              type="button"
              style="text-align: left; padding: 0.75rem; cursor: pointer; border-color: {t.id === store.data.activeTicketId ? 'var(--primary)' : 'var(--border)'}"
              onclick={() => selectTicket(t.id)}
            >
              <div class="cluster" style="justify-content: space-between">
                <strong style="font-size: var(--text-sm)">{t.subject}</strong>
                <span class="badge {t.status === 'closed' ? 'badge-outline' : 'badge-secondary'}">{t.status}</span>
              </div>
              <div class="as-muted" style="font-size: var(--text-xs); margin-top: 0.25rem">{t.id}</div>
            </button>
          {:else}
            <p class="as-muted">No support tickets found.</p>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <div class="col col-1-2">
    {#if activeTicket}
      <div class="card">
        <div class="card-header">
          <div class="card-title">{activeTicket.subject}</div>
          <div class="card-description">Status: {activeTicket.status}</div>
          {#if isStaff() && activeTicket.status !== 'closed'}
            <div class="card-action">
              <div class="cluster" style="--cluster-gap: 0.375rem">
                <button class="button button-outline button-sm" type="button" onclick={() => ticketAction('take')}>Take</button>
                <button class="button button-outline button-sm" type="button" onclick={() => ticketAction('transfer')}>Transfer</button>
                <button class="button button-destructive button-sm" type="button" onclick={() => ticketAction('close')}>Close</button>
              </div>
            </div>
          {/if}
        </div>
        <div class="card-content">
          <div class="stack" style="--stack-gap: 0.5rem; margin-bottom: 1rem">
            {#each store.data.supportMessages as m (m.id)}
              <div style="padding: 0.625rem; border-radius: var(--radius-md); background: var(--muted)">
                <div class="cluster" style="justify-content: space-between; font-size: var(--text-xs); margin-bottom: 0.25rem">
                  <strong>{m.sender_kind}</strong>
                </div>
                <div style="font-size: var(--text-sm); white-space: pre-wrap">{m.body}</div>
              </div>
            {/each}
          </div>
          {#if activeTicket.status !== 'closed'}
            <form onsubmit={sendReply}>
              <div class="field-group">
                <div class="field">
                  <label class="label" for="sp_rep">Reply</label>
                  <textarea class="textarea" id="sp_rep" rows="3" bind:value={replyBody} required></textarea>
                </div>
                <div><button class="button button-sm" type="submit">Send Reply</button></div>
              </div>
            </form>
          {/if}
        </div>
      </div>
    {:else}
      <div class="card"><div class="card-content as-muted">Select a support ticket to view messages.</div></div>
    {/if}
  </div>
</div>

<Dialog open={showNew} title="Open Support Ticket" onclose={() => { showNew = false; }}>
  <form onsubmit={createTicket}>
    <div class="field-group">
      <div class="field"><label class="label" for="st_sub">Subject</label><input class="input" id="st_sub" bind:value={subj} required /></div>
      <div class="field"><label class="label" for="st_msg">Message</label><textarea class="textarea" id="st_msg" rows="4" bind:value={firstMsg} required></textarea></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showNew = false; }}>Cancel</button>
        <button class="button" type="submit">Submit Ticket</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showTransfer} title="Transfer Support Ticket" description="Enter the target staff user ID to transfer this ticket." maxWidth="28rem" onclose={() => { showTransfer = false; }}>
  <form onsubmit={submitTransfer}>
    <div class="field-group">
      <div class="field"><label class="label" for="st_to">Staff User ID</label><input class="input as-mono" id="st_to" bind:value={transferUid} required /></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showTransfer = false; }}>Cancel</button>
        <button class="button" type="submit">Transfer</button>
      </div>
    </div>
  </form>
</Dialog>

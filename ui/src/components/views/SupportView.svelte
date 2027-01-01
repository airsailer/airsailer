<script>
  import { onDestroy } from 'svelte';
  import { goto, route } from 'alumna';
  import { store, api, notify, loadTab, isStaff, openConfirm, enterActAs } from '../store.svelte';
  import Dialog from '../ui/Dialog.svelte';

  let showNew = $state(false);
  let showTransfer = $state(false);
  let transferUid = $state('');
  let staffList = $state([]);
  let subj = $state('');
  let firstMsg = $state('');
  let behalfQuery = $state('');
  let behalfResults = $state([]);
  let behalfUser = $state(null);
  let behalfTimer = null;
  let replyBody = $state('');
  let queueFilter = $state('all');
  let typers = $state([]);
  let lastTypingSent = 0;
  let liveTimer = null;
  let liveInFlight = false;
  let listTimer = null;
  let listInFlight = false;

  let routeTid = $derived(route.params?.id || '');
  let activeTicket = $derived(routeTid ? (store.data.supportTickets.find(t => t.id === routeTid) || null) : null);
  let filteredTickets = $derived(
    (queueFilter === 'all'
      ? store.data.supportTickets
      : queueFilter === 'unassigned'
        ? store.data.supportTickets.filter(t => t.status !== 'closed' && !t.holder_user_id)
        : queueFilter === 'mine'
          ? store.data.supportTickets.filter(t => t.holder_user_id === store.me?.user_id && t.status !== 'closed')
          : queueFilter === 'open'
            ? store.data.supportTickets.filter(t => t.status !== 'closed')
            : store.data.supportTickets.filter(t => t.status === queueFilter)
    ).slice().sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0))
  );

  function fmtDate(ms) {
    if (!ms) return '—';
    try { return new Date(ms).toLocaleString(); } catch { return '—'; }
  }

  function stopLive() {
    if (liveTimer) {
      clearInterval(liveTimer);
      liveTimer = null;
    }
    typers = [];
  }

  function stopListPoll() {
    if (listTimer) {
      clearInterval(listTimer);
      listTimer = null;
    }
  }

  async function pollList() {
    if (listInFlight || routeTid) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    listInFlight = true;
    try {
      const [tks, notifs] = await Promise.all([
        api('GET', '/api/v1/support/tickets').catch(() => null),
        api('GET', '/api/v1/notifications').catch(() => null)
      ]);
      if (Array.isArray(tks)) store.data.supportTickets = tks;
      if (Array.isArray(notifs)) store.data.notifications = notifs;
      if (store.me && Array.isArray(tks)) {
        store.me.unread_support = tks.filter(t => t.unread).length;
      }
    } finally {
      listInFlight = false;
    }
  }

  async function pollLive(tid) {
    if (!tid || liveInFlight) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    liveInFlight = true;
    try {
      const r = await api('GET', `/api/v1/support/tickets/${encodeURIComponent(tid)}/live`);
      if (route.params?.id !== tid) return;
      if (Array.isArray(r.messages)) {
        store.data.supportMessages = r.messages;
      }
      typers = Array.isArray(r.meta?.typing) ? r.meta.typing : [];
      if (store.me && typeof r.meta?.unread_support === 'number') {
        store.me.unread_support = r.meta.unread_support;
      }
      const idx = store.data.supportTickets.findIndex(t => t.id === tid);
      if (idx >= 0) {
        const cur = store.data.supportTickets[idx];
        const nextStatus = r.meta?.status || cur.status;
        const nextHolderId = r.meta?.holder_user_id ?? cur.holder_user_id;
        const nextHolderName = r.meta?.holder_name ?? cur.holder_name;
        if (cur.unread || cur.status !== nextStatus || cur.holder_user_id !== nextHolderId || cur.holder_name !== nextHolderName) {
          store.data.supportTickets[idx] = {
            ...cur,
            unread: false,
            status: nextStatus,
            holder_user_id: nextHolderId,
            holder_name: nextHolderName
          };
        }
      }
    } catch {} finally {
      liveInFlight = false;
    }
  }

  $effect(() => {
    const tid = routeTid;
    const isClosed = activeTicket?.status === 'closed';
    stopLive();
    stopListPoll();
    if (!tid) {
      listTimer = setInterval(() => pollList(), 4000);
      const onVisList = () => { if (!document.hidden) pollList(); };
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisList);
      return () => {
        stopListPoll();
        if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisList);
      };
    }
    store.data.activeTicketId = tid;
    pollLive(tid);
    if (isClosed) return;
    liveTimer = setInterval(() => pollLive(tid), 1500);
    const onVis = () => { if (!document.hidden) pollLive(tid); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVis);
    return () => {
      stopLive();
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVis);
    };
  });

  onDestroy(() => {
    stopLive();
    stopListPoll();
  });

  function onReplyInput() {
    if (!activeTicket || activeTicket.status === 'closed') return;
    const now = Date.now();
    if (now - lastTypingSent < 2000) return;
    lastTypingSent = now;
    api('POST', `/api/v1/support/tickets/${encodeURIComponent(activeTicket.id)}/typing`, {}).catch(() => {});
  }

  function openTicket(id) {
    store.data.activeTicketId = id;
    goto('/support/' + encodeURIComponent(id));
  }

  function backToList() {
    store.data.activeTicketId = '';
    goto('/support');
  }

  function onBehalfSearchInput() {
    if (behalfTimer) clearTimeout(behalfTimer);
    const q = behalfQuery.trim();
    if (q.length < 3) {
      behalfResults = [];
      return;
    }
    behalfTimer = setTimeout(async () => {
      try {
        behalfResults = (await api('GET', '/api/v1/support/customers?q=' + encodeURIComponent(q))) || [];
      } catch {
        behalfResults = [];
      }
    }, 250);
  }

  async function createTicket(e) {
    e.preventDefault();
    try {
      const payload = {
        subject: subj.trim(),
        message: firstMsg.trim()
      };
      if (isStaff() && behalfUser?.id) {
        payload.on_behalf_of_user_id = behalfUser.id;
      }
      const r = await api('POST', '/api/v1/support/tickets', payload);
      showNew = false;
      subj = '';
      firstMsg = '';
      behalfQuery = '';
      behalfResults = [];
      behalfUser = null;
      notify('Support ticket opened');
      await loadTab('support', true);
      goto('/support/' + encodeURIComponent(r.id));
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
      lastTypingSent = 0;
      await pollLive(activeTicket.id);
      await loadTab('support', true, activeTicket.id);
    } catch (err) {
      notify(err.message, true);
    }
  }

  async function ticketAction(action) {
    if (!activeTicket) return;
    if (action === 'transfer') {
      transferUid = '';
      try {
        staffList = await api('GET', '/api/v1/support/staff');
      } catch (err) {
        notify(err.message, true);
        return;
      }
      showTransfer = true;
      return;
    }
    const run = async () => {
      try {
        await api('POST', `/api/v1/support/tickets/${encodeURIComponent(activeTicket.id)}/action`, { action });
        notify(`Ticket ${action} completed`);
        await loadTab('support', false, activeTicket.id);
      } catch (err) {
        notify(err.message, true);
      }
    };
    if (action === 'close') {
      openConfirm(
        `Close ticket "${activeTicket.subject}"?`,
        'Closing this ticket prevents further replies from both customer and staff.',
        'Close Ticket',
        run
      );
      return;
    }
    await run();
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
  </div>
  <div class="cluster" style="--cluster-gap: 0.5rem">
    {#if activeTicket}
      <button class="button button-outline button-sm" type="button" onclick={backToList}>← Back to Tickets</button>
    {/if}
    <button class="button button-sm" type="button" onclick={() => { showNew = true; }}>+ New Ticket</button>
  </div>
</header>

{#if activeTicket}
  <div class="card">
    <div class="card-header">
      <div class="stack" style="--stack-gap: 0.25rem">
        <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center; flex-wrap: wrap">
          <div class="card-title">{activeTicket.subject}</div>
          <span class="badge {activeTicket.status === 'closed' ? 'badge-outline' : 'badge-secondary'}">{activeTicket.status}</span>
        </div>
        <div class="card-description">
          Opened by {activeTicket.user_name || 'Customer'} ({activeTicket.user_email})
          {#if activeTicket.holder_name} · Assigned to {activeTicket.holder_name}{/if}
        </div>
      </div>
      {#if isStaff() && activeTicket.status !== 'closed'}
        <div class="card-action">
          <div class="cluster" style="--cluster-gap: 0.375rem; flex-wrap: wrap">
            {#if activeTicket.user_id !== store.me?.user_id}
              <button class="button button-outline button-sm" type="button" onclick={async () => { try { await enterActAs(activeTicket.user_id, activeTicket.user_email); goto('/servers'); } catch (err) { notify(err.message, true); } }}>Open Account</button>
            {/if}
            <button class="button button-outline button-sm" type="button" onclick={() => ticketAction('take')}>Take</button>
            <button class="button button-outline button-sm" type="button" onclick={() => ticketAction('transfer')}>Transfer</button>
            <button class="button button-destructive button-sm" type="button" onclick={() => ticketAction('close')}>Close</button>
          </div>
        </div>
      {/if}
    </div>
    <div class="card-content">
      <div class="stack" style="--stack-gap: 0.625rem; margin-bottom: 1rem">
        {#each store.data.supportMessages as m (m.id)}
          {#if m.sender_kind === 'system'}
            <div class="as-timeline-event">
              <span>{m.body}</span>
              <span class="as-muted">· {fmtDate(m.created_at)}</span>
            </div>
          {:else}
            <div style="padding: 0.75rem; border-radius: var(--radius-md); background: var(--muted)">
              <div class="cluster" style="justify-content: space-between; font-size: var(--text-xs); margin-bottom: 0.25rem">
                <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center">
                  <strong>{m.sender_name || (m.sender_kind === 'staff' ? 'Staff' : 'Customer')}</strong>
                  <span class="badge badge-outline" style="font-size: 0.65rem">{m.sender_kind}</span>
                </div>
                <span class="as-muted">{fmtDate(m.created_at)}</span>
              </div>
              <div style="font-size: var(--text-sm); white-space: pre-wrap; word-break: break-word">{m.body}</div>
            </div>
          {/if}
        {:else}
          <p class="as-muted">No messages yet.</p>
        {/each}
      </div>

      {#if typers.length > 0}
        <div class="as-muted" style="font-size: var(--text-xs); font-style: italic; margin-bottom: 0.75rem">
          {typers.join(', ')} {typers.length === 1 ? 'is' : 'are'} writing…
        </div>
      {/if}

      {#if activeTicket.status !== 'closed'}
        <form onsubmit={sendReply}>
          <div class="field-group">
            <div class="field">
              <label class="label" for="sp_rep">Reply</label>
              <textarea
                class="textarea"
                id="sp_rep"
                rows="3"
                bind:value={replyBody}
                oninput={onReplyInput}
                placeholder="Write a reply…"
                required
              ></textarea>
            </div>
            <div><button class="button button-sm" type="submit">Send Reply</button></div>
          </div>
        </form>
      {/if}
    </div>
  </div>
{:else}
  <div class="card">
    <div class="card-header">
      <div class="card-title">Tickets ({filteredTickets.length})</div>
      <div class="card-description">Most recently updated tickets appear first.</div>
    </div>
    <div class="card-content">
      {#if isStaff()}
        <div class="cluster" style="--cluster-gap: 0.375rem; margin-bottom: 0.75rem; flex-wrap: wrap">
          {#each [['all', 'All'], ['unassigned', 'Unassigned'], ['mine', 'Mine'], ['open', 'Active'], ['closed', 'Closed']] as [k, lbl]}
            <button class="button button-sm {queueFilter === k ? '' : 'button-outline'}" type="button" onclick={() => { queueFilter = k; }}>{lbl}</button>
          {/each}
        </div>
      {/if}
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr>
              <th>Subject</th>
              {#if isStaff()}<th>Customer</th>{/if}
              <th>Status</th>
              <th>Assigned To</th>
              <th>Updated</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {#each filteredTickets as t (t.id)}
              <tr>
                <td>
                  <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center">
                    {#if t.unread}
                      <span class="badge badge-destructive" style="width: 8px; height: 8px; padding: 0; border-radius: 999px" title="Unread"></span>
                    {/if}
                    <button
                      type="button"
                      class="button button-link button-sm"
                      style="padding: 0; height: auto; font-weight: {t.unread ? 600 : 500}; text-align: left"
                      onclick={() => openTicket(t.id)}
                    >{t.subject}</button>
                  </div>
                </td>
                {#if isStaff()}
                  <td style="font-size: var(--text-xs)">
                    <div>{t.user_name || 'Customer'}</div>
                    <div class="as-muted">{t.user_email}</div>
                  </td>
                {/if}
                <td><span class="badge {t.status === 'closed' ? 'badge-outline' : 'badge-secondary'}">{t.status}</span></td>
                <td style="font-size: var(--text-xs)">{t.holder_name || 'Unassigned'}</td>
                <td class="as-muted" style="font-size: var(--text-xs); white-space: nowrap">{fmtDate(t.updated_at)}</td>
                <td><button class="button button-outline button-sm" type="button" onclick={() => openTicket(t.id)}>Open</button></td>
              </tr>
            {:else}
              <tr><td colspan={isStaff() ? 6 : 5} class="as-muted">No support tickets found.</td></tr>
            {/each}
          </tbody>
        </table>
      </div>
    </div>
  </div>
{/if}

<Dialog open={showNew} title="Open Support Ticket" onclose={() => { showNew = false; }}>
  <form onsubmit={createTicket}>
    <div class="field-group">
      {#if isStaff()}
        <div class="field">
          <label class="label" for="st_bhf">On behalf of customer (optional)</label>
          {#if behalfUser}
            <div class="cluster" style="justify-content: space-between; padding: 0.45rem 0.65rem; border: 1px solid var(--border); border-radius: var(--radius-md); font-size: var(--text-sm)">
              <span>{behalfUser.display_name ? `${behalfUser.display_name} (${behalfUser.email})` : behalfUser.email}</span>
              <button class="button button-ghost button-sm" type="button" onclick={() => { behalfUser = null; behalfQuery = ''; behalfResults = []; }}>Clear</button>
            </div>
          {:else}
            <input
              class="input"
              id="st_bhf"
              type="search"
              bind:value={behalfQuery}
              oninput={onBehalfSearchInput}
              placeholder="Type at least 3 letters of customer name or email…"
            />
            {#if behalfResults.length > 0}
              <div class="as-server-picker" style="margin-top: 0.35rem; max-height: 8rem">
                {#each behalfResults as u (u.id)}
                  <button
                    type="button"
                    class="as-server-pick-row"
                    style="background: none; border: 0; width: 100%; text-align: left; font-size: var(--text-xs)"
                    onclick={() => { behalfUser = u; behalfResults = []; behalfQuery = ''; }}
                  >
                    <span><strong>{u.display_name || u.email}</strong>{#if u.display_name} <span class="as-muted">({u.email})</span>{/if}</span>
                  </button>
                {/each}
              </div>
            {/if}
          {/if}
        </div>
      {/if}
      <div class="field"><label class="label" for="st_sub">Subject</label><input class="input" id="st_sub" bind:value={subj} required /></div>
      <div class="field"><label class="label" for="st_msg">Message</label><textarea class="textarea" id="st_msg" rows="4" bind:value={firstMsg} required></textarea></div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showNew = false; }}>Cancel</button>
        <button class="button" type="submit">Submit Ticket</button>
      </div>
    </div>
  </form>
</Dialog>

<Dialog open={showTransfer} title="Transfer Support Ticket" description="Choose a staff member to take ownership of this ticket." maxWidth="28rem" onclose={() => { showTransfer = false; }}>
  <form onsubmit={submitTransfer}>
    <div class="field-group">
      <div class="field">
        <label class="label" for="st_to">Staff Member</label>
        <select class="select" id="st_to" bind:value={transferUid} required>
          <option value="">Select a staff member…</option>
          {#each staffList.filter(s => s.id !== activeTicket?.holder_user_id) as s (s.id)}
            <option value={s.id}>{s.display_name} ({s.email}) — {s.role_name}</option>
          {/each}
        </select>
      </div>
      <div class="dialog-footer">
        <button class="button button-outline" type="button" onclick={() => { showTransfer = false; }}>Cancel</button>
        <button class="button" type="submit" disabled={!transferUid}>Transfer</button>
      </div>
    </div>
  </form>
</Dialog>

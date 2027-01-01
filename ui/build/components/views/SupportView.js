import * as $ from 'svelte/internal/client';
import { onDestroy } from 'svelte';
import { goto, route } from "/_alumna/runtime.js";

import {
	store,
	api,
	notify,
	loadTab,
	isStaff,
	openConfirm,
	enterActAs
} from "/components/store.js";

import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button class="button button-outline button-sm" type="button">← Back to Tickets</button>`);
var root_1 = $.from_html(`<button class="button button-outline button-sm" type="button">Open Account</button>`);
var root_2 = $.from_html(`<div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem; flex-wrap: wrap"><!> <button class="button button-outline button-sm" type="button">Take</button> <button class="button button-outline button-sm" type="button">Transfer</button> <button class="button button-destructive button-sm" type="button">Close</button></div></div>`);
var root_3 = $.from_html(`<div class="as-timeline-event"><span> </span> <span class="as-muted"> </span></div>`);
var root_4 = $.from_html(`<div style="padding: 0.75rem; border-radius: var(--radius-md); background: var(--muted)"><div class="cluster" style="justify-content: space-between; font-size: var(--text-xs); margin-bottom: 0.25rem"><div class="cluster" style="--cluster-gap: 0.375rem; align-items: center"><strong> </strong> <span class="badge badge-outline" style="font-size: 0.65rem"> </span></div> <span class="as-muted"> </span></div> <div style="font-size: var(--text-sm); white-space: pre-wrap; word-break: break-word"> </div></div>`);
var root_5 = $.from_html(`<p class="as-muted">No messages yet.</p>`);
var root_6 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs); font-style: italic; margin-bottom: 0.75rem"> </div>`);
var root_7 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="sp_rep">Reply</label> <textarea class="textarea" id="sp_rep" rows="3" placeholder="Write a reply…" required=""></textarea></div> <div><button class="button button-sm" type="submit">Send Reply</button></div></div></form>`);
var root_8 = $.from_html(`<div class="card"><div class="card-header"><div class="stack" style="--stack-gap: 0.25rem"><div class="cluster" style="--cluster-gap: 0.5rem; align-items: center; flex-wrap: wrap"><div class="card-title"> </div> <span> </span></div> <div class="card-description"> <!></div></div> <!></div> <div class="card-content"><div class="stack" style="--stack-gap: 0.625rem; margin-bottom: 1rem"></div> <!> <!></div></div>`);
var root_9 = $.from_html(`<button type="button"> </button>`);
var root_10 = $.from_html(`<div class="cluster" style="--cluster-gap: 0.375rem; margin-bottom: 0.75rem; flex-wrap: wrap"></div>`);
var root_11 = $.from_html(`<th>Customer</th>`);
var root_12 = $.from_html(`<span class="badge badge-destructive" style="width: 8px; height: 8px; padding: 0; border-radius: 999px" title="Unread"></span>`);
var root_13 = $.from_html(`<td style="font-size: var(--text-xs)"><div> </div> <div class="as-muted"> </div></td>`);
var root_14 = $.from_html(`<tr><td><div class="cluster" style="--cluster-gap: 0.375rem; align-items: center"><!> <button type="button" class="button button-link button-sm"> </button></div></td><!><td><span> </span></td><td style="font-size: var(--text-xs)"> </td><td class="as-muted" style="font-size: var(--text-xs); white-space: nowrap"> </td><td><button class="button button-outline button-sm" type="button">Open</button></td></tr>`);
var root_15 = $.from_html(`<tr><td class="as-muted">No support tickets found.</td></tr>`);
var root_16 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Most recently updated tickets appear first.</div></div> <div class="card-content"><!> <div class="table-wrap"><table class="table"><thead><tr><th>Subject</th><!><th>Status</th><th>Assigned To</th><th>Updated</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_17 = $.from_html(`<div class="cluster" style="justify-content: space-between; padding: 0.45rem 0.65rem; border: 1px solid var(--border); border-radius: var(--radius-md); font-size: var(--text-sm)"><span> </span> <button class="button button-ghost button-sm" type="button">Clear</button></div>`);
var root_18 = $.from_html(`<span class="as-muted"> </span>`);
var root_19 = $.from_html(`<button type="button" class="as-server-pick-row" style="background: none; border: 0; width: 100%; text-align: left; font-size: var(--text-xs)"><span><strong> </strong><!></span></button>`);
var root_20 = $.from_html(`<div class="as-server-picker" style="margin-top: 0.35rem; max-height: 8rem"></div>`);
var root_21 = $.from_html(`<input class="input" id="st_bhf" type="search" placeholder="Type at least 3 letters of customer name or email…"/> <!>`, 1);
var root_22 = $.from_html(`<div class="field"><label class="label" for="st_bhf">On behalf of customer (optional)</label> <!></div>`);
var root_23 = $.from_html(`<form><div class="field-group"><!> <div class="field"><label class="label" for="st_sub">Subject</label><input class="input" id="st_sub" required=""/></div> <div class="field"><label class="label" for="st_msg">Message</label><textarea class="textarea" id="st_msg" rows="4" required=""></textarea></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Submit Ticket</button></div></div></form>`);
var root_24 = $.from_html(`<option> </option>`);
var root_25 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="st_to">Staff Member</label> <select class="select" id="st_to" required=""><option>Select a staff member…</option><!></select></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Transfer</button></div></div></form>`);
var root_26 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Support</h1></div> <div class="cluster" style="--cluster-gap: 0.5rem"><!> <button class="button button-sm" type="button">+ New Ticket</button></div></header> <!> <!> <!>`, 1);

export default function SupportView($$anchor, $$props) {
	$.push($$props, true);

	let showNew = $.state(false);
	let showTransfer = $.state(false);
	let transferUid = $.state('');
	let staffList = $.state($.proxy([]));
	let subj = $.state('');
	let firstMsg = $.state('');
	let behalfQuery = $.state('');
	let behalfResults = $.state($.proxy([]));
	let behalfUser = $.state(null);
	let behalfTimer = null;
	let replyBody = $.state('');
	let queueFilter = $.state('all');
	let typers = $.state($.proxy([]));
	let lastTypingSent = 0;
	let liveTimer = null;
	let liveInFlight = false;
	let listTimer = null;
	let listInFlight = false;
	let routeTid = $.derived(() => route.params?.id || '');

	let activeTicket = $.derived(() => $.get(routeTid)
		? store.data.supportTickets.find((t) => t.id === $.get(routeTid)) || null
		: null);

	let filteredTickets = $.derived(() => ($.get(queueFilter) === 'all'
		? store.data.supportTickets
		: $.get(queueFilter) === 'unassigned'
			? store.data.supportTickets.filter((t) => t.status !== 'closed' && !t.holder_user_id)
			: $.get(queueFilter) === 'mine'
				? store.data.supportTickets.filter((t) => t.holder_user_id === store.me?.user_id && t.status !== 'closed')
				: $.get(queueFilter) === 'open'
					? store.data.supportTickets.filter((t) => t.status !== 'closed')
					: store.data.supportTickets.filter((t) => t.status === $.get(queueFilter))).slice().sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0)));

	function fmtDate(ms) {
		if (!ms) return '—';

		try {
			return new Date(ms).toLocaleString();
		} catch {
			return '—';
		}
	}

	function stopLive() {
		if (liveTimer) {
			clearInterval(liveTimer);
			liveTimer = null;
		}

		$.set(typers, [], true);
	}

	function stopListPoll() {
		if (listTimer) {
			clearInterval(listTimer);
			listTimer = null;
		}
	}

	async function pollList() {
		if (listInFlight || $.get(routeTid)) return;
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
				store.me.unread_support = tks.filter((t) => t.unread).length;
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

			$.set(typers, Array.isArray(r.meta?.typing) ? r.meta.typing : [], true);

			if (store.me && typeof r.meta?.unread_support === 'number') {
				store.me.unread_support = r.meta.unread_support;
			}

			const idx = store.data.supportTickets.findIndex((t) => t.id === tid);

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

	$.user_effect(() => {
		const tid = $.get(routeTid);
		const isClosed = $.get(activeTicket)?.status === 'closed';

		stopLive();
		stopListPoll();

		if (!tid) {
			listTimer = setInterval(() => pollList(), 4000);

			const onVisList = () => {
				if (!document.hidden) pollList();
			};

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

		const onVis = () => {
			if (!document.hidden) pollLive(tid);
		};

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
		if (!$.get(activeTicket) || $.get(activeTicket).status === 'closed') return;

		const now = Date.now();

		if (now - lastTypingSent < 2000) return;

		lastTypingSent = now;
		api('POST', `/api/v1/support/tickets/${encodeURIComponent($.get(activeTicket).id)}/typing`, {}).catch(() => {});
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

		const q = $.get(behalfQuery).trim();

		if (q.length < 3) {
			$.set(behalfResults, [], true);

			return;
		}

		behalfTimer = setTimeout(
			async () => {
				try {
					$.set(behalfResults, await api('GET', '/api/v1/support/customers?q=' + encodeURIComponent(q)) || [], true);
				} catch {
					$.set(behalfResults, [], true);
				}
			},
			250
		);
	}

	async function createTicket(e) {
		e.preventDefault();

		try {
			const payload = { subject: $.get(subj).trim(), message: $.get(firstMsg).trim() };

			if (isStaff() && $.get(behalfUser)?.id) {
				payload.on_behalf_of_user_id = $.get(behalfUser).id;
			}

			const r = await api('POST', '/api/v1/support/tickets', payload);

			$.set(showNew, false);
			$.set(subj, '');
			$.set(firstMsg, '');
			$.set(behalfQuery, '');
			$.set(behalfResults, [], true);
			$.set(behalfUser, null);
			notify('Support ticket opened');
			await loadTab('support', true);
			goto('/support/' + encodeURIComponent(r.id));
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function sendReply(e) {
		e.preventDefault();

		if (!$.get(activeTicket) || !$.get(replyBody).trim()) return;

		try {
			await api('POST', `/api/v1/support/tickets/${encodeURIComponent($.get(activeTicket).id)}/messages`, { message: $.get(replyBody).trim() });
			$.set(replyBody, '');
			lastTypingSent = 0;
			await pollLive($.get(activeTicket).id);
			await loadTab('support', true, $.get(activeTicket).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function ticketAction(action) {
		if (!$.get(activeTicket)) return;

		if (action === 'transfer') {
			$.set(transferUid, '');

			try {
				$.set(staffList, await api('GET', '/api/v1/support/staff'), true);
			} catch(err) {
				notify(err.message, true);

				return;
			}

			$.set(showTransfer, true);

			return;
		}

		const run = async () => {
			try {
				await api('POST', `/api/v1/support/tickets/${encodeURIComponent($.get(activeTicket).id)}/action`, { action });
				notify(`Ticket ${action} completed`);
				await loadTab('support', false, $.get(activeTicket).id);
			} catch(err) {
				notify(err.message, true);
			}
		};

		if (action === 'close') {
			openConfirm(`Close ticket "${$.get(activeTicket).subject}"?`, 'Closing this ticket prevents further replies from both customer and staff.', 'Close Ticket', run);

			return;
		}

		await run();
	}

	async function submitTransfer(e) {
		e.preventDefault();

		if (!$.get(activeTicket) || !$.get(transferUid).trim()) return;

		try {
			await api('POST', `/api/v1/support/tickets/${encodeURIComponent($.get(activeTicket).id)}/action`, { action: 'transfer', to_user_id: $.get(transferUid).trim() });
			$.set(showTransfer, false);
			$.set(transferUid, '');
			notify('Ticket transferred');
			await loadTab('support', true, $.get(activeTicket).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	var fragment = root_26();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var node = $.child(div);

	{
		var consequent = ($$anchor) => {
			var button = root();

			$.delegated('click', button, backToList);
			$.append($$anchor, button);
		};

		$.if(node, ($$render) => {
			if ($.get(activeTicket)) $$render(consequent);
		});
	}

	var button_1 = $.sibling(node, 2);

	$.reset(div);
	$.reset(header);

	var node_1 = $.sibling(header, 2);

	{
		var consequent_7 = ($$anchor) => {
			var div_1 = root_8();
			var div_2 = $.child(div_1);
			var div_3 = $.child(div_2);
			var div_4 = $.child(div_3);
			var div_5 = $.child(div_4);
			var text = $.child(div_5, true);

			$.reset(div_5);

			var span = $.sibling(div_5, 2);
			var text_1 = $.child(span, true);

			$.reset(span);
			$.reset(div_4);

			var div_6 = $.sibling(div_4, 2);
			var text_2 = $.child(div_6);
			var node_2 = $.sibling(text_2);

			{
				var consequent_1 = ($$anchor) => {
					var text_3 = $.text();

					$.template_effect(() => $.set_text(text_3, `· Assigned to ${$.get(activeTicket).holder_name ?? ''}`));
					$.append($$anchor, text_3);
				};

				$.if(node_2, ($$render) => {
					if ($.get(activeTicket).holder_name) $$render(consequent_1);
				});
			}

			$.reset(div_6);
			$.reset(div_3);

			var node_3 = $.sibling(div_3, 2);

			{
				var consequent_3 = ($$anchor) => {
					var div_7 = root_2();
					var div_8 = $.child(div_7);
					var node_4 = $.child(div_8);

					{
						var consequent_2 = ($$anchor) => {
							var button_2 = root_1();

							$.delegated('click', button_2, async () => {
								try {
									await enterActAs($.get(activeTicket).user_id, $.get(activeTicket).user_email);
									goto('/servers');
								} catch(err) {
									notify(err.message, true);
								}
							});

							$.append($$anchor, button_2);
						};

						$.if(node_4, ($$render) => {
							if ($.get(activeTicket).user_id !== store.me?.user_id) $$render(consequent_2);
						});
					}

					var button_3 = $.sibling(node_4, 2);
					var button_4 = $.sibling(button_3, 2);
					var button_5 = $.sibling(button_4, 2);

					$.reset(div_8);
					$.reset(div_7);
					$.delegated('click', button_3, () => ticketAction('take'));
					$.delegated('click', button_4, () => ticketAction('transfer'));
					$.delegated('click', button_5, () => ticketAction('close'));
					$.append($$anchor, div_7);
				};

				var d = $.derived(() => isStaff() && $.get(activeTicket).status !== 'closed');

				$.if(node_3, ($$render) => {
					if ($.get(d)) $$render(consequent_3);
				});
			}

			$.reset(div_2);

			var div_9 = $.sibling(div_2, 2);
			var div_10 = $.child(div_9);

			$.each(
				div_10,
				21,
				() => store.data.supportMessages,
				(m) => m.id,
				($$anchor, m) => {
					var fragment_2 = $.comment();
					var node_5 = $.first_child(fragment_2);

					{
						var consequent_4 = ($$anchor) => {
							var div_11 = root_3();
							var span_1 = $.child(div_11);
							var text_4 = $.child(span_1, true);

							$.reset(span_1);

							var span_2 = $.sibling(span_1, 2);
							var text_5 = $.child(span_2);

							$.reset(span_2);
							$.reset(div_11);

							$.template_effect(
								($0) => {
									$.set_text(text_4, $.get(m).body);
									$.set_text(text_5, `· ${$0 ?? ''}`);
								},
								[() => fmtDate($.get(m).created_at)]
							);

							$.append($$anchor, div_11);
						};

						var alternate = ($$anchor) => {
							var div_12 = root_4();
							var div_13 = $.child(div_12);
							var div_14 = $.child(div_13);
							var strong = $.child(div_14);
							var text_6 = $.child(strong, true);

							$.reset(strong);

							var span_3 = $.sibling(strong, 2);
							var text_7 = $.child(span_3, true);

							$.reset(span_3);
							$.reset(div_14);

							var span_4 = $.sibling(div_14, 2);
							var text_8 = $.child(span_4, true);

							$.reset(span_4);
							$.reset(div_13);

							var div_15 = $.sibling(div_13, 2);
							var text_9 = $.child(div_15, true);

							$.reset(div_15);
							$.reset(div_12);

							$.template_effect(
								($0) => {
									$.set_text(text_6, $.get(m).sender_name || ($.get(m).sender_kind === 'staff' ? 'Staff' : 'Customer'));
									$.set_text(text_7, $.get(m).sender_kind);
									$.set_text(text_8, $0);
									$.set_text(text_9, $.get(m).body);
								},
								[() => fmtDate($.get(m).created_at)]
							);

							$.append($$anchor, div_12);
						};

						$.if(node_5, ($$render) => {
							if ($.get(m).sender_kind === 'system') $$render(consequent_4); else $$render(alternate, -1);
						});
					}

					$.append($$anchor, fragment_2);
				},
				($$anchor) => {
					var p = root_5();

					$.append($$anchor, p);
				}
			);

			$.reset(div_10);

			var node_6 = $.sibling(div_10, 2);

			{
				var consequent_5 = ($$anchor) => {
					var div_16 = root_6();
					var text_10 = $.child(div_16);

					$.reset(div_16);
					$.template_effect(($0) => $.set_text(text_10, `${$0 ?? ''} ${$.get(typers).length === 1 ? 'is' : 'are'} writing…`), [() => $.get(typers).join(', ')]);
					$.append($$anchor, div_16);
				};

				$.if(node_6, ($$render) => {
					if ($.get(typers).length > 0) $$render(consequent_5);
				});
			}

			var node_7 = $.sibling(node_6, 2);

			{
				var consequent_6 = ($$anchor) => {
					var form = root_7();
					var div_17 = $.child(form);
					var div_18 = $.child(div_17);
					var textarea = $.sibling($.child(div_18), 2);

					$.remove_textarea_child(textarea);
					$.reset(div_18);
					$.next(2);
					$.reset(div_17);
					$.reset(form);
					$.event('submit', form, sendReply);
					$.delegated('input', textarea, onReplyInput);
					$.bind_value(textarea, () => $.get(replyBody), ($$value) => $.set(replyBody, $$value));
					$.append($$anchor, form);
				};

				$.if(node_7, ($$render) => {
					if ($.get(activeTicket).status !== 'closed') $$render(consequent_6);
				});
			}

			$.reset(div_9);
			$.reset(div_1);

			$.template_effect(() => {
				$.set_text(text, $.get(activeTicket).subject);
				$.set_class(span, 1, `badge ${$.get(activeTicket).status === 'closed' ? 'badge-outline' : 'badge-secondary'}`);
				$.set_text(text_1, $.get(activeTicket).status);
				$.set_text(text_2, `Opened by ${($.get(activeTicket).user_name || 'Customer') ?? ''} (${$.get(activeTicket).user_email ?? ''}) `);
			});

			$.append($$anchor, div_1);
		};

		var alternate_1 = ($$anchor) => {
			var div_19 = root_16();
			var div_20 = $.child(div_19);
			var div_21 = $.child(div_20);
			var text_11 = $.child(div_21);

			$.reset(div_21);
			$.next(2);
			$.reset(div_20);

			var div_22 = $.sibling(div_20, 2);
			var node_8 = $.child(div_22);

			{
				var consequent_8 = ($$anchor) => {
					var div_23 = root_10();

					$.each(
						div_23,
						20,
						() => [
							['all', 'All'],
							['unassigned', 'Unassigned'],
							['mine', 'Mine'],
							['open', 'Active'],
							['closed', 'Closed']
						],
						$.index,
						($$anchor, $$item) => {
							var $$array = $.derived(() => $.to_array($$item, 2));
							let k = () => $.get($$array)[0];
							let lbl = () => $.get($$array)[1];
							var button_6 = root_9();
							var text_12 = $.child(button_6, true);

							$.reset(button_6);

							$.template_effect(() => {
								$.set_class(button_6, 1, `button button-sm ${$.get(queueFilter) === k() ? '' : 'button-outline'}`);
								$.set_text(text_12, lbl());
							});

							$.delegated('click', button_6, () => {
								$.set(queueFilter, k(), true);
							});

							$.append($$anchor, button_6);
						}
					);

					$.reset(div_23);
					$.append($$anchor, div_23);
				};

				var d_1 = $.derived(() => isStaff());

				$.if(node_8, ($$render) => {
					if ($.get(d_1)) $$render(consequent_8);
				});
			}

			var div_24 = $.sibling(node_8, 2);
			var table = $.child(div_24);
			var thead = $.child(table);
			var tr = $.child(thead);
			var node_9 = $.sibling($.child(tr));

			{
				var consequent_9 = ($$anchor) => {
					var th = root_11();

					$.append($$anchor, th);
				};

				var d_2 = $.derived(() => isStaff());

				$.if(node_9, ($$render) => {
					if ($.get(d_2)) $$render(consequent_9);
				});
			}

			$.next(4);
			$.reset(tr);
			$.reset(thead);

			var tbody = $.sibling(thead);

			$.each(
				tbody,
				21,
				() => $.get(filteredTickets),
				(t) => t.id,
				($$anchor, t) => {
					var tr_1 = root_14();
					var td = $.child(tr_1);
					var div_25 = $.child(td);
					var node_10 = $.child(div_25);

					{
						var consequent_10 = ($$anchor) => {
							var span_5 = root_12();

							$.append($$anchor, span_5);
						};

						$.if(node_10, ($$render) => {
							if ($.get(t).unread) $$render(consequent_10);
						});
					}

					var button_7 = $.sibling(node_10, 2);
					var text_13 = $.child(button_7, true);

					$.reset(button_7);
					$.reset(div_25);
					$.reset(td);

					var node_11 = $.sibling(td);

					{
						var consequent_11 = ($$anchor) => {
							var td_1 = root_13();
							var div_26 = $.child(td_1);
							var text_14 = $.child(div_26, true);

							$.reset(div_26);

							var div_27 = $.sibling(div_26, 2);
							var text_15 = $.child(div_27, true);

							$.reset(div_27);
							$.reset(td_1);

							$.template_effect(() => {
								$.set_text(text_14, $.get(t).user_name || 'Customer');
								$.set_text(text_15, $.get(t).user_email);
							});

							$.append($$anchor, td_1);
						};

						var d_3 = $.derived(() => isStaff());

						$.if(node_11, ($$render) => {
							if ($.get(d_3)) $$render(consequent_11);
						});
					}

					var td_2 = $.sibling(node_11);
					var span_6 = $.child(td_2);
					var text_16 = $.child(span_6, true);

					$.reset(span_6);
					$.reset(td_2);

					var td_3 = $.sibling(td_2);
					var text_17 = $.child(td_3, true);

					$.reset(td_3);

					var td_4 = $.sibling(td_3);
					var text_18 = $.child(td_4, true);

					$.reset(td_4);

					var td_5 = $.sibling(td_4);
					var button_8 = $.child(td_5);

					$.reset(td_5);
					$.reset(tr_1);

					$.template_effect(
						($0) => {
							$.set_style(button_7, `padding: 0; height: auto; font-weight: ${$.get(t).unread ? 600 : 500}; text-align: left`);
							$.set_text(text_13, $.get(t).subject);
							$.set_class(span_6, 1, `badge ${$.get(t).status === 'closed' ? 'badge-outline' : 'badge-secondary'}`);
							$.set_text(text_16, $.get(t).status);
							$.set_text(text_17, $.get(t).holder_name || 'Unassigned');
							$.set_text(text_18, $0);
						},
						[() => fmtDate($.get(t).updated_at)]
					);

					$.delegated('click', button_7, () => openTicket($.get(t).id));
					$.delegated('click', button_8, () => openTicket($.get(t).id));
					$.append($$anchor, tr_1);
				},
				($$anchor) => {
					var tr_2 = root_15();
					var td_6 = $.child(tr_2);

					$.reset(tr_2);
					$.template_effect(($0) => $.set_attribute(td_6, 'colspan', $0), [() => isStaff() ? 6 : 5]);
					$.append($$anchor, tr_2);
				}
			);

			$.reset(tbody);
			$.reset(table);
			$.reset(div_24);
			$.reset(div_22);
			$.reset(div_19);
			$.template_effect(() => $.set_text(text_11, `Tickets (${$.get(filteredTickets).length ?? ''})`));
			$.append($$anchor, div_19);
		};

		$.if(node_1, ($$render) => {
			if ($.get(activeTicket)) $$render(consequent_7); else $$render(alternate_1, -1);
		});
	}

	var node_12 = $.sibling(node_1, 2);

	Dialog(node_12, {
		get open() {
			return $.get(showNew);
		},
		title: 'Open Support Ticket',
		onclose: () => {
			$.set(showNew, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_1 = root_23();
			var div_28 = $.child(form_1);
			var node_13 = $.child(div_28);

			{
				var consequent_15 = ($$anchor) => {
					var div_29 = root_22();
					var node_14 = $.sibling($.child(div_29), 2);

					{
						var consequent_12 = ($$anchor) => {
							var div_30 = root_17();
							var span_7 = $.child(div_30);
							var text_19 = $.child(span_7, true);

							$.reset(span_7);

							var button_9 = $.sibling(span_7, 2);

							$.reset(div_30);

							$.template_effect(() => $.set_text(text_19, $.get(behalfUser).display_name
								? `${$.get(behalfUser).display_name} (${$.get(behalfUser).email})`
								: $.get(behalfUser).email));

							$.delegated('click', button_9, () => {
								$.set(behalfUser, null);
								$.set(behalfQuery, '');
								$.set(behalfResults, [], true);
							});

							$.append($$anchor, div_30);
						};

						var alternate_2 = ($$anchor) => {
							var fragment_3 = root_21();
							var input = $.first_child(fragment_3);

							$.remove_input_defaults(input);

							var node_15 = $.sibling(input, 2);

							{
								var consequent_14 = ($$anchor) => {
									var div_31 = root_20();

									$.each(div_31, 21, () => $.get(behalfResults), (u) => u.id, ($$anchor, u) => {
										var button_10 = root_19();
										var span_8 = $.child(button_10);
										var strong_1 = $.child(span_8);
										var text_20 = $.child(strong_1, true);

										$.reset(strong_1);

										var node_16 = $.sibling(strong_1);

										{
											var consequent_13 = ($$anchor) => {
												var span_9 = root_18();
												var text_21 = $.child(span_9);

												$.reset(span_9);
												$.template_effect(() => $.set_text(text_21, `(${$.get(u).email ?? ''})`));
												$.append($$anchor, span_9);
											};

											$.if(node_16, ($$render) => {
												if ($.get(u).display_name) $$render(consequent_13);
											});
										}

										$.reset(span_8);
										$.reset(button_10);
										$.template_effect(() => $.set_text(text_20, $.get(u).display_name || $.get(u).email));

										$.delegated('click', button_10, () => {
											$.set(behalfUser, $.get(u), true);
											$.set(behalfResults, [], true);
											$.set(behalfQuery, '');
										});

										$.append($$anchor, button_10);
									});

									$.reset(div_31);
									$.append($$anchor, div_31);
								};

								$.if(node_15, ($$render) => {
									if ($.get(behalfResults).length > 0) $$render(consequent_14);
								});
							}

							$.delegated('input', input, onBehalfSearchInput);
							$.bind_value(input, () => $.get(behalfQuery), ($$value) => $.set(behalfQuery, $$value));
							$.append($$anchor, fragment_3);
						};

						$.if(node_14, ($$render) => {
							if ($.get(behalfUser)) $$render(consequent_12); else $$render(alternate_2, -1);
						});
					}

					$.reset(div_29);
					$.append($$anchor, div_29);
				};

				var d_4 = $.derived(() => isStaff());

				$.if(node_13, ($$render) => {
					if ($.get(d_4)) $$render(consequent_15);
				});
			}

			var div_32 = $.sibling(node_13, 2);
			var input_1 = $.sibling($.child(div_32));

			$.remove_input_defaults(input_1);
			$.reset(div_32);

			var div_33 = $.sibling(div_32, 2);
			var textarea_1 = $.sibling($.child(div_33));

			$.remove_textarea_child(textarea_1);
			$.reset(div_33);

			var div_34 = $.sibling(div_33, 2);
			var button_11 = $.child(div_34);

			$.next(2);
			$.reset(div_34);
			$.reset(div_28);
			$.reset(form_1);
			$.event('submit', form_1, createTicket);
			$.bind_value(input_1, () => $.get(subj), ($$value) => $.set(subj, $$value));
			$.bind_value(textarea_1, () => $.get(firstMsg), ($$value) => $.set(firstMsg, $$value));

			$.delegated('click', button_11, () => {
				$.set(showNew, false);
			});

			$.append($$anchor, form_1);
		},
		$$slots: { default: true }
	});

	var node_17 = $.sibling(node_12, 2);

	Dialog(node_17, {
		get open() {
			return $.get(showTransfer);
		},
		title: 'Transfer Support Ticket',
		description: 'Choose a staff member to take ownership of this ticket.',
		maxWidth: '28rem',
		onclose: () => {
			$.set(showTransfer, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_2 = root_25();
			var div_35 = $.child(form_2);
			var div_36 = $.child(div_35);
			var select = $.sibling($.child(div_36), 2);
			var option = $.child(select);

			option.value = option.__value = '';

			var node_18 = $.sibling(option);

			$.each(node_18, 17, () => $.get(staffList).filter((s) => s.id !== $.get(activeTicket)?.holder_user_id), (s) => s.id, ($$anchor, s) => {
				var option_1 = root_24();
				var text_22 = $.child(option_1);

				$.reset(option_1);

				var option_1_value = {};

				$.template_effect(() => {
					$.set_text(text_22, `${$.get(s).display_name ?? ''} (${$.get(s).email ?? ''}) — ${$.get(s).role_name ?? ''}`);

					if (option_1_value !== (option_1_value = $.get(s).id)) {
						option_1.value = (option_1.__value = $.get(s).id) ?? '';
					}
				});

				$.append($$anchor, option_1);
			});

			$.reset(select);
			$.reset(div_36);

			var div_37 = $.sibling(div_36, 2);
			var button_12 = $.child(div_37);
			var button_13 = $.sibling(button_12, 2);

			$.reset(div_37);
			$.reset(div_35);
			$.reset(form_2);
			$.template_effect(() => button_13.disabled = !$.get(transferUid));
			$.event('submit', form_2, submitTransfer);
			$.bind_select_value(select, () => $.get(transferUid), ($$value) => $.set(transferUid, $$value));

			$.delegated('click', button_12, () => {
				$.set(showTransfer, false);
			});

			$.append($$anchor, form_2);
		},
		$$slots: { default: true }
	});

	$.delegated('click', button_1, () => {
		$.set(showNew, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'input']);
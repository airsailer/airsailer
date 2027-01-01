import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, notify, loadTab, isStaff } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button type="button"> </button>`);
var root_1 = $.from_html(`<div class="cluster" style="--cluster-gap: 0.375rem; margin-bottom: 0.75rem; flex-wrap: wrap"></div>`);
var root_2 = $.from_html(`<button class="card" type="button"><div class="cluster" style="justify-content: space-between"><strong style="font-size: var(--text-sm)"> </strong> <span> </span></div> <div class="as-muted" style="font-size: var(--text-xs); margin-top: 0.25rem"> </div></button>`);
var root_3 = $.from_html(`<p class="as-muted">No support tickets found.</p>`);
var root_4 = $.from_html(`<div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Take</button> <button class="button button-outline button-sm" type="button">Transfer</button> <button class="button button-destructive button-sm" type="button">Close</button></div></div>`);
var root_5 = $.from_html(`<div style="padding: 0.625rem; border-radius: var(--radius-md); background: var(--muted)"><div class="cluster" style="justify-content: space-between; font-size: var(--text-xs); margin-bottom: 0.25rem"><strong> </strong></div> <div style="font-size: var(--text-sm); white-space: pre-wrap"> </div></div>`);
var root_6 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="sp_rep">Reply</label> <textarea class="textarea" id="sp_rep" rows="3" required=""></textarea></div> <div><button class="button button-sm" type="submit">Send Reply</button></div></div></form>`);
var root_7 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-description"> </div> <!></div> <div class="card-content"><div class="stack" style="--stack-gap: 0.5rem; margin-bottom: 1rem"></div> <!></div></div>`);
var root_8 = $.from_html(`<div class="card"><div class="card-content as-muted">Select a support ticket to view messages.</div></div>`);
var root_9 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="st_sub">Subject</label><input class="input" id="st_sub" required=""/></div> <div class="field"><label class="label" for="st_msg">Message</label><textarea class="textarea" id="st_msg" rows="4" required=""></textarea></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Submit Ticket</button></div></div></form>`);
var root_10 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="st_to">Staff User ID</label><input class="input as-mono" id="st_to" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Transfer</button></div></div></form>`);
var root_11 = $.from_html(`<div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Support Tickets</div> <div class="card-action"><button class="button button-sm" type="button">+ New Ticket</button></div></div> <div class="card-content"><!> <div class="stack" style="--stack-gap: 0.5rem"></div></div></div></div> <div class="col col-1-2"><!></div></div> <!> <!>`, 1);

export default function SupportView($$anchor, $$props) {
	$.push($$props, true);

	let showNew = $.state(false);
	let showTransfer = $.state(false);
	let transferUid = $.state('');
	let subj = $.state('');
	let firstMsg = $.state('');
	let replyBody = $.state('');
	let queueFilter = $.state('all');
	let activeTicket = $.derived(() => store.data.supportTickets.find((t) => t.id === store.data.activeTicketId) || null);

	let filteredTickets = $.derived(() => $.get(queueFilter) === 'all'
		? store.data.supportTickets
		: $.get(queueFilter) === 'unassigned'
			? store.data.supportTickets.filter((t) => t.status !== 'closed' && !t.holder_user_id)
			: $.get(queueFilter) === 'mine'
				? store.data.supportTickets.filter((t) => t.holder_user_id === store.me?.user_id && t.status !== 'closed')
				: store.data.supportTickets.filter((t) => t.status === $.get(queueFilter)));

	async function selectTicket(id) {
		store.data.activeTicketId = id;
		goto('/support/' + encodeURIComponent(id));
	}

	async function createTicket(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/support/tickets', { subject: $.get(subj).trim(), message: $.get(firstMsg).trim() });

			$.set(showNew, false);
			$.set(subj, '');
			$.set(firstMsg, '');
			store.data.activeTicketId = r.id;
			notify('Support ticket opened');
			await loadTab('support');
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
			await loadTab('support', true, $.get(activeTicket).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function ticketAction(action) {
		if (!$.get(activeTicket)) return;

		if (action === 'transfer') {
			$.set(transferUid, '');
			$.set(showTransfer, true);

			return;
		}

		try {
			await api('POST', `/api/v1/support/tickets/${encodeURIComponent($.get(activeTicket).id)}/action`, { action });
			notify(`Ticket ${action} completed`);
			await loadTab('support', true, $.get(activeTicket).id);
		} catch(err) {
			notify(err.message, true);
		}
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

	var fragment = root_11();
	var div = $.first_child(fragment);
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var div_4 = $.sibling($.child(div_3), 2);
	var button = $.child(div_4);

	$.reset(div_4);
	$.reset(div_3);

	var div_5 = $.sibling(div_3, 2);
	var node = $.child(div_5);

	{
		var consequent = ($$anchor) => {
			var div_6 = root_1();

			$.each(
				div_6,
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
					var button_1 = root();
					var text = $.child(button_1, true);

					$.reset(button_1);

					$.template_effect(() => {
						$.set_class(button_1, 1, `button button-sm ${$.get(queueFilter) === k() ? '' : 'button-outline'}`);
						$.set_text(text, lbl());
					});

					$.delegated('click', button_1, () => {
						$.set(queueFilter, k(), true);
					});

					$.append($$anchor, button_1);
				}
			);

			$.reset(div_6);
			$.append($$anchor, div_6);
		};

		var d = $.derived(() => isStaff());

		$.if(node, ($$render) => {
			if ($.get(d)) $$render(consequent);
		});
	}

	var div_7 = $.sibling(node, 2);

	$.each(
		div_7,
		21,
		() => $.get(filteredTickets),
		(t) => t.id,
		($$anchor, t) => {
			var button_2 = root_2();
			var div_8 = $.child(button_2);
			var strong = $.child(div_8);
			var text_1 = $.child(strong, true);

			$.reset(strong);

			var span = $.sibling(strong, 2);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(div_8);

			var div_9 = $.sibling(div_8, 2);
			var text_3 = $.child(div_9, true);

			$.reset(div_9);
			$.reset(button_2);

			$.template_effect(() => {
				$.set_style(button_2, `text-align: left; padding: 0.75rem; cursor: pointer; border-color: ${$.get(t).id === store.data.activeTicketId ? 'var(--primary)' : 'var(--border)'}`);
				$.set_text(text_1, $.get(t).subject);
				$.set_class(span, 1, `badge ${$.get(t).status === 'closed' ? 'badge-outline' : 'badge-secondary'}`);
				$.set_text(text_2, $.get(t).status);
				$.set_text(text_3, $.get(t).id);
			});

			$.delegated('click', button_2, () => selectTicket($.get(t).id));
			$.append($$anchor, button_2);
		},
		($$anchor) => {
			var p = root_3();

			$.append($$anchor, p);
		}
	);

	$.reset(div_7);
	$.reset(div_5);
	$.reset(div_2);
	$.reset(div_1);

	var div_10 = $.sibling(div_1, 2);
	var node_1 = $.child(div_10);

	{
		var consequent_3 = ($$anchor) => {
			var div_11 = root_7();
			var div_12 = $.child(div_11);
			var div_13 = $.child(div_12);
			var text_4 = $.child(div_13, true);

			$.reset(div_13);

			var div_14 = $.sibling(div_13, 2);
			var text_5 = $.child(div_14);

			$.reset(div_14);

			var node_2 = $.sibling(div_14, 2);

			{
				var consequent_1 = ($$anchor) => {
					var div_15 = root_4();
					var div_16 = $.child(div_15);
					var button_3 = $.child(div_16);
					var button_4 = $.sibling(button_3, 2);
					var button_5 = $.sibling(button_4, 2);

					$.reset(div_16);
					$.reset(div_15);
					$.delegated('click', button_3, () => ticketAction('take'));
					$.delegated('click', button_4, () => ticketAction('transfer'));
					$.delegated('click', button_5, () => ticketAction('close'));
					$.append($$anchor, div_15);
				};

				var d_1 = $.derived(() => isStaff() && $.get(activeTicket).status !== 'closed');

				$.if(node_2, ($$render) => {
					if ($.get(d_1)) $$render(consequent_1);
				});
			}

			$.reset(div_12);

			var div_17 = $.sibling(div_12, 2);
			var div_18 = $.child(div_17);

			$.each(div_18, 21, () => store.data.supportMessages, (m) => m.id, ($$anchor, m) => {
				var div_19 = root_5();
				var div_20 = $.child(div_19);
				var strong_1 = $.child(div_20);
				var text_6 = $.child(strong_1, true);

				$.reset(strong_1);
				$.reset(div_20);

				var div_21 = $.sibling(div_20, 2);
				var text_7 = $.child(div_21, true);

				$.reset(div_21);
				$.reset(div_19);

				$.template_effect(() => {
					$.set_text(text_6, $.get(m).sender_kind);
					$.set_text(text_7, $.get(m).body);
				});

				$.append($$anchor, div_19);
			});

			$.reset(div_18);

			var node_3 = $.sibling(div_18, 2);

			{
				var consequent_2 = ($$anchor) => {
					var form = root_6();
					var div_22 = $.child(form);
					var div_23 = $.child(div_22);
					var textarea = $.sibling($.child(div_23), 2);

					$.remove_textarea_child(textarea);
					$.reset(div_23);
					$.next(2);
					$.reset(div_22);
					$.reset(form);
					$.event('submit', form, sendReply);
					$.bind_value(textarea, () => $.get(replyBody), ($$value) => $.set(replyBody, $$value));
					$.append($$anchor, form);
				};

				$.if(node_3, ($$render) => {
					if ($.get(activeTicket).status !== 'closed') $$render(consequent_2);
				});
			}

			$.reset(div_17);
			$.reset(div_11);

			$.template_effect(() => {
				$.set_text(text_4, $.get(activeTicket).subject);
				$.set_text(text_5, `Status: ${$.get(activeTicket).status ?? ''}`);
			});

			$.append($$anchor, div_11);
		};

		var alternate = ($$anchor) => {
			var div_24 = root_8();

			$.append($$anchor, div_24);
		};

		$.if(node_1, ($$render) => {
			if ($.get(activeTicket)) $$render(consequent_3); else $$render(alternate, -1);
		});
	}

	$.reset(div_10);
	$.reset(div);

	var node_4 = $.sibling(div, 2);

	Dialog(node_4, {
		get open() {
			return $.get(showNew);
		},
		title: 'Open Support Ticket',
		onclose: () => {
			$.set(showNew, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_1 = root_9();
			var div_25 = $.child(form_1);
			var div_26 = $.child(div_25);
			var input = $.sibling($.child(div_26));

			$.remove_input_defaults(input);
			$.reset(div_26);

			var div_27 = $.sibling(div_26, 2);
			var textarea_1 = $.sibling($.child(div_27));

			$.remove_textarea_child(textarea_1);
			$.reset(div_27);

			var div_28 = $.sibling(div_27, 2);
			var button_6 = $.child(div_28);

			$.next(2);
			$.reset(div_28);
			$.reset(div_25);
			$.reset(form_1);
			$.event('submit', form_1, createTicket);
			$.bind_value(input, () => $.get(subj), ($$value) => $.set(subj, $$value));
			$.bind_value(textarea_1, () => $.get(firstMsg), ($$value) => $.set(firstMsg, $$value));

			$.delegated('click', button_6, () => {
				$.set(showNew, false);
			});

			$.append($$anchor, form_1);
		},
		$$slots: { default: true }
	});

	var node_5 = $.sibling(node_4, 2);

	Dialog(node_5, {
		get open() {
			return $.get(showTransfer);
		},
		title: 'Transfer Support Ticket',
		description: 'Enter the target staff user ID to transfer this ticket.',
		maxWidth: '28rem',
		onclose: () => {
			$.set(showTransfer, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_2 = root_10();
			var div_29 = $.child(form_2);
			var div_30 = $.child(div_29);
			var input_1 = $.sibling($.child(div_30));

			$.remove_input_defaults(input_1);
			$.reset(div_30);

			var div_31 = $.sibling(div_30, 2);
			var button_7 = $.child(div_31);

			$.next(2);
			$.reset(div_31);
			$.reset(div_29);
			$.reset(form_2);
			$.event('submit', form_2, submitTransfer);
			$.bind_value(input_1, () => $.get(transferUid), ($$value) => $.set(transferUid, $$value));

			$.delegated('click', button_7, () => {
				$.set(showTransfer, false);
			});

			$.append($$anchor, form_2);
		},
		$$slots: { default: true }
	});

	$.delegated('click', button, () => {
		$.set(showNew, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
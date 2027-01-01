import * as $ from 'svelte/internal/client';
import { store, api, notify } from "/components/store.js";

var root = $.from_html(`<tr><td class="as-mono" style="font-size: var(--text-xs)"> </td><td style="font-size: var(--text-xs)"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono" style="font-size: var(--text-xs)"> </td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="4" class="as-muted">No matching audit events found.</td></tr>`);
var root_2 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Audit Log</h1> <p class="as-page-desc">Immutable record of authentication, cluster, DNS, and workload mutations.</p></div> <form class="cluster" style="--cluster-gap: 0.5rem"><input class="input" type="search" style="width: 15rem" placeholder="Filter actor, action, target…"/> <button class="button button-outline button-sm" type="submit">Search</button></form></header> <div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Previous</button> <button class="button button-outline button-sm" type="button">Next</button></div></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead><tbody></tbody></table></div></div></div>`, 1);

export default function AuditView($$anchor, $$props) {
	$.push($$props, true);

	let q = $.state('');
	let page = $.state(0);
	const PAGE_SIZE = 50;

	async function fetchAudit(nextPage = 0) {
		$.set(page, Math.max(0, nextPage), true);

		const params = new URLSearchParams();

		params.set('limit', String(PAGE_SIZE));
		params.set('offset', String($.get(page) * PAGE_SIZE));

		if ($.get(q).trim()) params.set('q', $.get(q).trim());

		try {
			store.data.audit = await api('GET', `/api/v1/audit?${params.toString()}`);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function submitSearch(e) {
		e.preventDefault();
		fetchAudit(0);
	}

	var fragment = root_2();
	var header = $.first_child(fragment);
	var form = $.sibling($.child(header), 2);
	var input = $.child(form);

	$.remove_input_defaults(input);
	$.next(2);
	$.reset(form);
	$.reset(header);

	var div = $.sibling(header, 2);
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var text = $.child(div_2);

	$.reset(div_2);

	var div_3 = $.sibling(div_2, 2);
	var div_4 = $.child(div_3);
	var button = $.child(div_4);
	var button_1 = $.sibling(button, 2);

	$.reset(div_4);
	$.reset(div_3);
	$.reset(div_1);

	var div_5 = $.sibling(div_1, 2);
	var div_6 = $.child(div_5);
	var table = $.child(div_6);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => store.data.audit,
		(a) => a.id,
		($$anchor, a) => {
			var tr = root();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_2 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span = $.child(td_2);
			var text_3 = $.child(span, true);

			$.reset(span);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_4 = $.child(td_3, true);

			$.reset(td_3);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text_1, $0);
					$.set_text(text_2, $.get(a).actor_email || $.get(a).actor_user_id);
					$.set_text(text_3, $.get(a).action);
					$.set_text(text_4, $.get(a).target);
				},
				[
					() => $.get(a).created_at
						? new Date($.get(a).created_at).toISOString().replace('T', ' ').slice(0, 19)
						: '—'
				]
			);

			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_1();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_6);
	$.reset(div_5);
	$.reset(div);

	$.template_effect(() => {
		$.set_text(text, `Events (Page ${$.get(page) + 1})`);
		button.disabled = $.get(page) === 0;
		button_1.disabled = store.data.audit.length < PAGE_SIZE;
	});

	$.event('submit', form, submitSearch);
	$.bind_value(input, () => $.get(q), ($$value) => $.set(q, $$value));
	$.delegated('click', button, () => fetchAudit($.get(page) - 1));
	$.delegated('click', button_1, () => fetchAudit($.get(page) + 1));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
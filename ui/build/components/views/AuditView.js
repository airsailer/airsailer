import 'svelte/internal/flags/legacy';
import * as $ from 'svelte/internal/client';
import { store } from "/components/store.js";

var root = $.from_html(`<tr><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono" style="font-size: var(--text-xs)"> </td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="4" class="as-muted">No audit events recorded yet.</td></tr>`);
var root_2 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Audit Log</div> <div class="card-description">Immutable record of authentication, cluster, DNS, and workload mutations.</div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead><tbody></tbody></table></div></div></div>`);

export default function AuditView($$anchor, $$props) {
	$.push($$props, false);
	$.init();

	var div = root_2();
	var div_1 = $.sibling($.child(div), 2);
	var div_2 = $.child(div_1);
	var table = $.child(div_2);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		5,
		() => store.data.audit,
		(a) => a.id,
		($$anchor, a) => {
			var tr = root();
			var td = $.child(tr);
			var text = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_1 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span = $.child(td_2);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_3 = $.child(td_3, true);

			$.reset(td_3);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text, $0);
					$.set_text(text_1, $.get(a).actor_user_id);
					$.set_text(text_2, $.get(a).action);
					$.set_text(text_3, $.get(a).target);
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
	$.reset(div_2);
	$.reset(div_1);
	$.reset(div);
	$.append($$anchor, div);
	$.pop();
}
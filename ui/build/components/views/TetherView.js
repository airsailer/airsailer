import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<button class="button button-destructive button-sm" type="button">Revoke</button>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td><span> </span></td><td class="as-mono"> </td><td><!></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="5" class="as-muted">No Tether devices enrolled yet.</td></tr>`);
var root_3 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><div class="alert"><div class="alert-title">Run on your workstation:</div></div> <pre class="as-pre"> </pre> <div class="cluster" style="justify-content: flex-end"><button class="button" type="button">Done</button></div></div>`);
var root_4 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="tt_n">Device Name</label><input class="input" id="tt_n" placeholder="laptop-main" required=""/></div> <div class="field"><label class="label" for="tt_ip">Workstation Public IP</label><input class="input as-mono" id="tt_ip" placeholder="203.0.113.10" required=""/></div> <div class="field"><label class="label" for="tt_ttl">TTL (seconds, 60–900)</label><input class="input" id="tt_ttl" type="number" min="60" max="900"/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Issue Enrollment Ticket</button></div></div></form>`);
var root_5 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Enroll Tether Device"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Enroll Tether Workstation</div></div> <div class="card-content"><!></div></div></div>`);
var root_6 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Airsailer Tether Devices</div> <div class="card-description">Zero-trust mTLS workstation access. Once at least one device is enrolled, admin and staff logins are locked exclusively to Tether.</div> <div class="card-action"><button class="button button-sm" type="button">+ Enroll Tether Device</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Device</th><th>Serial</th><th>Status</th><th>Expires</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function TetherView($$anchor, $$props) {
	$.push($$props, true);

	let showEnroll = $.state(false);
	let devName = $.state('');
	let expIp = $.state('');
	let ttl = $.state(300);
	let enrollResult = $.state(null);

	async function issueTicket(e) {
		e.preventDefault();

		try {
			$.set(
				enrollResult,
				await api('POST', '/api/v1/tether/tickets', {
					device_name: $.get(devName).trim(),
					expected_ip: $.get(expIp).trim(),
					ttl_seconds: Number($.get(ttl)) || 300
				}),
				true
			);

			notify(`Tether ticket issued for '${$.get(devName)}'`);
			await loadTab('tether');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function revokeDevice(d) {
		openConfirm(`Revoke Tether device '${d.name}'?`, 'This workstation will immediately lose access to the mTLS admin tunnel on port 9445.', 'Revoke Device', async () => {
			try {
				await api('DELETE', `/api/v1/tether/devices/${encodeURIComponent(d.id)}`);
				notify(`Revoked '${d.name}'`);
				await loadTab('tether');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_6();
	var div = $.first_child(fragment);
	var div_1 = $.child(div);
	var div_2 = $.sibling($.child(div_1), 4);
	var button = $.child(div_2);

	$.reset(div_2);
	$.reset(div_1);

	var div_3 = $.sibling(div_1, 2);
	var div_4 = $.child(div_3);
	var table = $.child(div_4);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => store.data.tether,
		(d) => d.id,
		($$anchor, d) => {
			var tr = root_1();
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

			var td_4 = $.sibling(td_3);
			var node = $.child(td_4);

			{
				var consequent = ($$anchor) => {
					var button_1 = root();

					$.delegated('click', button_1, () => revokeDevice($.get(d)));
					$.append($$anchor, button_1);
				};

				$.if(node, ($$render) => {
					if (!$.get(d).revoked) $$render(consequent);
				});
			}

			$.reset(td_4);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text, $.get(d).name);
					$.set_text(text_1, $.get(d).serial_hex);
					$.set_class(span, 1, `badge ${$.get(d).revoked ? 'badge-destructive' : 'badge-secondary'}`);
					$.set_text(text_2, $.get(d).revoked ? 'Revoked' : 'Active');
					$.set_text(text_3, $0);
				},
				[
					() => $.get(d).expires_at
						? new Date($.get(d).expires_at).toISOString().slice(0, 10)
						: '—'
				]
			);

			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_4);
	$.reset(div_3);
	$.reset(div);

	var node_1 = $.sibling(div, 2);

	{
		var consequent_2 = ($$anchor) => {
			var div_5 = root_5();
			var div_6 = $.child(div_5);
			var div_7 = $.sibling($.child(div_6), 2);
			var node_2 = $.child(div_7);

			{
				var consequent_1 = ($$anchor) => {
					var div_8 = root_3();
					var pre = $.sibling($.child(div_8), 2);
					var text_4 = $.child(pre, true);

					$.reset(pre);

					var div_9 = $.sibling(pre, 2);
					var button_2 = $.child(div_9);

					$.reset(div_9);
					$.reset(div_8);
					$.template_effect(() => $.set_text(text_4, $.get(enrollResult).enroll_command));

					$.delegated('click', button_2, () => {
						$.set(showEnroll, false);
					});

					$.append($$anchor, div_8);
				};

				var alternate = ($$anchor) => {
					var form = root_4();
					var div_10 = $.child(form);
					var div_11 = $.child(div_10);
					var input = $.sibling($.child(div_11));

					$.remove_input_defaults(input);
					$.reset(div_11);

					var div_12 = $.sibling(div_11, 2);
					var input_1 = $.sibling($.child(div_12));

					$.remove_input_defaults(input_1);
					$.reset(div_12);

					var div_13 = $.sibling(div_12, 2);
					var input_2 = $.sibling($.child(div_13));

					$.remove_input_defaults(input_2);
					$.reset(div_13);

					var div_14 = $.sibling(div_13, 2);
					var button_3 = $.child(div_14);

					$.next(2);
					$.reset(div_14);
					$.reset(div_10);
					$.reset(form);
					$.event('submit', form, issueTicket);
					$.bind_value(input, () => $.get(devName), ($$value) => $.set(devName, $$value));
					$.bind_value(input_1, () => $.get(expIp), ($$value) => $.set(expIp, $$value));
					$.bind_value(input_2, () => $.get(ttl), ($$value) => $.set(ttl, $$value));

					$.delegated('click', button_3, () => {
						$.set(showEnroll, false);
					});

					$.append($$anchor, form);
				};

				$.if(node_2, ($$render) => {
					if ($.get(enrollResult)) $$render(consequent_1); else $$render(alternate, -1);
				});
			}

			$.reset(div_7);
			$.reset(div_6);
			$.reset(div_5);
			$.append($$anchor, div_5);
		};

		$.if(node_1, ($$render) => {
			if ($.get(showEnroll)) $$render(consequent_2);
		});
	}

	$.delegated('click', button, () => {
		$.set(enrollResult, null);
		$.set(showEnroll, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
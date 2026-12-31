import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-outline"> </span></td><td><span class="badge badge-secondary"> </span></td><td class="as-mono"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><button class="button button-destructive button-sm" type="button">Delete</button></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="6" class="as-muted">No proxies in this project yet.</td></tr>`);
var root_2 = $.from_html(`<option> </option>`);
var root_3 = $.from_html(`<div class="field"><label class="label" for="px_dom">Domains (comma-separated)</label><input class="input as-mono" id="px_dom" placeholder="app.example.com" required=""/></div> <div class="field"><label class="label" for="px_cert">TLS Certificate (optional)</label> <select class="select" id="px_cert"><option>None (HTTP)</option><!></select></div>`, 1);
var root_4 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Proxy"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Create HA Proxy</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="px_n">Proxy Name</label><input class="input" id="px_n" placeholder="web-edge" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="px_k">Kind</label><select class="select" id="px_k"><option>HTTP(S)</option><option>TCP</option></select></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="px_v">Visibility</label><select class="select" id="px_v"><option>Public</option><option>Private</option></select></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="px_lp">Listen Port</label><input class="input" id="px_lp" type="number" min="1" max="65535" required=""/></div></div></div> <!> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="px_bip">Backend IP</label><input class="input as-mono" id="px_bip" placeholder="10.100.1.2" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="px_bp">Backend Port</label><input class="input" id="px_bp" type="number" min="1" max="65535" required=""/></div></div></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Proxy</button></div></div></form></div></div></div>`);
var root_5 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Applications & HA Proxies</div> <div class="card-description">Same-host-first Nginx HTTP(S) and TCP Stream proxies with automatic TLS termination.</div> <div class="card-action"><button class="button button-sm" type="button">+ New Proxy</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Kind</th><th>Visibility</th><th>Port</th><th>Domains</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function AppsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let pName = $.state('');
	let pKind = $.state('http');
	let pVis = $.state('public');
	let pDomains = $.state('');
	let pListenPort = $.state(443);
	let pBackendIp = $.state('');
	let pBackendPort = $.state(8080);
	let pCertId = $.state('');

	function fmtCertLabel(ct) {
		try {
			const arr = JSON.parse(ct.domains_json || '[]');

			if (Array.isArray(arr) && arr.length) return arr.join(', ');
		} catch {}

		return ct.id;
	}

	let projectProxies = $.derived(() => store.activeProject
		? store.data.applications.filter((p) => p.project_id === store.activeProject)
		: store.data.applications);

	async function createProxy(e) {
		e.preventDefault();

		const doms = $.get(pKind) === 'http'
			? $.get(pDomains).split(',').map((s) => s.trim()).filter(Boolean)
			: [];

		const payload = {
			project_id: store.activeProject,
			name: $.get(pName).trim(),
			kind: $.get(pKind),
			visibility: $.get(pVis),
			listen_port: Number($.get(pListenPort)),
			domains_json: JSON.stringify(doms),
			backends_json: JSON.stringify([
				{
					ip: $.get(pBackendIp).trim(),
					port: Number($.get(pBackendPort))
				}
			]),
			certificate_id: $.get(pCertId)
		};

		try {
			await api('POST', '/api/v1/proxies', payload);
			$.set(showCreate, false);
			$.set(pName, '');
			$.set(pDomains, '');
			$.set(pBackendIp, '');
			notify('Application proxy created');
			await loadTab('applications');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteProxy(p) {
		openConfirm(`Delete proxy '${p.name}'?`, 'Nginx routing rules for this proxy will be removed from all host nodes.', 'Delete Proxy', async () => {
			try {
				await api('DELETE', `/api/v1/proxies/${encodeURIComponent(p.id)}`);
				notify(`Proxy '${p.name}' deleted`);
				await loadTab('applications');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_5();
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
		() => $.get(projectProxies),
		(p) => p.id,
		($$anchor, p) => {
			var tr = root();
			var td = $.child(tr);
			var text = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span = $.child(td_1);
			var text_1 = $.child(span, true);

			$.reset(span);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span_1 = $.child(td_2);
			var text_2 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_3 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var text_4 = $.child(td_4, true);

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var button_1 = $.child(td_5);

			$.reset(td_5);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text, $.get(p).name);
				$.set_text(text_1, $.get(p).kind);
				$.set_text(text_2, $.get(p).visibility);
				$.set_text(text_3, $.get(p).listen_port);
				$.set_text(text_4, $.get(p).domains_json);
			});

			$.delegated('click', button_1, () => deleteProxy($.get(p)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_1();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_4);
	$.reset(div_3);
	$.reset(div);

	var node = $.sibling(div, 2);

	{
		var consequent_1 = ($$anchor) => {
			var div_5 = root_4();
			var div_6 = $.child(div_5);
			var div_7 = $.sibling($.child(div_6), 2);
			var form = $.child(div_7);
			var div_8 = $.child(form);
			var div_9 = $.child(div_8);
			var input = $.sibling($.child(div_9));

			$.remove_input_defaults(input);
			$.reset(div_9);

			var div_10 = $.sibling(div_9, 2);
			var div_11 = $.child(div_10);
			var div_12 = $.child(div_11);
			var select = $.sibling($.child(div_12));
			var option = $.child(select);

			option.value = option.__value = 'http';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'tcp';
			$.reset(select);
			$.reset(div_12);
			$.reset(div_11);

			var div_13 = $.sibling(div_11, 2);
			var div_14 = $.child(div_13);
			var select_1 = $.sibling($.child(div_14));
			var option_2 = $.child(select_1);

			option_2.value = option_2.__value = 'public';

			var option_3 = $.sibling(option_2);

			option_3.value = option_3.__value = 'private';
			$.reset(select_1);
			$.reset(div_14);
			$.reset(div_13);

			var div_15 = $.sibling(div_13, 2);
			var div_16 = $.child(div_15);
			var input_1 = $.sibling($.child(div_16));

			$.remove_input_defaults(input_1);
			$.reset(div_16);
			$.reset(div_15);
			$.reset(div_10);

			var node_1 = $.sibling(div_10, 2);

			{
				var consequent = ($$anchor) => {
					var fragment_1 = root_3();
					var div_17 = $.first_child(fragment_1);
					var input_2 = $.sibling($.child(div_17));

					$.remove_input_defaults(input_2);
					$.reset(div_17);

					var div_18 = $.sibling(div_17, 2);
					var select_2 = $.sibling($.child(div_18), 2);
					var option_4 = $.child(select_2);

					option_4.value = option_4.__value = '';

					var node_2 = $.sibling(option_4);

					$.each(node_2, 17, () => store.data.certificates, (ct) => ct.id, ($$anchor, ct) => {
						var option_5 = root_2();
						var text_5 = $.child(option_5);

						$.reset(option_5);

						var option_5_value = {};

						$.template_effect(
							($0) => {
								$.set_text(text_5, `${$0 ?? ''} (${$.get(ct).mode ?? ''})`);

								if (option_5_value !== (option_5_value = $.get(ct).id)) {
									option_5.value = (option_5.__value = $.get(ct).id) ?? '';
								}
							},
							[() => fmtCertLabel($.get(ct))]
						);

						$.append($$anchor, option_5);
					});

					$.reset(select_2);
					$.reset(div_18);
					$.bind_value(input_2, () => $.get(pDomains), ($$value) => $.set(pDomains, $$value));
					$.bind_select_value(select_2, () => $.get(pCertId), ($$value) => $.set(pCertId, $$value));
					$.append($$anchor, fragment_1);
				};

				$.if(node_1, ($$render) => {
					if ($.get(pKind) === 'http') $$render(consequent);
				});
			}

			var div_19 = $.sibling(node_1, 2);
			var div_20 = $.child(div_19);
			var div_21 = $.child(div_20);
			var input_3 = $.sibling($.child(div_21));

			$.remove_input_defaults(input_3);
			$.reset(div_21);
			$.reset(div_20);

			var div_22 = $.sibling(div_20, 2);
			var div_23 = $.child(div_22);
			var input_4 = $.sibling($.child(div_23));

			$.remove_input_defaults(input_4);
			$.reset(div_23);
			$.reset(div_22);
			$.reset(div_19);

			var div_24 = $.sibling(div_19, 2);
			var button_2 = $.child(div_24);

			$.next(2);
			$.reset(div_24);
			$.reset(div_8);
			$.reset(form);
			$.reset(div_7);
			$.reset(div_6);
			$.reset(div_5);
			$.event('submit', form, createProxy);
			$.bind_value(input, () => $.get(pName), ($$value) => $.set(pName, $$value));
			$.bind_select_value(select, () => $.get(pKind), ($$value) => $.set(pKind, $$value));
			$.bind_select_value(select_1, () => $.get(pVis), ($$value) => $.set(pVis, $$value));
			$.bind_value(input_1, () => $.get(pListenPort), ($$value) => $.set(pListenPort, $$value));
			$.bind_value(input_3, () => $.get(pBackendIp), ($$value) => $.set(pBackendIp, $$value));
			$.bind_value(input_4, () => $.get(pBackendPort), ($$value) => $.set(pBackendPort, $$value));

			$.delegated('click', button_2, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_5);
		};

		$.if(node, ($$render) => {
			if ($.get(showCreate)) $$render(consequent_1);
		});
	}

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
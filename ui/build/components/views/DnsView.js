import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, notify, openConfirm, loadTab, copyText } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button class="button button-ghost button-sm" type="button" style="margin-left: 0.25rem">Copy</button>`);
var root_1 = $.from_html(`<button class="button button-outline button-sm" type="button">Verify NS</button>`);
var root_2 = $.from_html(`<tr><td><button class="button button-ghost button-sm" type="button"><strong class="as-mono"> </strong></button></td><td><span> </span></td><td class="as-mono" style="font-size: var(--text-xs)"><span> </span> <!></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><!> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_3 = $.from_html(`<tr><td colspan="4" class="as-muted">No DNS zones in this project yet.</td></tr>`);
var root_4 = $.from_html(`<tr><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono" style="max-width: 22rem; overflow: hidden; text-overflow: ellipsis"> </td><td class="as-mono"> </td><td class="as-mono"> </td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_5 = $.from_html(`<tr><td colspan="6" class="as-muted">No DNS records yet.</td></tr>`);
var root_6 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><div class="cluster" style="--cluster-gap: 0.5rem"><input class="input" type="search" style="width: 12rem" placeholder="Filter records…"/> <button class="button button-outline button-sm" type="button">Export BIND</button> <button class="button button-outline button-sm" type="button">Import BIND</button> <button class="button button-sm" type="button">+ Add Record</button></div></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Type</th><th>Value</th><th>TTL</th><th>Priority</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_7 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="zn_d">Domain Name</label><input class="input as-mono" id="zn_d" placeholder="example.com" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Zone</button></div></div></form>`);
var root_8 = $.from_html(`<form><div class="field-group"><div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="dr_n">Name</label><input class="input as-mono" id="dr_n" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="dr_t">Type</label> <select class="select" id="dr_t"><option>A</option><option>AAAA</option><option>CNAME</option><option>TXT</option><option>MX</option><option>SRV</option><option>CAA</option></select></div></div></div> <div class="field"><label class="label" for="dr_v">Value</label><input class="input as-mono" id="dr_v" placeholder="147.135.39.208" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="dr_ttl">TTL</label><input class="input" id="dr_ttl" type="number" min="60"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="dr_pr">Priority (MX/SRV)</label><input class="input" id="dr_pr" type="number" min="0"/></div></div></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit"> </button></div></div></form>`);
var root_9 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="bind_txt">BIND Text Zonefile</label> <textarea class="textarea as-mono" id="bind_txt" rows="8" placeholder="$TTL 300 @ IN A 203.0.113.10" required=""></textarea></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Import Records</button></div></div></form>`);
var root_10 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Managed DNS</h1></div> <div><button class="button button-sm" type="button">+ Add Domain</button></div></header> <div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Domain</th><th>Status</th><th>Assigned Nameservers</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!></div> <!> <!> <!>`, 1);

export default function DnsView($$anchor, $$props) {
	$.push($$props, true);

	let showZoneModal = $.state(false);
	let showRecModal = $.state(false);
	let editingRecId = $.state('');
	let showBindModal = $.state(false);
	let recSearch = $.state('');
	let zDomain = $.state('');
	let rName = $.state('@');
	let rType = $.state('A');
	let rValue = $.state('');
	let rTtl = $.state(300);
	let rPrio = $.state(0);
	let bindText = $.state('');

	function parseNsList(raw) {
		try {
			const arr = JSON.parse(raw || '[]');

			return Array.isArray(arr) ? arr : [];
		} catch {
			return [];
		}
	}

	let activeZone = $.derived(() => store.data.dns.find((z) => z.id === store.data.activeZoneId) || null);

	let filteredRecords = $.derived(() => store.data.dnsRecords.filter((r) => {
		const q = $.get(recSearch).trim().toLowerCase();

		return !q || `${r.name} ${r.rtype} ${r.value}`.toLowerCase().includes(q);
	}));

	function openNewRecord() {
		$.set(editingRecId, '');
		$.set(rName, '@');
		$.set(rType, 'A');
		$.set(rValue, '');
		$.set(rTtl, 300);
		$.set(rPrio, 0);
		$.set(showRecModal, true);
	}

	function openEditRecord(rec) {
		$.set(editingRecId, rec.id, true);
		$.set(rName, rec.name || '@', true);
		$.set(rType, rec.rtype || 'A', true);
		$.set(rValue, rec.value || '', true);
		$.set(rTtl, rec.ttl || 300, true);
		$.set(rPrio, rec.priority || 0, true);
		$.set(showRecModal, true);
	}

	async function exportBind() {
		if (!$.get(activeZone)) return;

		try {
			const r = await api('GET', `/api/v1/dns/zones/${encodeURIComponent($.get(activeZone).id)}/zonefile`);

			await copyText(r.zonefile || '', `BIND zonefile for '${$.get(activeZone).domain}' copied`);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function selectZone(id) {
		store.data.activeZoneId = id;
		goto('/dns/' + encodeURIComponent(id));
	}

	async function createZone(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/dns/zones', {
				project_id: store.activeProject,
				domain: $.get(zDomain).trim(),
				provider: 'nsd'
			});

			$.set(showZoneModal, false);
			$.set(zDomain, '');
			store.data.activeZoneId = r.id;
			notify(`Zone '${r.domain}' added (${r.status})`);
			await loadTab('dns');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function verifyZone(z) {
		try {
			const r = await api('POST', `/api/v1/dns/zones/${encodeURIComponent(z.id)}/verify`, {});

			notify(
				r.verified
					? `Zone '${z.domain}' verified & active!`
					: r.message || 'Nameserver delegation not yet detected',
				!r.verified
			);

			await loadTab('dns');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteZone(z) {
		openConfirm(`Delete DNS zone '${z.domain}'?`, 'All records in this zone will be permanently removed.', 'Delete Zone', async () => {
			try {
				await api('DELETE', `/api/v1/dns/zones/${encodeURIComponent(z.id)}`);
				store.data.activeZoneId = '';
				notify(`Zone '${z.domain}' deleted`);
				await loadTab('dns');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	async function createRecord(e) {
		e.preventDefault();

		if (!$.get(activeZone)) return;

		const payload = {
			name: $.get(rName).trim(),
			rtype: $.get(rType),
			value: $.get(rValue).trim(),
			ttl: Number($.get(rTtl)) || 300,
			priority: Number($.get(rPrio)) || 0
		};

		try {
			if ($.get(editingRecId)) {
				await api('PUT', `/api/v1/dns/zones/${encodeURIComponent($.get(activeZone).id)}/records/${encodeURIComponent($.get(editingRecId))}`, payload);
				notify('DNS record updated');
			} else {
				await api('POST', `/api/v1/dns/zones/${encodeURIComponent($.get(activeZone).id)}/records`, payload);
				notify('DNS record added');
			}

			$.set(showRecModal, false);
			$.set(editingRecId, '');
			$.set(rName, '@');
			$.set(rValue, '');
			await loadTab('dns', true, $.get(activeZone).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function importBind(e) {
		e.preventDefault();

		if (!$.get(activeZone)) return;

		try {
			const r = await api('POST', `/api/v1/dns/zones/${encodeURIComponent($.get(activeZone).id)}/import-bind`, { zonefile: $.get(bindText) });

			$.set(showBindModal, false);
			$.set(bindText, '');
			notify(`Imported ${r.imported} DNS records from BIND zonefile`);
			await loadTab('dns', true, $.get(activeZone).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteRecord(rec) {
		openConfirm(`Delete ${rec.rtype} record '${rec.name}'?`, 'This removes the record from the zone.', 'Delete Record', async () => {
			try {
				await api('DELETE', `/api/v1/dns/zones/${encodeURIComponent($.get(activeZone).id)}/records/${encodeURIComponent(rec.id)}`);
				notify('Record deleted');
				await loadTab('dns', true, $.get(activeZone).id);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_10();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var div_4 = $.child(div_3);
	var text = $.child(div_4);

	$.reset(div_4);
	$.reset(div_3);

	var div_5 = $.sibling(div_3, 2);
	var div_6 = $.child(div_5);
	var table = $.child(div_6);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => store.data.dns,
		(z) => z.id,
		($$anchor, z) => {
			const nsList = $.derived(() => parseNsList($.get(z).assigned_ns_json));
			var tr = root_2();
			var td = $.child(tr);
			var button_1 = $.child(td);
			var strong = $.child(button_1);
			var text_1 = $.child(strong, true);

			$.reset(strong);
			$.reset(button_1);
			$.reset(td);

			var td_1 = $.sibling(td);
			var span = $.child(td_1);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span_1 = $.child(td_2);
			var text_3 = $.child(span_1, true);

			$.reset(span_1);

			var node = $.sibling(span_1, 2);

			{
				var consequent = ($$anchor) => {
					var button_2 = root();

					$.delegated('click', button_2, () => copyText($.get(nsList).join('\n'), 'Nameservers copied'));
					$.append($$anchor, button_2);
				};

				$.if(node, ($$render) => {
					if ($.get(nsList).length > 0) $$render(consequent);
				});
			}

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var div_7 = $.child(td_3);
			var node_1 = $.child(div_7);

			{
				var consequent_1 = ($$anchor) => {
					var button_3 = root_1();

					$.delegated('click', button_3, () => verifyZone($.get(z)));
					$.append($$anchor, button_3);
				};

				$.if(node_1, ($$render) => {
					if ($.get(z).status !== 'active') $$render(consequent_1);
				});
			}

			var button_4 = $.sibling(node_1, 2);

			$.reset(div_7);
			$.reset(td_3);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_style(tr, $.get(z).id === store.data.activeZoneId ? 'background: var(--muted)' : '');
					$.set_text(text_1, $.get(z).domain);
					$.set_class(span, 1, `badge ${$.get(z).status === 'active' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_2, $.get(z).status);
					$.set_text(text_3, $0);
				},
				[() => $.get(nsList).join(', ') || '—']
			);

			$.delegated('click', button_1, () => selectZone($.get(z).id));
			$.delegated('click', button_4, () => deleteZone($.get(z)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_3();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_6);
	$.reset(div_5);
	$.reset(div_2);

	var node_2 = $.sibling(div_2, 2);

	{
		var consequent_2 = ($$anchor) => {
			var div_8 = root_6();
			var div_9 = $.child(div_8);
			var div_10 = $.child(div_9);
			var text_4 = $.child(div_10);

			$.reset(div_10);

			var div_11 = $.sibling(div_10, 2);
			var div_12 = $.child(div_11);
			var input = $.child(div_12);

			$.remove_input_defaults(input);

			var button_5 = $.sibling(input, 2);
			var button_6 = $.sibling(button_5, 2);
			var button_7 = $.sibling(button_6, 2);

			$.reset(div_12);
			$.reset(div_11);
			$.reset(div_9);

			var div_13 = $.sibling(div_9, 2);
			var div_14 = $.child(div_13);
			var table_1 = $.child(div_14);
			var tbody_1 = $.sibling($.child(table_1));

			$.each(
				tbody_1,
				21,
				() => $.get(filteredRecords),
				(rec) => rec.id,
				($$anchor, rec) => {
					var tr_2 = root_4();
					var td_4 = $.child(tr_2);
					var text_5 = $.child(td_4, true);

					$.reset(td_4);

					var td_5 = $.sibling(td_4);
					var span_2 = $.child(td_5);
					var text_6 = $.child(span_2, true);

					$.reset(span_2);
					$.reset(td_5);

					var td_6 = $.sibling(td_5);
					var text_7 = $.child(td_6, true);

					$.reset(td_6);

					var td_7 = $.sibling(td_6);
					var text_8 = $.child(td_7, true);

					$.reset(td_7);

					var td_8 = $.sibling(td_7);
					var text_9 = $.child(td_8, true);

					$.reset(td_8);

					var td_9 = $.sibling(td_8);
					var div_15 = $.child(td_9);
					var button_8 = $.child(div_15);
					var button_9 = $.sibling(button_8, 2);

					$.reset(div_15);
					$.reset(td_9);
					$.reset(tr_2);

					$.template_effect(() => {
						$.set_text(text_5, $.get(rec).name);
						$.set_text(text_6, $.get(rec).rtype);
						$.set_text(text_7, $.get(rec).value);
						$.set_text(text_8, $.get(rec).ttl);
						$.set_text(text_9, $.get(rec).rtype === 'MX' || $.get(rec).rtype === 'SRV' ? $.get(rec).priority : '—');
					});

					$.delegated('click', button_8, () => openEditRecord($.get(rec)));
					$.delegated('click', button_9, () => deleteRecord($.get(rec)));
					$.append($$anchor, tr_2);
				},
				($$anchor) => {
					var tr_3 = root_5();

					$.append($$anchor, tr_3);
				}
			);

			$.reset(tbody_1);
			$.reset(table_1);
			$.reset(div_14);
			$.reset(div_13);
			$.reset(div_8);
			$.template_effect(() => $.set_text(text_4, `Records — ${$.get(activeZone).domain ?? ''} (${$.get(filteredRecords).length ?? ''})`));
			$.bind_value(input, () => $.get(recSearch), ($$value) => $.set(recSearch, $$value));
			$.delegated('click', button_5, exportBind);

			$.delegated('click', button_6, () => {
				$.set(showBindModal, true);
			});

			$.delegated('click', button_7, openNewRecord);
			$.append($$anchor, div_8);
		};

		$.if(node_2, ($$render) => {
			if ($.get(activeZone)) $$render(consequent_2);
		});
	}

	$.reset(div_1);

	var node_3 = $.sibling(div_1, 2);

	Dialog(node_3, {
		get open() {
			return $.get(showZoneModal);
		},
		title: 'Add Domain',
		onclose: () => {
			$.set(showZoneModal, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_7();
			var div_16 = $.child(form);
			var div_17 = $.child(div_16);
			var input_1 = $.sibling($.child(div_17));

			$.remove_input_defaults(input_1);
			$.reset(div_17);

			var div_18 = $.sibling(div_17, 2);
			var button_10 = $.child(div_18);

			$.next(2);
			$.reset(div_18);
			$.reset(div_16);
			$.reset(form);
			$.event('submit', form, createZone);
			$.bind_value(input_1, () => $.get(zDomain), ($$value) => $.set(zDomain, $$value));

			$.delegated('click', button_10, () => {
				$.set(showZoneModal, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	var node_4 = $.sibling(node_3, 2);

	{
		let $0 = $.derived(() => `${$.get(editingRecId) ? 'Edit' : 'Add'} DNS Record — ${$.get(activeZone)?.domain || ''}`);

		Dialog(node_4, {
			get open() {
				return $.get(showRecModal);
			},

			get title() {
				return $.get($0);
			},

			onclose: () => {
				$.set(showRecModal, false);
			},

			children: ($$anchor, $$slotProps) => {
				var form_1 = root_8();
				var div_19 = $.child(form_1);
				var div_20 = $.child(div_19);
				var div_21 = $.child(div_20);
				var div_22 = $.child(div_21);
				var input_2 = $.sibling($.child(div_22));

				$.remove_input_defaults(input_2);
				$.reset(div_22);
				$.reset(div_21);

				var div_23 = $.sibling(div_21, 2);
				var div_24 = $.child(div_23);
				var select = $.sibling($.child(div_24), 2);
				var option = $.child(select);

				option.value = option.__value = 'A';

				var option_1 = $.sibling(option);

				option_1.value = option_1.__value = 'AAAA';

				var option_2 = $.sibling(option_1);

				option_2.value = option_2.__value = 'CNAME';

				var option_3 = $.sibling(option_2);

				option_3.value = option_3.__value = 'TXT';

				var option_4 = $.sibling(option_3);

				option_4.value = option_4.__value = 'MX';

				var option_5 = $.sibling(option_4);

				option_5.value = option_5.__value = 'SRV';

				var option_6 = $.sibling(option_5);

				option_6.value = option_6.__value = 'CAA';
				$.reset(select);
				$.reset(div_24);
				$.reset(div_23);
				$.reset(div_20);

				var div_25 = $.sibling(div_20, 2);
				var input_3 = $.sibling($.child(div_25));

				$.remove_input_defaults(input_3);
				$.reset(div_25);

				var div_26 = $.sibling(div_25, 2);
				var div_27 = $.child(div_26);
				var div_28 = $.child(div_27);
				var input_4 = $.sibling($.child(div_28));

				$.remove_input_defaults(input_4);
				$.reset(div_28);
				$.reset(div_27);

				var div_29 = $.sibling(div_27, 2);
				var div_30 = $.child(div_29);
				var input_5 = $.sibling($.child(div_30));

				$.remove_input_defaults(input_5);
				$.reset(div_30);
				$.reset(div_29);
				$.reset(div_26);

				var div_31 = $.sibling(div_26, 2);
				var button_11 = $.child(div_31);
				var button_12 = $.sibling(button_11, 2);
				var text_10 = $.child(button_12, true);

				$.reset(button_12);
				$.reset(div_31);
				$.reset(div_19);
				$.reset(form_1);
				$.template_effect(() => $.set_text(text_10, $.get(editingRecId) ? 'Save Record' : 'Add Record'));
				$.event('submit', form_1, createRecord);
				$.bind_value(input_2, () => $.get(rName), ($$value) => $.set(rName, $$value));
				$.bind_select_value(select, () => $.get(rType), ($$value) => $.set(rType, $$value));
				$.bind_value(input_3, () => $.get(rValue), ($$value) => $.set(rValue, $$value));
				$.bind_value(input_4, () => $.get(rTtl), ($$value) => $.set(rTtl, $$value));
				$.bind_value(input_5, () => $.get(rPrio), ($$value) => $.set(rPrio, $$value));

				$.delegated('click', button_11, () => {
					$.set(showRecModal, false);
				});

				$.append($$anchor, form_1);
			},
			$$slots: { default: true }
		});
	}

	var node_5 = $.sibling(node_4, 2);

	{
		let $0 = $.derived(() => `Import BIND Zonefile — ${$.get(activeZone)?.domain || ''}`);

		Dialog(node_5, {
			get open() {
				return $.get(showBindModal);
			},

			get title() {
				return $.get($0);
			},

			onclose: () => {
				$.set(showBindModal, false);
			},

			children: ($$anchor, $$slotProps) => {
				var form_2 = root_9();
				var div_32 = $.child(form_2);
				var div_33 = $.child(div_32);
				var textarea = $.sibling($.child(div_33), 2);

				$.remove_textarea_child(textarea);
				$.reset(div_33);

				var div_34 = $.sibling(div_33, 2);
				var button_13 = $.child(div_34);

				$.next(2);
				$.reset(div_34);
				$.reset(div_32);
				$.reset(form_2);
				$.event('submit', form_2, importBind);
				$.bind_value(textarea, () => $.get(bindText), ($$value) => $.set(bindText, $$value));

				$.delegated('click', button_13, () => {
					$.set(showBindModal, false);
				});

				$.append($$anchor, form_2);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => $.set_text(text, `DNS Zones (${store.data.dns.length ?? ''})`));

	$.delegated('click', button, () => {
		$.set(showZoneModal, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<tr><td class="as-mono" style="font-weight: 500"> </td><td class="as-mono"> </td><td><span class="badge badge-secondary"> </span></td><td><button class="button button-destructive button-sm" type="button">Remove</button></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="4" class="as-muted">No nameservers configured yet.</td></tr>`);
var root_2 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">DNS Service (Admin)</h1> <p class="as-page-desc">Enable or disable authoritative NSD DNS hosting and manage the platform nameserver pool.</p></div></header> <div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title">Platform Managed DNS Service (NSD)</div> <div class="card-description">Optional authoritative DNS service. When disabled, DNS navigation is hidden from tenants.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Managed DNS Service for Tenants</span></label> <div class="field"><label class="label" for="dns_base">Base Nameserver Subdomain</label> <input class="input as-mono" id="dns_base" placeholder="ns.airsailer.io" required=""/></div> <div><button class="button button-sm" type="submit">Save DNS Service Settings</button></div></div></form></div></div> <div class="card"><div class="card-header"><div class="card-title">Authoritative Nameserver Pool</div> <div class="card-description"> </div></div> <div class="card-content"><form style="margin-bottom: 1rem"><div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="ns_lbl">Label</label><input class="input as-mono" id="ns_lbl" placeholder="mountain" required=""/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="ns_ip">Public IPv4</label><input class="input as-mono" id="ns_ip" placeholder="147.135.39.208" required=""/></div></div> <div class="col col-1-3" style="display: flex; align-items: end"><button class="button button-sm" type="submit">+ Add Nameserver</button></div></div></form> <div class="table-wrap"><table class="table"><thead><tr><th>FQDN</th><th>Public IP</th><th>Status</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div></div>`, 1);

export default function AdminDnsView($$anchor, $$props) {
	$.push($$props, true);

	let enabled = $.state(false);
	let baseDomain = $.state('ns.airsailer.io');
	let nsLabel = $.state('');
	let nsIp = $.state('');

	$.user_effect(() => {
		if (store.data.adminDns) {
			$.set(enabled, Boolean(store.data.adminDns.dns_enabled), true);
			$.set(baseDomain, store.data.adminDns.dns_base_domain || 'ns.airsailer.io', true);
		}
	});

	async function saveService(e) {
		e.preventDefault();

		try {
			await api('PUT', '/api/v1/admin/dns-service', {
				dns_enabled: Boolean($.get(enabled)),
				dns_base_domain: $.get(baseDomain).trim()
			});

			store.features.dns_enabled = Boolean($.get(enabled));
			store.features.dns_base_domain = $.get(baseDomain).trim();
			notify('Managed DNS service settings saved');
			await loadTab('admin_dns');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function addNameserver(e) {
		e.preventDefault();

		try {
			await api('POST', '/api/v1/admin/dns-service/nameservers', { label: $.get(nsLabel).trim(), public_ip: $.get(nsIp).trim() });
			$.set(nsLabel, '');
			$.set(nsIp, '');
			notify('Authoritative nameserver added');
			await loadTab('admin_dns');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function removeNameserver(ns) {
		openConfirm(`Remove nameserver '${ns.fqdn}'?`, 'New zones will no longer be assigned this nameserver.', 'Remove Nameserver', async () => {
			try {
				await api('DELETE', `/api/v1/admin/dns-service/nameservers/${encodeURIComponent(ns.id)}`);
				notify(`Removed '${ns.fqdn}'`);
				await loadTab('admin_dns');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_2();
	var div = $.sibling($.first_child(fragment), 2);
	var div_1 = $.child(div);
	var div_2 = $.sibling($.child(div_1), 2);
	var form = $.child(div_2);
	var div_3 = $.child(form);
	var label = $.child(div_3);
	var input = $.child(label);

	$.remove_input_defaults(input);
	$.next(2);
	$.reset(label);

	var div_4 = $.sibling(label, 2);
	var input_1 = $.sibling($.child(div_4), 2);

	$.remove_input_defaults(input_1);
	$.reset(div_4);
	$.next(2);
	$.reset(div_3);
	$.reset(form);
	$.reset(div_2);
	$.reset(div_1);

	var div_5 = $.sibling(div_1, 2);
	var div_6 = $.child(div_5);
	var div_7 = $.sibling($.child(div_6), 2);
	var text = $.child(div_7);

	$.reset(div_7);
	$.reset(div_6);

	var div_8 = $.sibling(div_6, 2);
	var form_1 = $.child(div_8);
	var div_9 = $.child(form_1);
	var div_10 = $.child(div_9);
	var div_11 = $.child(div_10);
	var input_2 = $.sibling($.child(div_11));

	$.remove_input_defaults(input_2);
	$.reset(div_11);
	$.reset(div_10);

	var div_12 = $.sibling(div_10, 2);
	var div_13 = $.child(div_12);
	var input_3 = $.sibling($.child(div_13));

	$.remove_input_defaults(input_3);
	$.reset(div_13);
	$.reset(div_12);
	$.next(2);
	$.reset(div_9);
	$.reset(form_1);

	var div_14 = $.sibling(form_1, 2);
	var table = $.child(div_14);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => store.data.adminDns?.nameservers || [],
		(ns) => ns.id,
		($$anchor, ns) => {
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
			var button = $.child(td_3);

			$.reset(td_3);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text_1, $.get(ns).fqdn);
				$.set_text(text_2, $.get(ns).public_ip || '—');
				$.set_text(text_3, $.get(ns).enabled ? 'Active' : 'Disabled');
			});

			$.delegated('click', button, () => removeNameserver($.get(ns)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_1();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_14);
	$.reset(div_8);
	$.reset(div_5);
	$.reset(div);
	$.template_effect(() => $.set_text(text, `Assign named hosts (e.g. mountain, flowers, river) under ${$.get(baseDomain) ?? ''}. At least 3 nameservers enable multi-tenant distinct-pair verification.`));
	$.event('submit', form, saveService);
	$.bind_checked(input, () => $.get(enabled), ($$value) => $.set(enabled, $$value));
	$.bind_value(input_1, () => $.get(baseDomain), ($$value) => $.set(baseDomain, $$value));
	$.event('submit', form_1, addNameserver);
	$.bind_value(input_2, () => $.get(nsLabel), ($$value) => $.set(nsLabel, $$value));
	$.bind_value(input_3, () => $.get(nsIp), ($$value) => $.set(nsIp, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
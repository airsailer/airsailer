import * as $ from 'svelte/internal/client';
import { route } from "/_alumna/runtime.js";
import { store, api, notify, loadTab, fmtUsd, openConfirm } from "/components/store.js";

var root = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">SMTP Email Relay</div></div> <div class="card-content"><form><div class="field-group"><div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sm_h">SMTP Host</label><input class="input" id="sm_h" placeholder="smtp.postmarkapp.com"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_p">Port</label><input class="input" id="sm_p" type="number" min="1" max="65535"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_t">TLS Mode</label> <select class="select" id="sm_t"><option>STARTTLS</option><option>Implicit TLS (465)</option><option>None</option></select></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="sm_u">Username</label><input class="input" id="sm_u"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_pw"> </label><input class="input" id="sm_pw" type="password" placeholder="Leave blank to keep"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_f">From Address</label><input class="input" id="sm_f" placeholder="noreply@airsailer.io"/></div></div></div> <div><button class="button button-sm" type="submit">Save SMTP Settings</button></div></div></form></div></div>`);
var root_1 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Customer Support Ticketing</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Support Ticketing</span></label> <div><button class="button button-sm" type="submit">Save Support Setting</button></div></div></form></div></div>`);
var root_2 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Full-Backup Storage (Garage S3)</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; align-items: center; cursor: pointer"><input type="checkbox" class="checkbox"/> <span style="font-weight: 500">Enable Full-Backup Service</span></label> <div class="field"><label class="label" for="bk_ep">S3 / Garage Endpoint URL</label><input class="input as-mono" id="bk_ep" placeholder="https://s3.hil1.airsailer.io"/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="bk_bkt">Bucket</label><input class="input as-mono" id="bk_bkt"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="bk_reg">Region</label><input class="input as-mono" id="bk_reg"/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="bk_ak">Access Key</label><input class="input as-mono" id="bk_ak"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="bk_sk">Secret Key (blank = keep)</label><input class="input" id="bk_sk" type="password"/></div></div></div> <div class="field"><label class="label" for="bk_pr">Optional Price per GB (cents/mo)</label><input class="input" id="bk_pr" type="number" min="0"/></div> <div><button class="button button-sm" type="submit">Save Backup Settings</button></div></div></form></div></div>`);
var root_3 = $.from_html(`<option> </option>`);
var root_4 = $.from_html(`<tr><td class="as-mono"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono"> </td><td><button type="button"> </button></td><td style="font-size: var(--text-xs)"> </td><td><button class="button button-destructive button-sm" type="button">Remove</button></td></tr>`);
var root_5 = $.from_html(`<tr><td colspan="7" class="as-muted">No extra public IPs configured.</td></tr>`);
var root_6 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Dedicated &amp; Floating Public IP Pools</div></div> <div class="card-content"><form style="margin-bottom: 0.75rem"><div class="section" style="--gap: 0.5rem; align-items: end"><div class="col col-1-4"><div class="field"><label class="label" for="ip_nd">Node</label> <select class="select" id="ip_nd" required=""><option>Select node…</option><!></select></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="ip_addr">Public IPv4</label> <input class="input as-mono" id="ip_addr" placeholder="203.0.113.50" required=""/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="ip_kind">Kind</label> <select class="select" id="ip_kind"><option>Dedicated</option><option>Floating</option></select></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="ip_pr">Price (cents/mo)</label> <input class="input" id="ip_pr" type="number" min="0"/></div></div></div> <div style="margin-top: 0.5rem"><button class="button button-sm" type="submit">+ Add Public IP</button></div></form> <div class="table-wrap"><table class="table"><thead><tr><th>IP</th><th>Node</th><th>Kind</th><th>Price</th><th>Managed</th><th>Assigned</th><th></th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_7 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title"> </h1></div></header> <div class="stack" style="--stack-gap: 1rem"><!> <!> <!> <!></div>`, 1);

export default function AdminOpsView($$anchor, $$props) {
	$.push($$props, true);

	let section = $.derived(() => route.path === '/admin/email'
		? 'email'
		: route.path === '/admin/support'
			? 'support'
			: route.path === '/admin/backups'
				? 'backups'
				: route.path === '/admin/ips' ? 'ips' : 'all');

	let pageTitle = $.derived(() => $.get(section) === 'email'
		? 'Email (SMTP)'
		: $.get(section) === 'support'
			? 'Support Desk'
			: $.get(section) === 'backups'
				? 'Backup Service'
				: $.get(section) === 'ips' ? 'Public IP Pools' : 'Platform Services');

	let bkpEnabled = $.state(false);
	let bkpEndpoint = $.state('');
	let bkpBucket = $.state('airsailer-backups');
	let bkpRegion = $.state('garage');
	let bkpAccess = $.state('');
	let bkpSecret = $.state('');
	let bkpPriceGb = $.state(0);
	let bkpLoaded = $.state(false);
	let ipPools = $.state($.proxy([]));
	let newIpNodeId = $.state('');
	let newIpAddr = $.state('');
	let newIpKind = $.state('dedicated');
	let newIpPrice = $.state(0);
	let smtpHost = $.state('');
	let smtpPort = $.state(587);
	let smtpTls = $.state('starttls');
	let smtpUser = $.state('');
	let smtpPass = $.state('');
	let smtpFrom = $.state('');
	let supportEnabled = $.state($.proxy(Boolean(store.features.support_enabled)));

	async function loadExtras() {
		try {
			const [bs, ips] = await Promise.all([
				api('GET', '/api/v1/admin/backup-service').catch(() => null),
				api('GET', '/api/v1/admin/ips').catch(() => [])
			]);

			if (bs) {
				$.set(bkpEnabled, Boolean(bs.backup_enabled), true);
				$.set(bkpEndpoint, bs.s3_endpoint || '', true);
				$.set(bkpBucket, bs.s3_bucket || 'airsailer-backups', true);
				$.set(bkpRegion, bs.s3_region || 'garage', true);
				$.set(bkpAccess, bs.s3_access_key || '', true);
				$.set(bkpPriceGb, bs.price_gb_cents_mo || 0, true);
			}

			$.set(ipPools, ips || [], true);
			$.set(bkpLoaded, true);
		} catch(err) {
			notify(err.message || 'Failed to load platform service settings', true);
		}
	}

	$.user_effect(() => {
		if (!$.get(bkpLoaded)) loadExtras();
	});

	$.user_effect(() => {
		if (store.data.smtp) {
			$.set(smtpHost, store.data.smtp.host || '', true);
			$.set(smtpPort, store.data.smtp.port || 587, true);
			$.set(smtpTls, store.data.smtp.tls_mode || 'starttls', true);
			$.set(smtpUser, store.data.smtp.username || '', true);
			$.set(smtpFrom, store.data.smtp.from_email || '', true);
		}

		$.set(supportEnabled, Boolean(store.features.support_enabled), true);
	});

	async function saveBackupService(e) {
		e.preventDefault();

		try {
			await api('PUT', '/api/v1/admin/backup-service', {
				backup_enabled: $.get(bkpEnabled),
				s3_endpoint: $.get(bkpEndpoint).trim(),
				s3_bucket: $.get(bkpBucket).trim(),
				s3_region: $.get(bkpRegion).trim(),
				s3_access_key: $.get(bkpAccess).trim(),
				s3_secret_key: $.get(bkpSecret).trim(),
				price_gb_cents_mo: Number($.get(bkpPriceGb))
			});

			$.set(bkpSecret, '');
			notify('Backup service settings saved');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function addIpPool(e) {
		e.preventDefault();

		try {
			await api('POST', '/api/v1/admin/ips', {
				node_id: $.get(newIpNodeId),
				ip_address: $.get(newIpAddr).trim(),
				kind: $.get(newIpKind),
				price_cents_mo: Number($.get(newIpPrice)),
				managed: true
			});

			$.set(newIpAddr, '');
			notify('Public IP added to pool');
			await loadExtras();
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function toggleIpManaged(ip) {
		try {
			await api('PATCH', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`, { managed: !ip.managed });
			notify(ip.managed ? 'IP set to Unmanaged' : 'IP set to Managed');
			await loadExtras();
		} catch(err) {
			notify(err.message, true);
		}
	}

	function removeIpPool(ip) {
		openConfirm(`Remove public IP ${ip.ip_address}?`, 'This removes the IP from Airsailer management. Assigned IPs must be unassigned first.', 'Remove IP', async () => {
			try {
				await api('DELETE', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`);
				notify('Public IP removed');
				await loadExtras();
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	function nodeNameById(nid) {
		if (!nid) return 'Unassigned';

		const nd = store.data.nodes.find((n) => n.id === nid);

		return nd ? nd.name : nid;
	}

	async function saveSmtp(e) {
		e.preventDefault();

		try {
			const payload = {
				host: $.get(smtpHost).trim(),
				port: Number($.get(smtpPort)),
				tls_mode: $.get(smtpTls),
				username: $.get(smtpUser).trim(),
				from_email: $.get(smtpFrom).trim()
			};

			if ($.get(smtpPass).length > 0) payload.password = $.get(smtpPass);

			await api('PUT', '/api/v1/admin/smtp', payload);
			$.set(smtpPass, '');
			notify('SMTP configuration saved');
			await loadTab('admin_ops');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function saveSupportToggle(e) {
		e.preventDefault();

		try {
			await api('PUT', '/api/v1/admin/support-service', { support_enabled: Boolean($.get(supportEnabled)) });
			store.features.support_enabled = Boolean($.get(supportEnabled));

			notify($.get(supportEnabled)
				? 'Support ticketing enabled'
				: 'Support ticketing disabled');
		} catch(err) {
			notify(err.message, true);
		}
	}

	var fragment = root_7();
	var header = $.first_child(fragment);
	var div = $.child(header);
	var h1 = $.child(div);
	var text = $.child(h1, true);

	$.reset(h1);
	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var node = $.child(div_1);

	{
		var consequent = ($$anchor) => {
			var div_2 = root();
			var div_3 = $.sibling($.child(div_2), 2);
			var form = $.child(div_3);
			var div_4 = $.child(form);
			var div_5 = $.child(div_4);
			var div_6 = $.child(div_5);
			var div_7 = $.child(div_6);
			var input = $.sibling($.child(div_7));

			$.remove_input_defaults(input);
			$.reset(div_7);
			$.reset(div_6);

			var div_8 = $.sibling(div_6, 2);
			var div_9 = $.child(div_8);
			var input_1 = $.sibling($.child(div_9));

			$.remove_input_defaults(input_1);
			$.reset(div_9);
			$.reset(div_8);

			var div_10 = $.sibling(div_8, 2);
			var div_11 = $.child(div_10);
			var select = $.sibling($.child(div_11), 2);
			var option = $.child(select);

			option.value = option.__value = 'starttls';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'tls';

			var option_2 = $.sibling(option_1);

			option_2.value = option_2.__value = 'none';
			$.reset(select);
			$.reset(div_11);
			$.reset(div_10);
			$.reset(div_5);

			var div_12 = $.sibling(div_5, 2);
			var div_13 = $.child(div_12);
			var div_14 = $.child(div_13);
			var input_2 = $.sibling($.child(div_14));

			$.remove_input_defaults(input_2);
			$.reset(div_14);
			$.reset(div_13);

			var div_15 = $.sibling(div_13, 2);
			var div_16 = $.child(div_15);
			var label = $.child(div_16);
			var text_1 = $.child(label);

			$.reset(label);

			var input_3 = $.sibling(label);

			$.remove_input_defaults(input_3);
			$.reset(div_16);
			$.reset(div_15);

			var div_17 = $.sibling(div_15, 2);
			var div_18 = $.child(div_17);
			var input_4 = $.sibling($.child(div_18));

			$.remove_input_defaults(input_4);
			$.reset(div_18);
			$.reset(div_17);
			$.reset(div_12);
			$.next(2);
			$.reset(div_4);
			$.reset(form);
			$.reset(div_3);
			$.reset(div_2);
			$.template_effect(() => $.set_text(text_1, `Password ${store.data.smtp?.password_configured ? '(configured)' : ''}`));
			$.event('submit', form, saveSmtp);
			$.bind_value(input, () => $.get(smtpHost), ($$value) => $.set(smtpHost, $$value));
			$.bind_value(input_1, () => $.get(smtpPort), ($$value) => $.set(smtpPort, $$value));
			$.bind_select_value(select, () => $.get(smtpTls), ($$value) => $.set(smtpTls, $$value));
			$.bind_value(input_2, () => $.get(smtpUser), ($$value) => $.set(smtpUser, $$value));
			$.bind_value(input_3, () => $.get(smtpPass), ($$value) => $.set(smtpPass, $$value));
			$.bind_value(input_4, () => $.get(smtpFrom), ($$value) => $.set(smtpFrom, $$value));
			$.append($$anchor, div_2);
		};

		$.if(node, ($$render) => {
			if ($.get(section) === 'all' || $.get(section) === 'email') $$render(consequent);
		});
	}

	var node_1 = $.sibling(node, 2);

	{
		var consequent_1 = ($$anchor) => {
			var div_19 = root_1();
			var div_20 = $.sibling($.child(div_19), 2);
			var form_1 = $.child(div_20);
			var div_21 = $.child(form_1);
			var label_1 = $.child(div_21);
			var input_5 = $.child(label_1);

			$.remove_input_defaults(input_5);
			$.next(2);
			$.reset(label_1);
			$.next(2);
			$.reset(div_21);
			$.reset(form_1);
			$.reset(div_20);
			$.reset(div_19);
			$.event('submit', form_1, saveSupportToggle);
			$.bind_checked(input_5, () => $.get(supportEnabled), ($$value) => $.set(supportEnabled, $$value));
			$.append($$anchor, div_19);
		};

		$.if(node_1, ($$render) => {
			if ($.get(section) === 'all' || $.get(section) === 'support') $$render(consequent_1);
		});
	}

	var node_2 = $.sibling(node_1, 2);

	{
		var consequent_2 = ($$anchor) => {
			var div_22 = root_2();
			var div_23 = $.sibling($.child(div_22), 2);
			var form_2 = $.child(div_23);
			var div_24 = $.child(form_2);
			var label_2 = $.child(div_24);
			var input_6 = $.child(label_2);

			$.remove_input_defaults(input_6);
			$.next(2);
			$.reset(label_2);

			var div_25 = $.sibling(label_2, 2);
			var input_7 = $.sibling($.child(div_25));

			$.remove_input_defaults(input_7);
			$.reset(div_25);

			var div_26 = $.sibling(div_25, 2);
			var div_27 = $.child(div_26);
			var div_28 = $.child(div_27);
			var input_8 = $.sibling($.child(div_28));

			$.remove_input_defaults(input_8);
			$.reset(div_28);
			$.reset(div_27);

			var div_29 = $.sibling(div_27, 2);
			var div_30 = $.child(div_29);
			var input_9 = $.sibling($.child(div_30));

			$.remove_input_defaults(input_9);
			$.reset(div_30);
			$.reset(div_29);
			$.reset(div_26);

			var div_31 = $.sibling(div_26, 2);
			var div_32 = $.child(div_31);
			var div_33 = $.child(div_32);
			var input_10 = $.sibling($.child(div_33));

			$.remove_input_defaults(input_10);
			$.reset(div_33);
			$.reset(div_32);

			var div_34 = $.sibling(div_32, 2);
			var div_35 = $.child(div_34);
			var input_11 = $.sibling($.child(div_35));

			$.remove_input_defaults(input_11);
			$.reset(div_35);
			$.reset(div_34);
			$.reset(div_31);

			var div_36 = $.sibling(div_31, 2);
			var input_12 = $.sibling($.child(div_36));

			$.remove_input_defaults(input_12);
			$.reset(div_36);
			$.next(2);
			$.reset(div_24);
			$.reset(form_2);
			$.reset(div_23);
			$.reset(div_22);
			$.event('submit', form_2, saveBackupService);
			$.bind_checked(input_6, () => $.get(bkpEnabled), ($$value) => $.set(bkpEnabled, $$value));
			$.bind_value(input_7, () => $.get(bkpEndpoint), ($$value) => $.set(bkpEndpoint, $$value));
			$.bind_value(input_8, () => $.get(bkpBucket), ($$value) => $.set(bkpBucket, $$value));
			$.bind_value(input_9, () => $.get(bkpRegion), ($$value) => $.set(bkpRegion, $$value));
			$.bind_value(input_10, () => $.get(bkpAccess), ($$value) => $.set(bkpAccess, $$value));
			$.bind_value(input_11, () => $.get(bkpSecret), ($$value) => $.set(bkpSecret, $$value));
			$.bind_value(input_12, () => $.get(bkpPriceGb), ($$value) => $.set(bkpPriceGb, $$value));
			$.append($$anchor, div_22);
		};

		$.if(node_2, ($$render) => {
			if ($.get(section) === 'all' || $.get(section) === 'backups') $$render(consequent_2);
		});
	}

	var node_3 = $.sibling(node_2, 2);

	{
		var consequent_3 = ($$anchor) => {
			var div_37 = root_6();
			var div_38 = $.sibling($.child(div_37), 2);
			var form_3 = $.child(div_38);
			var div_39 = $.child(form_3);
			var div_40 = $.child(div_39);
			var div_41 = $.child(div_40);
			var select_1 = $.sibling($.child(div_41), 2);
			var option_3 = $.child(select_1);

			option_3.value = option_3.__value = '';

			var node_4 = $.sibling(option_3);

			$.each(node_4, 17, () => store.data.nodes, (nd) => nd.id, ($$anchor, nd) => {
				var option_4 = root_3();
				var text_2 = $.child(option_4);

				$.reset(option_4);

				var option_4_value = {};

				$.template_effect(() => {
					$.set_text(text_2, `${$.get(nd).name ?? ''} (${($.get(nd).public_ip || 'no IP') ?? ''})`);

					if (option_4_value !== (option_4_value = $.get(nd).id)) {
						option_4.value = (option_4.__value = $.get(nd).id) ?? '';
					}
				});

				$.append($$anchor, option_4);
			});

			$.reset(select_1);
			$.reset(div_41);
			$.reset(div_40);

			var div_42 = $.sibling(div_40, 2);
			var div_43 = $.child(div_42);
			var input_13 = $.sibling($.child(div_43), 2);

			$.remove_input_defaults(input_13);
			$.reset(div_43);
			$.reset(div_42);

			var div_44 = $.sibling(div_42, 2);
			var div_45 = $.child(div_44);
			var select_2 = $.sibling($.child(div_45), 2);
			var option_5 = $.child(select_2);

			option_5.value = option_5.__value = 'dedicated';

			var option_6 = $.sibling(option_5);

			option_6.value = option_6.__value = 'floating';
			$.reset(select_2);
			$.reset(div_45);
			$.reset(div_44);

			var div_46 = $.sibling(div_44, 2);
			var div_47 = $.child(div_46);
			var input_14 = $.sibling($.child(div_47), 2);

			$.remove_input_defaults(input_14);
			$.reset(div_47);
			$.reset(div_46);
			$.reset(div_39);
			$.next(2);
			$.reset(form_3);

			var div_48 = $.sibling(form_3, 2);
			var table = $.child(div_48);
			var tbody = $.sibling($.child(table));

			$.each(
				tbody,
				21,
				() => $.get(ipPools),
				(ip) => ip.id,
				($$anchor, ip) => {
					var tr = root_4();
					var td = $.child(tr);
					var text_3 = $.child(td, true);

					$.reset(td);

					var td_1 = $.sibling(td);
					var text_4 = $.child(td_1, true);

					$.reset(td_1);

					var td_2 = $.sibling(td_1);
					var span = $.child(td_2);
					var text_5 = $.child(span, true);

					$.reset(span);
					$.reset(td_2);

					var td_3 = $.sibling(td_2);
					var text_6 = $.child(td_3, true);

					$.reset(td_3);

					var td_4 = $.sibling(td_3);
					var button = $.child(td_4);
					var text_7 = $.child(button, true);

					$.reset(button);
					$.reset(td_4);

					var td_5 = $.sibling(td_4);
					var text_8 = $.child(td_5, true);

					$.reset(td_5);

					var td_6 = $.sibling(td_5);
					var button_1 = $.child(td_6);

					$.reset(td_6);
					$.reset(tr);

					$.template_effect(
						($0, $1, $2, $3) => {
							$.set_text(text_3, $.get(ip).ip_address);
							$.set_text(text_4, $0);
							$.set_text(text_5, $.get(ip).kind);
							$.set_text(text_6, $1);
							$.set_class(button, 1, `button button-sm ${$.get(ip).managed ? 'button-secondary' : 'button-outline'}`);
							button.disabled = $2;

							$.set_attribute(button, 'title', $.get(ip).assigned_container_id
								? 'Unassign from cloud server before disabling management'
								: 'Toggle managed state');

							$.set_text(text_7, $.get(ip).managed ? 'On' : 'Off');
							$.set_text(text_8, $.get(ip).assigned_container_name || ($.get(ip).assigned_container_id ? 'Assigned' : 'Available'));
							button_1.disabled = $3;
						},
						[
							() => nodeNameById($.get(ip).node_id),
							() => $.get(ip).price_cents_mo > 0 ? `${fmtUsd($.get(ip).price_cents_mo)}/mo` : 'Free',
							() => Boolean($.get(ip).assigned_container_id && $.get(ip).managed),
							() => Boolean($.get(ip).assigned_container_id)
						]
					);

					$.delegated('click', button, () => toggleIpManaged($.get(ip)));
					$.delegated('click', button_1, () => removeIpPool($.get(ip)));
					$.append($$anchor, tr);
				},
				($$anchor) => {
					var tr_1 = root_5();

					$.append($$anchor, tr_1);
				}
			);

			$.reset(tbody);
			$.reset(table);
			$.reset(div_48);
			$.reset(div_38);
			$.reset(div_37);
			$.event('submit', form_3, addIpPool);
			$.bind_select_value(select_1, () => $.get(newIpNodeId), ($$value) => $.set(newIpNodeId, $$value));
			$.bind_value(input_13, () => $.get(newIpAddr), ($$value) => $.set(newIpAddr, $$value));
			$.bind_select_value(select_2, () => $.get(newIpKind), ($$value) => $.set(newIpKind, $$value));
			$.bind_value(input_14, () => $.get(newIpPrice), ($$value) => $.set(newIpPrice, $$value));
			$.append($$anchor, div_37);
		};

		$.if(node_3, ($$render) => {
			if ($.get(section) === 'all' || $.get(section) === 'ips') $$render(consequent_3);
		});
	}

	$.reset(div_1);
	$.template_effect(() => $.set_text(text, $.get(pageTitle)));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
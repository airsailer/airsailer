import * as $ from 'svelte/internal/client';
import { store, api, notify, loadTab, fmtUsd } from "/components/store.js";

var root = $.from_html(`<option> </option>`);
var root_1 = $.from_html(`<tr><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><button class="button button-destructive button-sm" type="button">Remove</button></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="5" class="as-muted">No extra public IPs configured.</td></tr>`);
var root_3 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Email &amp; Support</h1> <p class="as-page-desc">Configure encrypted SMTP email relay, optional customer ticketing, and granular staff permissions.</p></div></header> <div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title">SMTP Email Relay</div> <div class="card-description">Optional SMTP configuration for password recovery and account alert emails. Password is encrypted at rest with AES-256-GCM.</div></div> <div class="card-content"><form><div class="field-group"><div class="cluster" style="--cluster-gap: 0.5rem"><span> </span> <span class="as-muted" style="font-size: var(--text-xs)">Leave host blank to disable outbound email.</span></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sm_h">SMTP Host</label><input class="input as-mono" id="sm_h" placeholder="smtp.example.com"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_p">Port</label><input class="input" id="sm_p" type="number" min="1" max="65535"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_t">TLS Mode</label> <select class="select" id="sm_t"><option>STARTTLS</option><option>Implicit TLS</option><option>None</option></select></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="sm_u">Username</label><input class="input" id="sm_u"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_pw"> </label><input class="input" id="sm_pw" type="password" autocomplete="new-password"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_f">From Email</label><input class="input" id="sm_f" type="email" placeholder="noreply@airsailer.io"/></div></div></div> <div><button class="button button-sm" type="submit">Save SMTP Settings</button></div></div></form></div></div> <div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Optional Support Desk</div> <div class="card-description">Toggle customer support ticketing and staff queues.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Support Ticketing</span></label> <div><button class="button button-sm" type="submit">Save Support Setting</button></div></div></form></div></div></div> <div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Staff Permissions</div> <div class="card-description">Grant scoped read-only customer or support permissions to regular user accounts.</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="st_uid">User Account</label> <select class="select" id="st_uid"><option>Select a user…</option><!></select></div> <div class="field"><label class="label" for="st_p">Permissions CSV</label> <input class="input as-mono" id="st_p" placeholder="customers.read,support.read,support.reply"/></div> <div><button class="button button-sm" type="submit">Update Staff Permissions</button></div></div></form></div></div></div></div> <div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Full-Backup Service (Garage S3)</div> <div class="card-description">Optional full-backup storage backed by an Airsailer Garage S3 cluster or any S3-compatible bucket.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; align-items: center; cursor: pointer"><input type="checkbox"/> <span style="font-weight: 500">Enable Full-Backup Service for customers</span></label> <div class="field"><label class="label" for="bk_ep">S3 / Garage Endpoint URL</label><input class="input as-mono" id="bk_ep" placeholder="https://s3.hil1.airsailer.io"/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="bk_bkt">Bucket</label><input class="input as-mono" id="bk_bkt"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="bk_reg">Region</label><input class="input as-mono" id="bk_reg"/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="bk_ak">Access Key</label><input class="input as-mono" id="bk_ak"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="bk_sk">Secret Key (blank = keep)</label><input class="input" id="bk_sk" type="password"/></div></div></div> <div class="field"><label class="label" for="bk_pr">Optional Price per GB (cents/mo)</label><input class="input" id="bk_pr" type="number" min="0"/></div> <div><button class="button button-sm" type="submit">Save Backup Settings</button></div></div></form></div></div></div> <div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Dedicated &amp; Floating Public IP Pools</div> <div class="card-description">Manage extra dedicated IPv4s (e.g., mail servers) and movable floating IPs with separate pricing.</div></div> <div class="card-content"><form style="margin-bottom: 0.75rem"><div class="section" style="--gap: 0.5rem"><div class="col col-1-3"><input class="input as-mono" placeholder="203.0.113.50" required=""/></div> <div class="col col-1-3"><select class="select"><option>Dedicated</option><option>Floating</option></select></div> <div class="col col-1-3"><input class="input" type="number" min="0" placeholder="cents/mo"/></div></div> <div style="margin-top: 0.5rem"><button class="button button-sm" type="submit">+ Add Public IP</button></div></form> <div class="table-wrap"><table class="table"><thead><tr><th>IP</th><th>Kind</th><th>Price</th><th>Assigned</th><th></th></tr></thead><tbody></tbody></table></div></div></div></div></div></div>`, 1);

export default function AdminOpsView($$anchor, $$props) {
	$.push($$props, true);

	let bkpEnabled = $.state(false);
	let bkpEndpoint = $.state('');
	let bkpBucket = $.state('airsailer-backups');
	let bkpRegion = $.state('garage');
	let bkpAccess = $.state('');
	let bkpSecret = $.state('');
	let bkpPriceGb = $.state(0);
	let bkpLoaded = $.state(false);
	let ipPools = $.state($.proxy([]));
	let newIpAddr = $.state('');
	let newIpKind = $.state('dedicated');
	let newIpPrice = $.state(0);

	async function loadExtras() {
		try {
			const [bs, ips] = await Promise.all([
				api('GET', '/api/v1/admin/backup-service'),
				api('GET', '/api/v1/admin/ips')
			]);

			$.set(bkpEnabled, Boolean(bs.backup_enabled), true);
			$.set(bkpEndpoint, bs.s3_endpoint || '', true);
			$.set(bkpBucket, bs.s3_bucket || 'airsailer-backups', true);
			$.set(bkpRegion, bs.s3_region || 'garage', true);
			$.set(bkpAccess, bs.s3_access_key || '', true);
			$.set(bkpPriceGb, bs.price_gb_cents_mo || 0, true);
			$.set(ipPools, ips || [], true);
			$.set(bkpLoaded, true);
		} catch {}
	}

	$.user_effect(() => {
		if (!$.get(bkpLoaded)) loadExtras();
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
				ip_address: $.get(newIpAddr).trim(),
				kind: $.get(newIpKind),
				price_cents_mo: Number($.get(newIpPrice))
			});

			$.set(newIpAddr, '');
			notify('Public IP added to pool');
			await loadExtras();
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function removeIpPool(ip) {
		try {
			await api('DELETE', `/api/v1/admin/ips/${encodeURIComponent(ip.id)}`);
			notify('Public IP removed');
			await loadExtras();
		} catch(err) {
			notify(err.message, true);
		}
	}

	let smtpHost = $.state('');
	let smtpPort = $.state(587);
	let smtpTls = $.state('starttls');
	let smtpUser = $.state('');
	let smtpPass = $.state('');
	let smtpFrom = $.state('');
	let supportEnabled = $.state($.proxy(Boolean(store.features.support_enabled)));
	let staffUserId = $.state('');
	let staffPerms = $.state('customers.read,support.read,support.reply,support.transfer,support.close');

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
			notify('SMTP configuration saved (password encrypted at rest)');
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

	$.user_effect(() => {
		if (!$.get(staffUserId)) return;

		const uid = $.get(staffUserId);

		api('GET', `/api/v1/admin/staff/${encodeURIComponent(uid)}/permissions`).then((r) => {
			if ($.get(staffUserId) === uid) $.set(staffPerms, r.permissions || '', true);
		}).catch(() => {});
	});

	async function saveStaffPerms(e) {
		e.preventDefault();

		if (!$.get(staffUserId)) {
			notify('Select a user first', true);

			return;
		}

		try {
			await api('PUT', `/api/v1/admin/staff/${encodeURIComponent($.get(staffUserId))}/permissions`, { permissions: $.get(staffPerms).trim() });
			notify('Staff permissions updated');
		} catch(err) {
			notify(err.message, true);
		}
	}

	var fragment = root_3();
	var div = $.sibling($.first_child(fragment), 2);
	var div_1 = $.child(div);
	var div_2 = $.sibling($.child(div_1), 2);
	var form = $.child(div_2);
	var div_3 = $.child(form);
	var div_4 = $.child(div_3);
	var span = $.child(div_4);
	var text = $.child(span, true);

	$.reset(span);
	$.next(2);
	$.reset(div_4);

	var div_5 = $.sibling(div_4, 2);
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
	$.reset(div_3);
	$.reset(form);
	$.reset(div_2);
	$.reset(div_1);

	var div_19 = $.sibling(div_1, 2);
	var div_20 = $.child(div_19);
	var div_21 = $.child(div_20);
	var div_22 = $.sibling($.child(div_21), 2);
	var form_1 = $.child(div_22);
	var div_23 = $.child(form_1);
	var label_1 = $.child(div_23);
	var input_5 = $.child(label_1);

	$.remove_input_defaults(input_5);
	$.next(2);
	$.reset(label_1);
	$.next(2);
	$.reset(div_23);
	$.reset(form_1);
	$.reset(div_22);
	$.reset(div_21);
	$.reset(div_20);

	var div_24 = $.sibling(div_20, 2);
	var div_25 = $.child(div_24);
	var div_26 = $.sibling($.child(div_25), 2);
	var form_2 = $.child(div_26);
	var div_27 = $.child(form_2);
	var div_28 = $.child(div_27);
	var select_1 = $.sibling($.child(div_28), 2);
	var option_3 = $.child(select_1);

	option_3.value = option_3.__value = '';

	var node = $.sibling(option_3);

	$.each(node, 17, () => store.data.users.filter((u) => u.role === 'user'), (u) => u.id, ($$anchor, u) => {
		var option_4 = root();
		var text_2 = $.child(option_4, true);

		$.reset(option_4);

		var option_4_value = {};

		$.template_effect(() => {
			$.set_text(text_2, $.get(u).email);

			if (option_4_value !== (option_4_value = $.get(u).id)) {
				option_4.value = (option_4.__value = $.get(u).id) ?? '';
			}
		});

		$.append($$anchor, option_4);
	});

	$.reset(select_1);
	$.reset(div_28);

	var div_29 = $.sibling(div_28, 2);
	var input_6 = $.sibling($.child(div_29), 2);

	$.remove_input_defaults(input_6);
	$.reset(div_29);
	$.next(2);
	$.reset(div_27);
	$.reset(form_2);
	$.reset(div_26);
	$.reset(div_25);
	$.reset(div_24);
	$.reset(div_19);

	var div_30 = $.sibling(div_19, 2);
	var div_31 = $.child(div_30);
	var div_32 = $.child(div_31);
	var div_33 = $.sibling($.child(div_32), 2);
	var form_3 = $.child(div_33);
	var div_34 = $.child(form_3);
	var label_2 = $.child(div_34);
	var input_7 = $.child(label_2);

	$.remove_input_defaults(input_7);
	$.next(2);
	$.reset(label_2);

	var div_35 = $.sibling(label_2, 2);
	var input_8 = $.sibling($.child(div_35));

	$.remove_input_defaults(input_8);
	$.reset(div_35);

	var div_36 = $.sibling(div_35, 2);
	var div_37 = $.child(div_36);
	var div_38 = $.child(div_37);
	var input_9 = $.sibling($.child(div_38));

	$.remove_input_defaults(input_9);
	$.reset(div_38);
	$.reset(div_37);

	var div_39 = $.sibling(div_37, 2);
	var div_40 = $.child(div_39);
	var input_10 = $.sibling($.child(div_40));

	$.remove_input_defaults(input_10);
	$.reset(div_40);
	$.reset(div_39);
	$.reset(div_36);

	var div_41 = $.sibling(div_36, 2);
	var div_42 = $.child(div_41);
	var div_43 = $.child(div_42);
	var input_11 = $.sibling($.child(div_43));

	$.remove_input_defaults(input_11);
	$.reset(div_43);
	$.reset(div_42);

	var div_44 = $.sibling(div_42, 2);
	var div_45 = $.child(div_44);
	var input_12 = $.sibling($.child(div_45));

	$.remove_input_defaults(input_12);
	$.reset(div_45);
	$.reset(div_44);
	$.reset(div_41);

	var div_46 = $.sibling(div_41, 2);
	var input_13 = $.sibling($.child(div_46));

	$.remove_input_defaults(input_13);
	$.reset(div_46);
	$.next(2);
	$.reset(div_34);
	$.reset(form_3);
	$.reset(div_33);
	$.reset(div_32);
	$.reset(div_31);

	var div_47 = $.sibling(div_31, 2);
	var div_48 = $.child(div_47);
	var div_49 = $.sibling($.child(div_48), 2);
	var form_4 = $.child(div_49);
	var div_50 = $.child(form_4);
	var div_51 = $.child(div_50);
	var input_14 = $.child(div_51);

	$.remove_input_defaults(input_14);
	$.reset(div_51);

	var div_52 = $.sibling(div_51, 2);
	var select_2 = $.child(div_52);
	var option_5 = $.child(select_2);

	option_5.value = option_5.__value = 'dedicated';

	var option_6 = $.sibling(option_5);

	option_6.value = option_6.__value = 'floating';
	$.reset(select_2);
	$.reset(div_52);

	var div_53 = $.sibling(div_52, 2);
	var input_15 = $.child(div_53);

	$.remove_input_defaults(input_15);
	$.reset(div_53);
	$.reset(div_50);
	$.next(2);
	$.reset(form_4);

	var div_54 = $.sibling(form_4, 2);
	var table = $.child(div_54);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(ipPools),
		(ip) => ip.id,
		($$anchor, ip) => {
			var tr = root_1();
			var td = $.child(tr);
			var text_3 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span_1 = $.child(td_1);
			var text_4 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_5 = $.child(td_2, true);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_6 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var button = $.child(td_4);

			$.reset(td_4);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text_3, $.get(ip).ip_address);
					$.set_text(text_4, $.get(ip).kind);
					$.set_text(text_5, $0);
					$.set_text(text_6, $.get(ip).assigned_container_id || 'Available');
				},
				[
					() => $.get(ip).price_cents_mo > 0 ? `${fmtUsd($.get(ip).price_cents_mo)}/mo` : 'Free'
				]
			);

			$.delegated('click', button, () => removeIpPool($.get(ip)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_54);
	$.reset(div_49);
	$.reset(div_48);
	$.reset(div_47);
	$.reset(div_30);
	$.reset(div);

	$.template_effect(
		($0, $1) => {
			$.set_class(span, 1, `badge ${$0 ?? ''}`);
			$.set_text(text, $1);
			$.set_text(text_1, `Password (${store.data.smtp?.password_configured ? 'configured — leave blank to keep' : 'not set'})`);
		},
		[
			() => $.get(smtpHost).trim() ? 'badge-secondary' : 'badge-outline',
			() => $.get(smtpHost).trim() ? 'SMTP Configured' : 'SMTP Not Configured'
		]
	);

	$.event('submit', form, saveSmtp);
	$.bind_value(input, () => $.get(smtpHost), ($$value) => $.set(smtpHost, $$value));
	$.bind_value(input_1, () => $.get(smtpPort), ($$value) => $.set(smtpPort, $$value));
	$.bind_select_value(select, () => $.get(smtpTls), ($$value) => $.set(smtpTls, $$value));
	$.bind_value(input_2, () => $.get(smtpUser), ($$value) => $.set(smtpUser, $$value));
	$.bind_value(input_3, () => $.get(smtpPass), ($$value) => $.set(smtpPass, $$value));
	$.bind_value(input_4, () => $.get(smtpFrom), ($$value) => $.set(smtpFrom, $$value));
	$.event('submit', form_1, saveSupportToggle);
	$.bind_checked(input_5, () => $.get(supportEnabled), ($$value) => $.set(supportEnabled, $$value));
	$.event('submit', form_2, saveStaffPerms);
	$.bind_select_value(select_1, () => $.get(staffUserId), ($$value) => $.set(staffUserId, $$value));
	$.bind_value(input_6, () => $.get(staffPerms), ($$value) => $.set(staffPerms, $$value));
	$.event('submit', form_3, saveBackupService);
	$.bind_checked(input_7, () => $.get(bkpEnabled), ($$value) => $.set(bkpEnabled, $$value));
	$.bind_value(input_8, () => $.get(bkpEndpoint), ($$value) => $.set(bkpEndpoint, $$value));
	$.bind_value(input_9, () => $.get(bkpBucket), ($$value) => $.set(bkpBucket, $$value));
	$.bind_value(input_10, () => $.get(bkpRegion), ($$value) => $.set(bkpRegion, $$value));
	$.bind_value(input_11, () => $.get(bkpAccess), ($$value) => $.set(bkpAccess, $$value));
	$.bind_value(input_12, () => $.get(bkpSecret), ($$value) => $.set(bkpSecret, $$value));
	$.bind_value(input_13, () => $.get(bkpPriceGb), ($$value) => $.set(bkpPriceGb, $$value));
	$.event('submit', form_4, addIpPool);
	$.bind_value(input_14, () => $.get(newIpAddr), ($$value) => $.set(newIpAddr, $$value));
	$.bind_select_value(select_2, () => $.get(newIpKind), ($$value) => $.set(newIpKind, $$value));
	$.bind_value(input_15, () => $.get(newIpPrice), ($$value) => $.set(newIpPrice, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
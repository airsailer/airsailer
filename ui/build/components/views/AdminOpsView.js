import * as $ from 'svelte/internal/client';
import { store, api, notify, loadTab } from "/components/store.js";

var root = $.from_html(`<option> </option>`);
var root_1 = $.from_html(`<div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title">SMTP Email Relay</div> <div class="card-description">Optional SMTP configuration for password recovery and account alert emails. Password is encrypted at rest with AES-256-GCM.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Outbound SMTP Email</span></label> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sm_h">SMTP Host</label><input class="input as-mono" id="sm_h" placeholder="smtp.example.com"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_p">Port</label><input class="input" id="sm_p" type="number" min="1" max="65535"/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="sm_t">TLS Mode</label> <select class="select" id="sm_t"><option>STARTTLS</option><option>Implicit TLS</option><option>None</option></select></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="sm_u">Username</label><input class="input" id="sm_u"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_pw"> </label><input class="input" id="sm_pw" type="password" autocomplete="new-password"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="sm_f">From Email</label><input class="input" id="sm_f" type="email" placeholder="noreply@airsailer.io"/></div></div></div> <div><button class="button button-sm" type="submit">Save SMTP Settings</button></div></div></form></div></div> <div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Optional Support Desk</div> <div class="card-description">Toggle customer support ticketing and staff queues.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Support Ticketing</span></label> <div><button class="button button-sm" type="submit">Save Support Setting</button></div></div></form></div></div></div> <div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Staff Permissions</div> <div class="card-description">Grant scoped read-only customer or support permissions to regular user accounts.</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="st_uid">User Account</label> <select class="select" id="st_uid"><option>Select a user…</option><!></select></div> <div class="field"><label class="label" for="st_p">Permissions CSV</label> <input class="input as-mono" id="st_p" placeholder="customers.read,support.read,support.reply"/></div> <div><button class="button button-sm" type="submit">Update Staff Permissions</button></div></div></form></div></div></div></div></div>`);

export default function AdminOpsView($$anchor, $$props) {
	$.push($$props, true);

	let smtpEnabled = $.state(false);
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
			$.set(smtpEnabled, Boolean(store.data.smtp.enabled), true);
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
				enabled: Boolean($.get(smtpEnabled)),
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

	async function saveStaffPerms(e) {
		e.preventDefault();

		if (!$.get(staffUserId)) {
			notify('Select a user first', true);

			return;
		}

		try {
			await api('PUT', `/api/v1/admin/staff/${encodeURIComponent($.get(staffUserId))}/permissions`, { permissions_csv: $.get(staffPerms).trim() });
			notify('Staff permissions updated');
		} catch(err) {
			notify(err.message, true);
		}
	}

	var div = root_1();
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
	var div_5 = $.child(div_4);
	var div_6 = $.child(div_5);
	var input_1 = $.sibling($.child(div_6));

	$.remove_input_defaults(input_1);
	$.reset(div_6);
	$.reset(div_5);

	var div_7 = $.sibling(div_5, 2);
	var div_8 = $.child(div_7);
	var input_2 = $.sibling($.child(div_8));

	$.remove_input_defaults(input_2);
	$.reset(div_8);
	$.reset(div_7);

	var div_9 = $.sibling(div_7, 2);
	var div_10 = $.child(div_9);
	var select = $.sibling($.child(div_10), 2);
	var option = $.child(select);

	option.value = option.__value = 'starttls';

	var option_1 = $.sibling(option);

	option_1.value = option_1.__value = 'tls';

	var option_2 = $.sibling(option_1);

	option_2.value = option_2.__value = 'none';
	$.reset(select);
	$.reset(div_10);
	$.reset(div_9);
	$.reset(div_4);

	var div_11 = $.sibling(div_4, 2);
	var div_12 = $.child(div_11);
	var div_13 = $.child(div_12);
	var input_3 = $.sibling($.child(div_13));

	$.remove_input_defaults(input_3);
	$.reset(div_13);
	$.reset(div_12);

	var div_14 = $.sibling(div_12, 2);
	var div_15 = $.child(div_14);
	var label_1 = $.child(div_15);
	var text = $.child(label_1);

	$.reset(label_1);

	var input_4 = $.sibling(label_1);

	$.remove_input_defaults(input_4);
	$.reset(div_15);
	$.reset(div_14);

	var div_16 = $.sibling(div_14, 2);
	var div_17 = $.child(div_16);
	var input_5 = $.sibling($.child(div_17));

	$.remove_input_defaults(input_5);
	$.reset(div_17);
	$.reset(div_16);
	$.reset(div_11);
	$.next(2);
	$.reset(div_3);
	$.reset(form);
	$.reset(div_2);
	$.reset(div_1);

	var div_18 = $.sibling(div_1, 2);
	var div_19 = $.child(div_18);
	var div_20 = $.child(div_19);
	var div_21 = $.sibling($.child(div_20), 2);
	var form_1 = $.child(div_21);
	var div_22 = $.child(form_1);
	var label_2 = $.child(div_22);
	var input_6 = $.child(label_2);

	$.remove_input_defaults(input_6);
	$.next(2);
	$.reset(label_2);
	$.next(2);
	$.reset(div_22);
	$.reset(form_1);
	$.reset(div_21);
	$.reset(div_20);
	$.reset(div_19);

	var div_23 = $.sibling(div_19, 2);
	var div_24 = $.child(div_23);
	var div_25 = $.sibling($.child(div_24), 2);
	var form_2 = $.child(div_25);
	var div_26 = $.child(form_2);
	var div_27 = $.child(div_26);
	var select_1 = $.sibling($.child(div_27), 2);
	var option_3 = $.child(select_1);

	option_3.value = option_3.__value = '';

	var node = $.sibling(option_3);

	$.each(node, 17, () => store.data.users.filter((u) => u.role === 'user'), (u) => u.id, ($$anchor, u) => {
		var option_4 = root();
		var text_1 = $.child(option_4, true);

		$.reset(option_4);

		var option_4_value = {};

		$.template_effect(() => {
			$.set_text(text_1, $.get(u).email);

			if (option_4_value !== (option_4_value = $.get(u).id)) {
				option_4.value = (option_4.__value = $.get(u).id) ?? '';
			}
		});

		$.append($$anchor, option_4);
	});

	$.reset(select_1);
	$.reset(div_27);

	var div_28 = $.sibling(div_27, 2);
	var input_7 = $.sibling($.child(div_28), 2);

	$.remove_input_defaults(input_7);
	$.reset(div_28);
	$.next(2);
	$.reset(div_26);
	$.reset(form_2);
	$.reset(div_25);
	$.reset(div_24);
	$.reset(div_23);
	$.reset(div_18);
	$.reset(div);
	$.template_effect(() => $.set_text(text, `Password (${store.data.smtp?.password_configured ? 'configured — leave blank to keep' : 'not set'})`));
	$.event('submit', form, saveSmtp);
	$.bind_checked(input, () => $.get(smtpEnabled), ($$value) => $.set(smtpEnabled, $$value));
	$.bind_value(input_1, () => $.get(smtpHost), ($$value) => $.set(smtpHost, $$value));
	$.bind_value(input_2, () => $.get(smtpPort), ($$value) => $.set(smtpPort, $$value));
	$.bind_select_value(select, () => $.get(smtpTls), ($$value) => $.set(smtpTls, $$value));
	$.bind_value(input_3, () => $.get(smtpUser), ($$value) => $.set(smtpUser, $$value));
	$.bind_value(input_4, () => $.get(smtpPass), ($$value) => $.set(smtpPass, $$value));
	$.bind_value(input_5, () => $.get(smtpFrom), ($$value) => $.set(smtpFrom, $$value));
	$.event('submit', form_1, saveSupportToggle);
	$.bind_checked(input_6, () => $.get(supportEnabled), ($$value) => $.set(supportEnabled, $$value));
	$.event('submit', form_2, saveStaffPerms);
	$.bind_select_value(select_1, () => $.get(staffUserId), ($$value) => $.set(staffUserId, $$value));
	$.bind_value(input_7, () => $.get(staffPerms), ($$value) => $.set(staffPerms, $$value));
	$.append($$anchor, div);
	$.pop();
}
import * as $ from 'svelte/internal/client';
import { store, api, notify, boot, setToken } from "/components/store.js";
import { generateQrMatrix } from "/components/qr.js";

var root = $.from_html(`<span class="badge badge-secondary">airsailer-tether mTLS</span>`);
var root_1 = $.from_html(`<span class="badge badge-outline">Direct Web UI</span>`);
var root_2 = $.from_html(`<div class="alert" role="status"><div class="alert-title">2FA is active</div> <div class="alert-description">Time-based one-time passwords (RFC 6238) are enabled on this account.</div></div>`);
var root_3 = $.from_svg(`<rect width="1" height="1" fill="#000000"></rect>`);
var root_4 = $.from_html(`<div style="display: flex; justify-content: center; padding: 0.75rem; background: #ffffff; border-radius: var(--radius-md); width: fit-content; margin: 0 auto"><svg width="184" height="184" role="img" aria-label="2FA QR Code" shape-rendering="crispEdges"><rect x="-4" y="-4" fill="#ffffff"></rect><!></svg></div>`);
var root_5 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><!> <div class="stack" style="--stack-gap: 0.25rem"><span class="as-muted" style="font-size: var(--text-xs)">Manual Setup Key (Base32)</span> <div class="cluster" style="--cluster-gap: 0.5rem"><code class="as-mono" style="padding: 0.375rem 0.5rem; background: var(--muted); border-radius: var(--radius-sm); font-size: var(--text-xs); word-break: break-all"> </code> <button class="button button-outline button-sm" type="button">Copy Key</button></div></div> <form><div class="field-group"><div class="field"><label class="label" for="prof_totp_code">6-Digit Verification Code</label> <input class="input as-mono" id="prof_totp_code" placeholder="123456" maxlength="6" inputmode="numeric" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button" type="submit"> </button> <button class="button button-outline" type="button">Cancel</button></div></div></form></div>`);
var root_6 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><p class="as-muted" style="font-size: var(--text-sm)">2FA is not yet enabled on your account. Scan the offline QR code or enter the Base32 key in your authenticator app.</p> <div><button class="button" type="button"> </button></div></div>`);
var root_7 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Profile &amp; Security</h1> <p class="as-page-desc">Manage your account password, two-factor authentication (TOTP), and active session transport.</p></div></header> <div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title">Account Profile</div> <div class="card-description">Identity, transport security, and active session details</div></div> <div class="card-content"><div class="section" style="--gap: 1rem"><div class="col col-1-3"><div class="stack" style="--stack-gap: 0.25rem"><span class="as-muted" style="font-size: var(--text-xs)">Email</span> <span style="font-weight: 500"> </span></div></div> <div class="col col-1-3"><div class="stack" style="--stack-gap: 0.25rem"><span class="as-muted" style="font-size: var(--text-xs)">Platform Role</span> <span><span class="badge badge-secondary"> </span></span></div></div> <div class="col col-1-3"><div class="stack" style="--stack-gap: 0.25rem"><span class="as-muted" style="font-size: var(--text-xs)">Connection Transport</span> <span><!></span></div></div></div></div></div> <div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Change Password</div> <div class="card-description">Updating your password automatically revokes all other active sessions.</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="prof_cur_pw">Current Password</label> <input class="input" id="prof_cur_pw" type="password" autocomplete="current-password" required=""/></div> <div class="field"><label class="label" for="prof_new_pw">New Password (8–72 chars)</label> <input class="input" id="prof_new_pw" type="password" minlength="8" maxlength="72" autocomplete="new-password" required=""/></div> <div class="field"><label class="label" for="prof_conf_pw">Confirm New Password</label> <input class="input" id="prof_conf_pw" type="password" minlength="8" maxlength="72" autocomplete="new-password" required=""/></div> <div class="field"><button class="button" type="submit"> </button></div></div></form></div></div></div> <div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Two-Factor Authentication (TOTP)</div> <div class="card-description">Protect your account with Authy, 1Password, Bitwarden, or Google Authenticator.</div></div> <div class="card-content"><!></div></div></div></div></div>`, 1);

export default function ProfileView($$anchor, $$props) {
	$.push($$props, true);

	let curPw = $.state('');
	let newPw = $.state('');
	let confirmPw = $.state('');
	let pwBusy = $.state(false);
	let totpData = $.state(null // { secret_base32, otpauth_uri }
	);
	let totpCode = $.state('');
	let totpBusy = $.state(false);
	let qr = $.derived(() => $.get(totpData) ? generateQrMatrix($.get(totpData).otpauth_uri) : null);

	async function submitPasswordChange(e) {
		e.preventDefault();

		if ($.get(newPw) !== $.get(confirmPw)) {
			notify('New passwords do not match', true);

			return;
		}

		$.set(pwBusy, true);

		try {
			await api('POST', '/api/v1/auth/password-change', { current_password: $.get(curPw), new_password: $.get(newPw) });
			$.set(curPw, '');
			$.set(newPw, '');
			$.set(confirmPw, '');
			notify('Password updated (other sessions revoked)');
		} catch(err) {
			notify(err.message, true);
		} finally {
			$.set(pwBusy, false);
		}
	}

	async function startTotpSetup() {
		$.set(totpBusy, true);

		try {
			$.set(totpData, await api('POST', '/api/v1/auth/totp/setup'), true);
			$.set(totpCode, '');
		} catch(err) {
			notify(err.message, true);
		} finally {
			$.set(totpBusy, false);
		}
	}

	async function verifyTotpSetup(e) {
		e.preventDefault();
		$.set(totpBusy, true);

		try {
			const r = await api('POST', '/api/v1/auth/totp/verify', { code: $.get(totpCode).trim() });

			if (r.token) {
				setToken(r.token, store.rememberMe);
			}

			$.set(totpData, null);
			$.set(totpCode, '');
			notify('Two-factor authentication enabled');
			await boot(true);
		} catch(err) {
			notify(err.message, true);
		} finally {
			$.set(totpBusy, false);
		}
	}

	async function copySecret() {
		if (!$.get(totpData)) return;

		try {
			await navigator.clipboard.writeText($.get(totpData).secret_base32);
			notify('2FA key copied to clipboard');
		} catch {
			notify('Copy failed — select and copy manually', true);
		}
	}

	var fragment = root_7();
	var div = $.sibling($.first_child(fragment), 2);
	var div_1 = $.child(div);
	var div_2 = $.sibling($.child(div_1), 2);
	var div_3 = $.child(div_2);
	var div_4 = $.child(div_3);
	var div_5 = $.child(div_4);
	var span = $.sibling($.child(div_5), 2);
	var text = $.child(span, true);

	$.reset(span);
	$.reset(div_5);
	$.reset(div_4);

	var div_6 = $.sibling(div_4, 2);
	var div_7 = $.child(div_6);
	var span_1 = $.sibling($.child(div_7), 2);
	var span_2 = $.child(span_1);
	var text_1 = $.child(span_2, true);

	$.reset(span_2);
	$.reset(span_1);
	$.reset(div_7);
	$.reset(div_6);

	var div_8 = $.sibling(div_6, 2);
	var div_9 = $.child(div_8);
	var span_3 = $.sibling($.child(div_9), 2);
	var node = $.child(span_3);

	{
		var consequent = ($$anchor) => {
			var span_4 = root();

			$.append($$anchor, span_4);
		};

		var alternate = ($$anchor) => {
			var span_5 = root_1();

			$.append($$anchor, span_5);
		};

		$.if(node, ($$render) => {
			if (store.me?.via_tether) $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.reset(span_3);
	$.reset(div_9);
	$.reset(div_8);
	$.reset(div_3);
	$.reset(div_2);
	$.reset(div_1);

	var div_10 = $.sibling(div_1, 2);
	var div_11 = $.child(div_10);
	var div_12 = $.child(div_11);
	var div_13 = $.sibling($.child(div_12), 2);
	var form = $.child(div_13);
	var div_14 = $.child(form);
	var div_15 = $.child(div_14);
	var input = $.sibling($.child(div_15), 2);

	$.remove_input_defaults(input);
	$.reset(div_15);

	var div_16 = $.sibling(div_15, 2);
	var input_1 = $.sibling($.child(div_16), 2);

	$.remove_input_defaults(input_1);
	$.reset(div_16);

	var div_17 = $.sibling(div_16, 2);
	var input_2 = $.sibling($.child(div_17), 2);

	$.remove_input_defaults(input_2);
	$.reset(div_17);

	var div_18 = $.sibling(div_17, 2);
	var button = $.child(div_18);
	var text_2 = $.child(button, true);

	$.reset(button);
	$.reset(div_18);
	$.reset(div_14);
	$.reset(form);
	$.reset(div_13);
	$.reset(div_12);
	$.reset(div_11);

	var div_19 = $.sibling(div_11, 2);
	var div_20 = $.child(div_19);
	var div_21 = $.sibling($.child(div_20), 2);
	var node_1 = $.child(div_21);

	{
		var consequent_1 = ($$anchor) => {
			var div_22 = root_2();

			$.append($$anchor, div_22);
		};

		var consequent_4 = ($$anchor) => {
			var div_23 = root_5();
			var node_2 = $.child(div_23);

			{
				var consequent_3 = ($$anchor) => {
					var div_24 = root_4();
					var svg = $.child(div_24);
					var rect = $.child(svg);
					var node_3 = $.sibling(rect);

					$.each(node_3, 17, () => $.get(qr).mat, $.index, ($$anchor, row, r) => {
						var fragment_1 = $.comment();
						var node_4 = $.first_child(fragment_1);

						$.each(node_4, 17, () => $.get(row), $.index, ($$anchor, cell, c) => {
							var fragment_2 = $.comment();
							var node_5 = $.first_child(fragment_2);

							{
								var consequent_2 = ($$anchor) => {
									var rect_1 = root_3();

									$.set_attribute(rect_1, 'x', c);
									$.set_attribute(rect_1, 'y', r);
									$.append($$anchor, rect_1);
								};

								$.if(node_5, ($$render) => {
									if ($.get(cell)) $$render(consequent_2);
								});
							}

							$.append($$anchor, fragment_2);
						});

						$.append($$anchor, fragment_1);
					});

					$.reset(svg);
					$.reset(div_24);

					$.template_effect(() => {
						$.set_attribute(svg, 'viewBox', `-4 -4 ${$.get(qr).size + 8} ${$.get(qr).size + 8}`);
						$.set_attribute(rect, 'width', $.get(qr).size + 8);
						$.set_attribute(rect, 'height', $.get(qr).size + 8);
					});

					$.append($$anchor, div_24);
				};

				$.if(node_2, ($$render) => {
					if ($.get(qr)) $$render(consequent_3);
				});
			}

			var div_25 = $.sibling(node_2, 2);
			var div_26 = $.sibling($.child(div_25), 2);
			var code = $.child(div_26);
			var text_3 = $.child(code, true);

			$.reset(code);

			var button_1 = $.sibling(code, 2);

			$.reset(div_26);
			$.reset(div_25);

			var form_1 = $.sibling(div_25, 2);
			var div_27 = $.child(form_1);
			var div_28 = $.child(div_27);
			var input_3 = $.sibling($.child(div_28), 2);

			$.remove_input_defaults(input_3);
			$.reset(div_28);

			var div_29 = $.sibling(div_28, 2);
			var button_2 = $.child(div_29);
			var text_4 = $.child(button_2, true);

			$.reset(button_2);

			var button_3 = $.sibling(button_2, 2);

			$.reset(div_29);
			$.reset(div_27);
			$.reset(form_1);
			$.reset(div_23);

			$.template_effect(() => {
				$.set_text(text_3, $.get(totpData).secret_base32);
				button_2.disabled = $.get(totpBusy);
				$.set_text(text_4, $.get(totpBusy) ? 'Verifying…' : 'Verify & Enable 2FA');
			});

			$.delegated('click', button_1, copySecret);
			$.event('submit', form_1, verifyTotpSetup);
			$.bind_value(input_3, () => $.get(totpCode), ($$value) => $.set(totpCode, $$value));

			$.delegated('click', button_3, () => {
				$.set(totpData, null);
			});

			$.append($$anchor, div_23);
		};

		var alternate_1 = ($$anchor) => {
			var div_30 = root_6();
			var div_31 = $.sibling($.child(div_30), 2);
			var button_4 = $.child(div_31);
			var text_5 = $.child(button_4, true);

			$.reset(button_4);
			$.reset(div_31);
			$.reset(div_30);

			$.template_effect(() => {
				button_4.disabled = $.get(totpBusy);
				$.set_text(text_5, $.get(totpBusy) ? 'Generating…' : 'Enable 2FA');
			});

			$.delegated('click', button_4, startTotpSetup);
			$.append($$anchor, div_30);
		};

		$.if(node_1, ($$render) => {
			if (store.me?.totp_enabled) $$render(consequent_1); else if ($.get(totpData)) $$render(consequent_4, 1); else $$render(alternate_1, -1);
		});
	}

	$.reset(div_21);
	$.reset(div_20);
	$.reset(div_19);
	$.reset(div_10);
	$.reset(div);

	$.template_effect(() => {
		$.set_text(text, store.me?.email || '');
		$.set_text(text_1, store.me?.role || 'user');
		button.disabled = $.get(pwBusy);
		$.set_text(text_2, $.get(pwBusy) ? 'Updating…' : 'Update Password');
	});

	$.event('submit', form, submitPasswordChange);
	$.bind_value(input, () => $.get(curPw), ($$value) => $.set(curPw, $$value));
	$.bind_value(input_1, () => $.get(newPw), ($$value) => $.set(newPw, $$value));
	$.bind_value(input_2, () => $.get(confirmPw), ($$value) => $.set(confirmPw, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
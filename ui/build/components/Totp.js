import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, boot, logout, setToken, setTotpPending } from "/components/store.js";

var root = $.from_html(`<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Verification failed</div> <div class="alert-description"> </div></div>`);
var root_1 = $.from_html(`<div class="login" data-surface="page"><div class="login-inner"><div class="card"><div class="card-header"><div class="card-title">Two-Factor Verification</div> <div class="card-description">Enter the 6-digit TOTP code from your authenticator app</div></div> <div class="card-content"><!> <form><div class="field-group"><div class="field"><label class="label" for="tc">Authentication Code</label> <input class="input as-mono" id="tc" placeholder="123456" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button" type="submit"> </button> <button class="button button-outline" type="button">Back to Login</button></div></div></form></div></div></div></div>`);

export default function Totp($$anchor, $$props) {
	$.push($$props, true);

	let totpInput = $.state('');
	let totpBusy = $.state(false);

	async function doTotpVerify(e) {
		e.preventDefault();
		$.set(totpBusy, true);
		store.totpError = '';

		try {
			const r = await api('POST', '/api/v1/auth/totp/verify', { code: $.get(totpInput).trim() });

			if (r.token) setToken(r.token, store.rememberMe);

			setTotpPending(false);
			$.set(totpInput, '');
			await boot(true);

			const role = store.me?.role || '';

			goto(role === 'super_admin' || role === 'admin' ? '/nodes' : '/servers');
		} catch(err) {
			store.totpError = err.message || 'Invalid code';
		} finally {
			$.set(totpBusy, false);
		}
	}

	var div = root_1();
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var div_3 = $.sibling($.child(div_2), 2);
	var node = $.child(div_3);

	{
		var consequent = ($$anchor) => {
			var div_4 = root();
			var div_5 = $.sibling($.child(div_4), 2);
			var text = $.child(div_5, true);

			$.reset(div_5);
			$.reset(div_4);
			$.template_effect(() => $.set_text(text, store.totpError));
			$.append($$anchor, div_4);
		};

		$.if(node, ($$render) => {
			if (store.totpError) $$render(consequent);
		});
	}

	var form = $.sibling(node, 2);
	var div_6 = $.child(form);
	var div_7 = $.child(div_6);
	var input = $.sibling($.child(div_7), 2);

	$.remove_input_defaults(input);
	$.reset(div_7);

	var div_8 = $.sibling(div_7, 2);
	var button = $.child(div_8);
	var text_1 = $.child(button, true);

	$.reset(button);

	var button_1 = $.sibling(button, 2);

	$.reset(div_8);
	$.reset(div_6);
	$.reset(form);
	$.reset(div_3);
	$.reset(div_2);
	$.reset(div_1);
	$.reset(div);

	$.template_effect(() => {
		button.disabled = $.get(totpBusy);
		$.set_text(text_1, $.get(totpBusy) ? 'Verifying…' : 'Verify');
	});

	$.event('submit', form, doTotpVerify);
	$.bind_value(input, () => $.get(totpInput), ($$value) => $.set(totpInput, $$value));

	$.delegated('click', button_1, function (...$$args) {
		logout?.apply(this, $$args);
	});

	$.append($$anchor, div);
	$.pop();
}

$.delegate(['click']);
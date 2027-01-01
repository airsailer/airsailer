import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, boot, setToken, setTotpPending } from "/components/store.js";

var root = $.from_html(`<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Sign in failed</div> <div class="alert-description"> </div></div>`);
var root_1 = $.from_html(`<div class="login" data-surface="page"><div class="login-inner"><div class="card"><div class="card-header"><div class="cluster" style="--cluster-gap: 0.625rem"><span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"></path><path d="M5 17 12 4l7 13H5Z"></path></svg></span> <div class="stack" style="--stack-gap: 0.125rem"><div class="card-title">Airsailer</div> <div class="card-description">Cloud Control Plane</div></div></div></div> <div class="card-content"><!> <form><div class="field-group"><div class="field"><label class="label" for="em">Email</label> <input class="input" id="em" type="email" placeholder="you@example.com" autocomplete="username" required=""/></div> <div class="field"><label class="label" for="pw">Password</label> <input class="input" id="pw" type="password" placeholder="••••••••••••" autocomplete="current-password" required=""/></div> <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer; font-size: var(--text-sm)"><input type="checkbox" class="checkbox" id="rem"/> <span>Remember me for 30 days</span></label> <div class="field"><button class="button" type="submit"> </button></div></div></form></div></div></div></div>`);

export default function Login($$anchor, $$props) {
	$.push($$props, true);

	let loginEmail = $.state('');
	let loginPassword = $.state('');
	let loginRemember = $.state(false);
	let loginBusy = $.state(false);

	async function doLogin(e) {
		e.preventDefault();
		$.set(loginBusy, true);
		store.loginError = '';

		try {
			const r = await api('POST', '/api/v1/auth/login', {
				email: $.get(loginEmail).trim(),
				password: $.get(loginPassword),
				remember_me: Boolean($.get(loginRemember))
			});

			setToken(r.token, $.get(loginRemember));
			$.set(loginPassword, '');

			if (r.totp_required) {
				setTotpPending(true);
				goto('/totp');

				return;
			}

			setTotpPending(false);
			await boot(true);

			const role = store.me?.role || '';

			goto(role === 'super_admin' || role === 'admin' ? '/nodes' : '/servers');
		} catch(err) {
			store.loginError = err.message || 'Sign in failed';
		} finally {
			$.set(loginBusy, false);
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
			$.template_effect(() => $.set_text(text, store.loginError));
			$.append($$anchor, div_4);
		};

		$.if(node, ($$render) => {
			if (store.loginError) $$render(consequent);
		});
	}

	var form = $.sibling(node, 2);
	var div_6 = $.child(form);
	var div_7 = $.child(div_6);
	var input = $.sibling($.child(div_7), 2);

	$.remove_input_defaults(input);
	$.reset(div_7);

	var div_8 = $.sibling(div_7, 2);
	var input_1 = $.sibling($.child(div_8), 2);

	$.remove_input_defaults(input_1);
	$.reset(div_8);

	var label = $.sibling(div_8, 2);
	var input_2 = $.child(label);

	$.remove_input_defaults(input_2);
	$.next(2);
	$.reset(label);

	var div_9 = $.sibling(label, 2);
	var button = $.child(div_9);
	var text_1 = $.child(button, true);

	$.reset(button);
	$.reset(div_9);
	$.reset(div_6);
	$.reset(form);
	$.reset(div_3);
	$.reset(div_2);
	$.reset(div_1);
	$.reset(div);

	$.template_effect(() => {
		button.disabled = $.get(loginBusy);
		$.set_text(text_1, $.get(loginBusy) ? 'Signing in…' : 'Sign In');
	});

	$.event('submit', form, doLogin);
	$.bind_value(input, () => $.get(loginEmail), ($$value) => $.set(loginEmail, $$value));
	$.bind_value(input_1, () => $.get(loginPassword), ($$value) => $.set(loginPassword, $$value));
	$.bind_checked(input_2, () => $.get(loginRemember), ($$value) => $.set(loginRemember, $$value));
	$.append($$anchor, div);
	$.pop();
}
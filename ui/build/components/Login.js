import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, boot, setToken, setTotpPending, toggleTheme } from "/components/store.js";

var root = $.from_svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`);
var root_1 = $.from_svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>`);
var root_2 = $.from_html(`<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Sign in failed</div> <div class="alert-description"> </div></div>`);
var root_3 = $.from_html(`<div class="login" data-surface="page" style="position: relative"><button class="button button-ghost button-icon" type="button" style="position: fixed; top: 1rem; right: 1rem; z-index: 20"><!></button> <div class="login-inner"><div class="card"><div class="card-header"><div class="cluster" style="--cluster-gap: 0.625rem"><span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"></path><path d="M5 17 12 4l7 13H5Z"></path></svg></span> <div class="stack" style="--stack-gap: 0.125rem"><div class="card-title">Airsailer</div> <div class="card-description">Cloud Control Plane</div></div></div></div> <div class="card-content"><!> <form><div class="field-group"><div class="field"><label class="label" for="em">Email</label> <input class="input" id="em" type="email" placeholder="you@example.com" autocomplete="username" required=""/></div> <div class="field"><label class="label" for="pw">Password</label> <input class="input" id="pw" type="password" placeholder="••••••••••••" autocomplete="current-password" required=""/></div> <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer; font-size: var(--text-sm)"><input type="checkbox" class="checkbox" id="rem"/> <span>Remember me for 30 days</span></label> <div class="field"><button class="button" type="submit"> </button></div></div></form></div></div></div></div>`);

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

	var div = root_3();
	var button = $.child(div);
	var node = $.child(button);

	{
		var consequent = ($$anchor) => {
			var svg = root();

			$.append($$anchor, svg);
		};

		var alternate = ($$anchor) => {
			var svg_1 = root_1();

			$.append($$anchor, svg_1);
		};

		$.if(node, ($$render) => {
			if (store.theme === 'dark') $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.reset(button);

	var div_1 = $.sibling(button, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.sibling($.child(div_2), 2);
	var node_1 = $.child(div_3);

	{
		var consequent_1 = ($$anchor) => {
			var div_4 = root_2();
			var div_5 = $.sibling($.child(div_4), 2);
			var text = $.child(div_5, true);

			$.reset(div_5);
			$.reset(div_4);
			$.template_effect(() => $.set_text(text, store.loginError));
			$.append($$anchor, div_4);
		};

		$.if(node_1, ($$render) => {
			if (store.loginError) $$render(consequent_1);
		});
	}

	var form = $.sibling(node_1, 2);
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
	var button_1 = $.child(div_9);
	var text_1 = $.child(button_1, true);

	$.reset(button_1);
	$.reset(div_9);
	$.reset(div_6);
	$.reset(form);
	$.reset(div_3);
	$.reset(div_2);
	$.reset(div_1);
	$.reset(div);

	$.template_effect(() => {
		$.set_attribute(button, 'aria-label', store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
		$.set_attribute(button, 'title', store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
		button_1.disabled = $.get(loginBusy);
		$.set_text(text_1, $.get(loginBusy) ? 'Signing in…' : 'Sign In');
	});

	$.delegated('click', button, function (...$$args) {
		toggleTheme?.apply(this, $$args);
	});

	$.event('submit', form, doLogin);
	$.bind_value(input, () => $.get(loginEmail), ($$value) => $.set(loginEmail, $$value));
	$.bind_value(input_1, () => $.get(loginPassword), ($$value) => $.set(loginPassword, $$value));
	$.bind_checked(input_2, () => $.get(loginRemember), ($$value) => $.set(loginRemember, $$value));
	$.append($$anchor, div);
	$.pop();
}

$.delegate(['click']);
import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-secondary"> </span></td><td><span> </span></td><td><button class="button button-destructive button-sm" type="button">Delete</button></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="4" class="as-muted">No users found.</td></tr>`);
var root_2 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New User"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Create User Account</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="nu_e">Email</label><input class="input" id="nu_e" type="email" required=""/></div> <div class="field"><label class="label" for="nu_p">Password (8–72 chars)</label><input class="input" id="nu_p" type="password" minlength="8" maxlength="72" required=""/></div> <div class="field"><label class="label" for="nu_r">Role</label> <select class="select" id="nu_r"><option>user (Customer / Tenant)</option><option>admin</option><option>super_admin</option></select></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create User</button></div></div></form></div></div></div>`);
var root_3 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Platform Users</div> <div class="card-description">Provision independent customer accounts or secondary platform administrators.</div> <div class="card-action"><button class="button button-sm" type="button">+ New User</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Role</th><th>2FA</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function UsersView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let email = $.state('');
	let password = $.state('');
	let role = $.state('user');

	async function createUser(e) {
		e.preventDefault();

		try {
			await api('POST', '/api/v1/users', {
				email: $.get(email).trim(),
				password: $.get(password),
				role: $.get(role)
			});

			$.set(showCreate, false);
			$.set(email, '');
			$.set(password, '');
			$.set(role, 'user');
			notify('User created with personal account and default project');
			await loadTab('users');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteUser(u) {
		openConfirm(`Delete user '${u.email}'?`, 'Users owning active containers cannot be deleted. The last super_admin is always protected.', 'Delete User', async () => {
			try {
				await api('DELETE', `/api/v1/users/${encodeURIComponent(u.id)}`);
				notify(`User '${u.email}' deleted`);
				await loadTab('users');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_3();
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
		() => store.data.users,
		(u) => u.id,
		($$anchor, u) => {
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
			var button_1 = $.child(td_3);

			$.reset(td_3);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text, $.get(u).email);
				$.set_text(text_1, $.get(u).role);
				$.set_class(span_1, 1, `badge ${$.get(u).totp_enabled ? 'badge-secondary' : 'badge-outline'}`);
				$.set_text(text_2, $.get(u).totp_enabled ? 'Enabled' : 'Off');
			});

			$.delegated('click', button_1, () => deleteUser($.get(u)));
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
		var consequent = ($$anchor) => {
			var div_5 = root_2();
			var div_6 = $.child(div_5);
			var div_7 = $.sibling($.child(div_6), 2);
			var form = $.child(div_7);
			var div_8 = $.child(form);
			var div_9 = $.child(div_8);
			var input = $.sibling($.child(div_9));

			$.remove_input_defaults(input);
			$.reset(div_9);

			var div_10 = $.sibling(div_9, 2);
			var input_1 = $.sibling($.child(div_10));

			$.remove_input_defaults(input_1);
			$.reset(div_10);

			var div_11 = $.sibling(div_10, 2);
			var select = $.sibling($.child(div_11), 2);
			var option = $.child(select);

			option.value = option.__value = 'user';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'admin';

			var option_2 = $.sibling(option_1);

			option_2.value = option_2.__value = 'super_admin';
			$.reset(select);
			$.reset(div_11);

			var div_12 = $.sibling(div_11, 2);
			var button_2 = $.child(div_12);

			$.next(2);
			$.reset(div_12);
			$.reset(div_8);
			$.reset(form);
			$.reset(div_7);
			$.reset(div_6);
			$.reset(div_5);
			$.event('submit', form, createUser);
			$.bind_value(input, () => $.get(email), ($$value) => $.set(email, $$value));
			$.bind_value(input_1, () => $.get(password), ($$value) => $.set(password, $$value));
			$.bind_select_value(select, () => $.get(role), ($$value) => $.set(role, $$value));

			$.delegated('click', button_2, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_5);
		};

		$.if(node, ($$render) => {
			if ($.get(showCreate)) $$render(consequent);
		});
	}

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
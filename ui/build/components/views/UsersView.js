import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button class="button button-destructive button-sm" type="button">Delete</button>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-secondary"> </span></td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit</button> <!></div></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="4" class="as-muted">No users found.</td></tr>`);
var root_3 = $.from_html(`<label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Reset / disable 2FA for account recovery</span></label>`);
var root_4 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="eu_r">Role</label> <select class="select" id="eu_r"><option>user (Customer / Tenant)</option><option>admin</option><option>super_admin</option></select></div> <div class="field"><label class="label" for="eu_p">Reset Password (optional, 8–72 chars)</label> <input class="input" id="eu_p" type="password" minlength="8" maxlength="72" placeholder="Leave blank to keep current"/></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Changes</button></div></div></form>`);
var root_5 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="nu_e">Email</label><input class="input" id="nu_e" type="email" required=""/></div> <div class="field"><label class="label" for="nu_p">Password (8–72 chars)</label><input class="input" id="nu_p" type="password" minlength="8" maxlength="72" required=""/></div> <div class="field"><label class="label" for="nu_r">Role</label> <select class="select" id="nu_r"><option>user (Customer / Tenant)</option><option>admin</option><option>super_admin</option></select></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create User</button></div></div></form>`);
var root_6 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Platform Users</h1> <p class="as-page-desc">Provision customer accounts, adjust platform roles, and recover locked 2FA or passwords.</p></div> <div class="cluster" style="--cluster-gap: 0.5rem"><input class="input" type="search" style="width: 14rem" placeholder="Search email or role…"/> <button class="button button-sm" type="button">+ New User</button></div></header> <div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Role</th><th>2FA</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!>`, 1);

export default function UsersView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let editUserTarget = $.state(null);
	let editRole = $.state('user');
	let editPassword = $.state('');
	let editResetTotp = $.state(false);
	let userSearch = $.state('');
	let email = $.state('');
	let password = $.state('');
	let role = $.state('user');

	let filteredUsers = $.derived(() => store.data.users.filter((u) => {
		const q = $.get(userSearch).trim().toLowerCase();

		return !q || `${u.email} ${u.role}`.toLowerCase().includes(q);
	}));

	function openEditUser(u) {
		$.set(editUserTarget, u, true);
		$.set(editRole, u.role || 'user', true);
		$.set(editPassword, '');
		$.set(editResetTotp, false);
	}

	async function saveEditUser(e) {
		e.preventDefault();

		if (!$.get(editUserTarget)) return;

		const payload = {
			role: $.get(editRole),
			reset_totp: Boolean($.get(editResetTotp))
		};

		if ($.get(editPassword).trim()) payload.password = $.get(editPassword);

		try {
			await api('PATCH', `/api/v1/users/${encodeURIComponent($.get(editUserTarget).id)}`, payload);
			$.set(editUserTarget, null);
			notify('User updated');
			await loadTab('users', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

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

	var fragment = root_6();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var input = $.child(div);

	$.remove_input_defaults(input);

	var button = $.sibling(input, 2);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var text = $.child(div_3);

	$.reset(div_3);
	$.reset(div_2);

	var div_4 = $.sibling(div_2, 2);
	var div_5 = $.child(div_4);
	var table = $.child(div_5);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(filteredUsers),
		(u) => u.id,
		($$anchor, u) => {
			var tr = root_1();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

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
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var div_6 = $.child(td_3);
			var button_1 = $.child(div_6);
			var node = $.sibling(button_1, 2);

			{
				var consequent = ($$anchor) => {
					var button_2 = root();

					$.delegated('click', button_2, () => deleteUser($.get(u)));
					$.append($$anchor, button_2);
				};

				$.if(node, ($$render) => {
					if ($.get(u).id !== store.me?.user_id) $$render(consequent);
				});
			}

			$.reset(div_6);
			$.reset(td_3);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text_1, $.get(u).email);
				$.set_text(text_2, $.get(u).role);
				$.set_class(span_1, 1, `badge ${$.get(u).totp_enabled ? 'badge-secondary' : 'badge-outline'}`);
				$.set_text(text_3, $.get(u).totp_enabled ? 'Enabled' : 'Off');
			});

			$.delegated('click', button_1, () => openEditUser($.get(u)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div_1);

	var node_1 = $.sibling(div_1, 2);

	{
		let $0 = $.derived(() => Boolean($.get(editUserTarget)));

		let $1 = $.derived(() => $.get(editUserTarget)
			? `Edit User — ${$.get(editUserTarget).email}`
			: 'Edit User');

		Dialog(node_1, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},
			maxWidth: '28rem',
			onclose: () => {
				$.set(editUserTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form = root_4();
				var div_7 = $.child(form);
				var div_8 = $.child(div_7);
				var select = $.sibling($.child(div_8), 2);
				var option = $.child(select);

				option.value = option.__value = 'user';

				var option_1 = $.sibling(option);

				option_1.value = option_1.__value = 'admin';

				var option_2 = $.sibling(option_1);

				option_2.value = option_2.__value = 'super_admin';
				$.reset(select);
				$.reset(div_8);

				var div_9 = $.sibling(div_8, 2);
				var input_1 = $.sibling($.child(div_9), 2);

				$.remove_input_defaults(input_1);
				$.reset(div_9);

				var node_2 = $.sibling(div_9, 2);

				{
					var consequent_1 = ($$anchor) => {
						var label = root_3();
						var input_2 = $.child(label);

						$.remove_input_defaults(input_2);
						$.next(2);
						$.reset(label);
						$.bind_checked(input_2, () => $.get(editResetTotp), ($$value) => $.set(editResetTotp, $$value));
						$.append($$anchor, label);
					};

					$.if(node_2, ($$render) => {
						if ($.get(editUserTarget)?.totp_enabled) $$render(consequent_1);
					});
				}

				var div_10 = $.sibling(node_2, 2);
				var button_3 = $.child(div_10);

				$.next(2);
				$.reset(div_10);
				$.reset(div_7);
				$.reset(form);
				$.event('submit', form, saveEditUser);
				$.bind_select_value(select, () => $.get(editRole), ($$value) => $.set(editRole, $$value));
				$.bind_value(input_1, () => $.get(editPassword), ($$value) => $.set(editPassword, $$value));

				$.delegated('click', button_3, () => {
					$.set(editUserTarget, null);
				});

				$.append($$anchor, form);
			},
			$$slots: { default: true }
		});
	}

	var node_3 = $.sibling(node_1, 2);

	Dialog(node_3, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Create User Account',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_1 = root_5();
			var div_11 = $.child(form_1);
			var div_12 = $.child(div_11);
			var input_3 = $.sibling($.child(div_12));

			$.remove_input_defaults(input_3);
			$.reset(div_12);

			var div_13 = $.sibling(div_12, 2);
			var input_4 = $.sibling($.child(div_13));

			$.remove_input_defaults(input_4);
			$.reset(div_13);

			var div_14 = $.sibling(div_13, 2);
			var select_1 = $.sibling($.child(div_14), 2);
			var option_3 = $.child(select_1);

			option_3.value = option_3.__value = 'user';

			var option_4 = $.sibling(option_3);

			option_4.value = option_4.__value = 'admin';

			var option_5 = $.sibling(option_4);

			option_5.value = option_5.__value = 'super_admin';
			$.reset(select_1);
			$.reset(div_14);

			var div_15 = $.sibling(div_14, 2);
			var button_4 = $.child(div_15);

			$.next(2);
			$.reset(div_15);
			$.reset(div_11);
			$.reset(form_1);
			$.event('submit', form_1, createUser);
			$.bind_value(input_3, () => $.get(email), ($$value) => $.set(email, $$value));
			$.bind_value(input_4, () => $.get(password), ($$value) => $.set(password, $$value));
			$.bind_select_value(select_1, () => $.get(role), ($$value) => $.set(role, $$value));

			$.delegated('click', button_4, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form_1);
		},
		$$slots: { default: true }
	});

	$.template_effect(() => $.set_text(text, `Accounts (${$.get(filteredUsers).length ?? ''})`));
	$.bind_value(input, () => $.get(userSearch), ($$value) => $.set(userSearch, $$value));

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
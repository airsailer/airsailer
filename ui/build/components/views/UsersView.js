import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, notify, openConfirm, loadTab, enterActAs } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<span class="badge badge-outline"> </span>`);
var root_1 = $.from_html(`<button class="button button-outline button-sm" type="button">Open Account</button>`);
var root_2 = $.from_html(`<button class="button button-destructive button-sm" type="button">Delete</button>`);
var root_3 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-muted"> </td><td><div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap"><span class="badge badge-secondary"> </span> <!></div></td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><!> <button class="button button-outline button-sm" type="button">Edit</button> <!></div></td></tr>`);
var root_4 = $.from_html(`<tr><td colspan="5" class="as-muted">No staff accounts match your search.</td></tr>`);
var root_5 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-muted"> </td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><!> <button class="button button-outline button-sm" type="button">Edit</button> <!></div></td></tr>`);
var root_6 = $.from_html(`<tr><td colspan="4" class="as-muted">No user accounts found.</td></tr>`);
var root_7 = $.from_html(`<option> </option>`);
var root_8 = $.from_html(`<div class="field"><label class="label" for="eu_sr">Staff Role (optional)</label> <select class="select" id="eu_sr"><option>None (regular customer)</option><!></select></div> <div class="field"><label class="label" for="eu_sp">Direct Permission Overrides (CSV)</label> <input class="input as-mono" id="eu_sp" placeholder="customers.read,support.read"/></div>`, 1);
var root_9 = $.from_html(`<label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Reset / disable 2FA for account recovery</span></label>`);
var root_10 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="eu_r">Platform Role</label> <select class="select" id="eu_r"><option>user (Customer / Staff)</option><option>admin</option><option>super_admin</option></select></div> <!> <div class="field"><label class="label" for="eu_p">Reset Password (optional, 8–72 chars)</label> <input class="input" id="eu_p" type="password" minlength="8" maxlength="72" placeholder="Leave blank to keep current"/></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Changes</button></div></div></form>`);
var root_11 = $.from_html(`<option>super_admin</option>`);
var root_12 = $.from_html(`<div class="field"><label class="label" for="nu_sr">Staff Role (optional)</label> <select class="select" id="nu_sr"><option>None (regular customer)</option><!></select></div>`);
var root_13 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="nu_e">Email</label><input class="input" id="nu_e" type="email" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="nu_fn">First Name (optional)</label><input class="input" id="nu_fn" placeholder="Jane" maxlength="80"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="nu_ln">Last Name (optional)</label><input class="input" id="nu_ln" placeholder="Doe" maxlength="80"/></div></div></div> <div class="field"><label class="label" for="nu_p">Password (8–72 chars)</label><input class="input" id="nu_p" type="password" minlength="8" maxlength="72" required=""/></div> <div class="field"><label class="label" for="nu_r">Platform Role</label> <select class="select" id="nu_r"><option>user (Customer / Staff)</option><option>admin</option><!></select></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create User</button></div></div></form>`);
var root_14 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Users</h1></div> <div><button class="button button-sm" type="button">+ New User</button></div></header> <div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><input class="input" type="search" style="width: 14rem" placeholder="Search staff…"/></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Name</th><th>Role</th><th>2FA</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><input class="input" type="search" style="width: 14rem" placeholder="Search users…"/></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Name</th><th>2FA</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div></div> <!> <!>`, 1);

export default function UsersView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let editUserTarget = $.state(null);
	let editRole = $.state('user');
	let editStaffRoleId = $.state('');
	let editStaffPerms = $.state('');
	let editPassword = $.state('');
	let editResetTotp = $.state(false);
	let staffSearch = $.state('');
	let userSearch = $.state('');
	let email = $.state('');
	let password = $.state('');
	let firstName = $.state('');
	let lastName = $.state('');
	let role = $.state('user');
	let createStaffRoleId = $.state('');

	function isStaffAccount(u) {
		return u.role === 'super_admin' || u.role === 'admin' || Boolean(u.staff_role_id);
	}

	function roleNameById(rid) {
		if (!rid) return '';

		const r = store.data.staffRoles.find((x) => x.id === rid);

		return r ? r.name : rid;
	}

	let staffAccounts = $.derived(() => store.data.users.filter((u) => {
		if (!isStaffAccount(u)) return false;

		const q = $.get(staffSearch).trim().toLowerCase();

		return !q || `${u.email} ${u.first_name || ''} ${u.last_name || ''} ${u.role} ${roleNameById(u.staff_role_id)}`.toLowerCase().includes(q);
	}));

	let customerAccounts = $.derived(() => store.data.users.filter((u) => {
		if (isStaffAccount(u)) return false;

		const q = $.get(userSearch).trim().toLowerCase();

		return !q || `${u.email} ${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(q);
	}));

	function openEditUser(u) {
		$.set(editUserTarget, u, true);
		$.set(editRole, u.role || 'user', true);
		$.set(editStaffRoleId, u.staff_role_id || '', true);
		$.set(editStaffPerms, '');
		$.set(editPassword, '');
		$.set(editResetTotp, false);

		api('GET', `/api/v1/admin/staff/${encodeURIComponent(u.id)}/permissions`).then((r) => {
			if ($.get(editUserTarget)?.id === u.id) $.set(editStaffPerms, r.permissions || '', true);
		}).catch(() => {});
	}

	async function saveEditUser(e) {
		e.preventDefault();

		if (!$.get(editUserTarget)) return;

		const uid = $.get(editUserTarget).id;

		const payload = {
			role: $.get(editRole),
			reset_totp: Boolean($.get(editResetTotp))
		};

		if ($.get(editPassword).trim()) payload.password = $.get(editPassword);

		try {
			await api('PATCH', `/api/v1/users/${encodeURIComponent(uid)}`, payload);

			if ($.get(editRole) === 'user') {
				await api('PUT', `/api/v1/admin/users/${encodeURIComponent(uid)}/staff-role`, { staff_role_id: $.get(editStaffRoleId) });
				await api('PUT', `/api/v1/admin/staff/${encodeURIComponent(uid)}/permissions`, { permissions: $.get(editStaffPerms).trim() });
			}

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
			const payload = {
				email: $.get(email).trim(),
				password: $.get(password),
				role: $.get(role),
				first_name: $.get(firstName).trim(),
				last_name: $.get(lastName).trim()
			};

			if ($.get(role) === 'user' && $.get(createStaffRoleId)) {
				payload.staff_role_id = $.get(createStaffRoleId);
			}

			await api('POST', '/api/v1/users', payload);
			$.set(showCreate, false);
			$.set(email, '');
			$.set(password, '');
			$.set(firstName, '');
			$.set(lastName, '');
			$.set(role, 'user');
			$.set(createStaffRoleId, '');
			notify('User created');
			await loadTab('users', true);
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

	var fragment = root_14();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var div_4 = $.child(div_3);
	var text = $.child(div_4);

	$.reset(div_4);

	var div_5 = $.sibling(div_4, 2);
	var input = $.child(div_5);

	$.remove_input_defaults(input);
	$.reset(div_5);
	$.reset(div_3);

	var div_6 = $.sibling(div_3, 2);
	var div_7 = $.child(div_6);
	var table = $.child(div_7);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(staffAccounts),
		(u) => u.id,
		($$anchor, u) => {
			var tr = root_3();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_2 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var div_8 = $.child(td_2);
			var span = $.child(div_8);
			var text_3 = $.child(span, true);

			$.reset(span);

			var node = $.sibling(span, 2);

			{
				var consequent = ($$anchor) => {
					var span_1 = root();
					var text_4 = $.child(span_1, true);

					$.reset(span_1);
					$.template_effect(($0) => $.set_text(text_4, $0), [() => roleNameById($.get(u).staff_role_id)]);
					$.append($$anchor, span_1);
				};

				$.if(node, ($$render) => {
					if ($.get(u).staff_role_id) $$render(consequent);
				});
			}

			$.reset(div_8);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var span_2 = $.child(td_3);
			var text_5 = $.child(span_2, true);

			$.reset(span_2);
			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var div_9 = $.child(td_4);
			var node_1 = $.child(div_9);

			{
				var consequent_1 = ($$anchor) => {
					var button_1 = root_1();

					$.delegated('click', button_1, async () => {
						try {
							await enterActAs($.get(u).id, $.get(u).email);
							goto('/servers');
						} catch(err) {
							notify(err.message, true);
						}
					});

					$.append($$anchor, button_1);
				};

				$.if(node_1, ($$render) => {
					if ($.get(u).id !== store.me?.user_id && $.get(u).role !== 'super_admin') $$render(consequent_1);
				});
			}

			var button_2 = $.sibling(node_1, 2);
			var node_2 = $.sibling(button_2, 2);

			{
				var consequent_2 = ($$anchor) => {
					var button_3 = root_2();

					$.delegated('click', button_3, () => deleteUser($.get(u)));
					$.append($$anchor, button_3);
				};

				$.if(node_2, ($$render) => {
					if ($.get(u).id !== store.me?.user_id) $$render(consequent_2);
				});
			}

			$.reset(div_9);
			$.reset(td_4);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text_1, $.get(u).email);
					$.set_text(text_2, $0);
					$.set_text(text_3, $.get(u).role);
					$.set_class(span_2, 1, `badge ${$.get(u).totp_enabled ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_5, $.get(u).totp_enabled ? 'Enabled' : 'Off');
				},
				[
					() => [$.get(u).first_name, $.get(u).last_name].filter(Boolean).join(' ') || '—'
				]
			);

			$.delegated('click', button_2, () => openEditUser($.get(u)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_4();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_7);
	$.reset(div_6);
	$.reset(div_2);

	var div_10 = $.sibling(div_2, 2);
	var div_11 = $.child(div_10);
	var div_12 = $.child(div_11);
	var text_6 = $.child(div_12);

	$.reset(div_12);

	var div_13 = $.sibling(div_12, 2);
	var input_1 = $.child(div_13);

	$.remove_input_defaults(input_1);
	$.reset(div_13);
	$.reset(div_11);

	var div_14 = $.sibling(div_11, 2);
	var div_15 = $.child(div_14);
	var table_1 = $.child(div_15);
	var tbody_1 = $.sibling($.child(table_1));

	$.each(
		tbody_1,
		21,
		() => $.get(customerAccounts),
		(u) => u.id,
		($$anchor, u) => {
			var tr_2 = root_5();
			var td_5 = $.child(tr_2);
			var text_7 = $.child(td_5, true);

			$.reset(td_5);

			var td_6 = $.sibling(td_5);
			var text_8 = $.child(td_6, true);

			$.reset(td_6);

			var td_7 = $.sibling(td_6);
			var span_3 = $.child(td_7);
			var text_9 = $.child(span_3, true);

			$.reset(span_3);
			$.reset(td_7);

			var td_8 = $.sibling(td_7);
			var div_16 = $.child(td_8);
			var node_3 = $.child(div_16);

			{
				var consequent_3 = ($$anchor) => {
					var button_4 = root_1();

					$.delegated('click', button_4, async () => {
						try {
							await enterActAs($.get(u).id, $.get(u).email);
							goto('/servers');
						} catch(err) {
							notify(err.message, true);
						}
					});

					$.append($$anchor, button_4);
				};

				$.if(node_3, ($$render) => {
					if ($.get(u).id !== store.me?.user_id && $.get(u).role !== 'super_admin') $$render(consequent_3);
				});
			}

			var button_5 = $.sibling(node_3, 2);
			var node_4 = $.sibling(button_5, 2);

			{
				var consequent_4 = ($$anchor) => {
					var button_6 = root_2();

					$.delegated('click', button_6, () => deleteUser($.get(u)));
					$.append($$anchor, button_6);
				};

				$.if(node_4, ($$render) => {
					if ($.get(u).id !== store.me?.user_id) $$render(consequent_4);
				});
			}

			$.reset(div_16);
			$.reset(td_8);
			$.reset(tr_2);

			$.template_effect(
				($0) => {
					$.set_text(text_7, $.get(u).email);
					$.set_text(text_8, $0);
					$.set_class(span_3, 1, `badge ${$.get(u).totp_enabled ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_9, $.get(u).totp_enabled ? 'Enabled' : 'Off');
				},
				[
					() => [$.get(u).first_name, $.get(u).last_name].filter(Boolean).join(' ') || '—'
				]
			);

			$.delegated('click', button_5, () => openEditUser($.get(u)));
			$.append($$anchor, tr_2);
		},
		($$anchor) => {
			var tr_3 = root_6();

			$.append($$anchor, tr_3);
		}
	);

	$.reset(tbody_1);
	$.reset(table_1);
	$.reset(div_15);
	$.reset(div_14);
	$.reset(div_10);
	$.reset(div_1);

	var node_5 = $.sibling(div_1, 2);

	{
		let $0 = $.derived(() => Boolean($.get(editUserTarget)));

		let $1 = $.derived(() => $.get(editUserTarget)
			? `Edit User — ${$.get(editUserTarget).email}`
			: 'Edit User');

		Dialog(node_5, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},
			maxWidth: '30rem',
			onclose: () => {
				$.set(editUserTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form = root_10();
				var div_17 = $.child(form);
				var div_18 = $.child(div_17);
				var select = $.sibling($.child(div_18), 2);
				var option = $.child(select);

				option.value = option.__value = 'user';

				var option_1 = $.sibling(option);

				option_1.value = option_1.__value = 'admin';

				var option_2 = $.sibling(option_1);

				option_2.value = option_2.__value = 'super_admin';
				$.reset(select);
				$.reset(div_18);

				var node_6 = $.sibling(div_18, 2);

				{
					var consequent_5 = ($$anchor) => {
						var fragment_1 = root_8();
						var div_19 = $.first_child(fragment_1);
						var select_1 = $.sibling($.child(div_19), 2);
						var option_3 = $.child(select_1);

						option_3.value = option_3.__value = '';

						var node_7 = $.sibling(option_3);

						$.each(node_7, 17, () => store.data.staffRoles, (sr) => sr.id, ($$anchor, sr) => {
							var option_4 = root_7();
							var text_10 = $.child(option_4, true);

							$.reset(option_4);

							var option_4_value = {};

							$.template_effect(() => {
								$.set_text(text_10, $.get(sr).name);

								if (option_4_value !== (option_4_value = $.get(sr).id)) {
									option_4.value = (option_4.__value = $.get(sr).id) ?? '';
								}
							});

							$.append($$anchor, option_4);
						});

						$.reset(select_1);
						$.reset(div_19);

						var div_20 = $.sibling(div_19, 2);
						var input_2 = $.sibling($.child(div_20), 2);

						$.remove_input_defaults(input_2);
						$.reset(div_20);
						$.bind_select_value(select_1, () => $.get(editStaffRoleId), ($$value) => $.set(editStaffRoleId, $$value));
						$.bind_value(input_2, () => $.get(editStaffPerms), ($$value) => $.set(editStaffPerms, $$value));
						$.append($$anchor, fragment_1);
					};

					$.if(node_6, ($$render) => {
						if ($.get(editRole) === 'user') $$render(consequent_5);
					});
				}

				var div_21 = $.sibling(node_6, 2);
				var input_3 = $.sibling($.child(div_21), 2);

				$.remove_input_defaults(input_3);
				$.reset(div_21);

				var node_8 = $.sibling(div_21, 2);

				{
					var consequent_6 = ($$anchor) => {
						var label = root_9();
						var input_4 = $.child(label);

						$.remove_input_defaults(input_4);
						$.next(2);
						$.reset(label);
						$.bind_checked(input_4, () => $.get(editResetTotp), ($$value) => $.set(editResetTotp, $$value));
						$.append($$anchor, label);
					};

					$.if(node_8, ($$render) => {
						if ($.get(editUserTarget)?.totp_enabled) $$render(consequent_6);
					});
				}

				var div_22 = $.sibling(node_8, 2);
				var button_7 = $.child(div_22);

				$.next(2);
				$.reset(div_22);
				$.reset(div_17);
				$.reset(form);
				$.event('submit', form, saveEditUser);
				$.bind_select_value(select, () => $.get(editRole), ($$value) => $.set(editRole, $$value));
				$.bind_value(input_3, () => $.get(editPassword), ($$value) => $.set(editPassword, $$value));

				$.delegated('click', button_7, () => {
					$.set(editUserTarget, null);
				});

				$.append($$anchor, form);
			},
			$$slots: { default: true }
		});
	}

	var node_9 = $.sibling(node_5, 2);

	Dialog(node_9, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Create User Account',
		maxWidth: '30rem',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_1 = root_13();
			var div_23 = $.child(form_1);
			var div_24 = $.child(div_23);
			var input_5 = $.sibling($.child(div_24));

			$.remove_input_defaults(input_5);
			$.reset(div_24);

			var div_25 = $.sibling(div_24, 2);
			var div_26 = $.child(div_25);
			var div_27 = $.child(div_26);
			var input_6 = $.sibling($.child(div_27));

			$.remove_input_defaults(input_6);
			$.reset(div_27);
			$.reset(div_26);

			var div_28 = $.sibling(div_26, 2);
			var div_29 = $.child(div_28);
			var input_7 = $.sibling($.child(div_29));

			$.remove_input_defaults(input_7);
			$.reset(div_29);
			$.reset(div_28);
			$.reset(div_25);

			var div_30 = $.sibling(div_25, 2);
			var input_8 = $.sibling($.child(div_30));

			$.remove_input_defaults(input_8);
			$.reset(div_30);

			var div_31 = $.sibling(div_30, 2);
			var select_2 = $.sibling($.child(div_31), 2);
			var option_5 = $.child(select_2);

			option_5.value = option_5.__value = 'user';

			var option_6 = $.sibling(option_5);

			option_6.value = option_6.__value = 'admin';

			var node_10 = $.sibling(option_6);

			{
				var consequent_7 = ($$anchor) => {
					var option_7 = root_11();

					option_7.value = option_7.__value = 'super_admin';
					$.append($$anchor, option_7);
				};

				$.if(node_10, ($$render) => {
					if (store.me?.role === 'super_admin') $$render(consequent_7);
				});
			}

			$.reset(select_2);
			$.reset(div_31);

			var node_11 = $.sibling(div_31, 2);

			{
				var consequent_8 = ($$anchor) => {
					var div_32 = root_12();
					var select_3 = $.sibling($.child(div_32), 2);
					var option_8 = $.child(select_3);

					option_8.value = option_8.__value = '';

					var node_12 = $.sibling(option_8);

					$.each(node_12, 17, () => store.data.staffRoles, (sr) => sr.id, ($$anchor, sr) => {
						var option_9 = root_7();
						var text_11 = $.child(option_9, true);

						$.reset(option_9);

						var option_9_value = {};

						$.template_effect(() => {
							$.set_text(text_11, $.get(sr).name);

							if (option_9_value !== (option_9_value = $.get(sr).id)) {
								option_9.value = (option_9.__value = $.get(sr).id) ?? '';
							}
						});

						$.append($$anchor, option_9);
					});

					$.reset(select_3);
					$.reset(div_32);
					$.bind_select_value(select_3, () => $.get(createStaffRoleId), ($$value) => $.set(createStaffRoleId, $$value));
					$.append($$anchor, div_32);
				};

				$.if(node_11, ($$render) => {
					if ($.get(role) === 'user') $$render(consequent_8);
				});
			}

			var div_33 = $.sibling(node_11, 2);
			var button_8 = $.child(div_33);

			$.next(2);
			$.reset(div_33);
			$.reset(div_23);
			$.reset(form_1);
			$.event('submit', form_1, createUser);
			$.bind_value(input_5, () => $.get(email), ($$value) => $.set(email, $$value));
			$.bind_value(input_6, () => $.get(firstName), ($$value) => $.set(firstName, $$value));
			$.bind_value(input_7, () => $.get(lastName), ($$value) => $.set(lastName, $$value));
			$.bind_value(input_8, () => $.get(password), ($$value) => $.set(password, $$value));
			$.bind_select_value(select_2, () => $.get(role), ($$value) => $.set(role, $$value));

			$.delegated('click', button_8, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form_1);
		},
		$$slots: { default: true }
	});

	$.template_effect(() => {
		$.set_text(text, `Staff Accounts (${$.get(staffAccounts).length ?? ''})`);
		$.set_text(text_6, `User Accounts (${$.get(customerAccounts).length ?? ''})`);
	});

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.bind_value(input, () => $.get(staffSearch), ($$value) => $.set(staffSearch, $$value));
	$.bind_value(input_1, () => $.get(userSearch), ($$value) => $.set(userSearch, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<span class="badge badge-outline" style="font-size: 0.65rem">Built-in</span>`);
var root_1 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs)"> </div>`);
var root_2 = $.from_html(`<button class="button button-destructive button-sm" type="button">Delete</button>`);
var root_3 = $.from_html(`<tr><td><div style="font-weight: 500"> <!></div> <!></td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit</button> <!></div></td></tr>`);
var root_4 = $.from_html(`<tr><td colspan="3" class="as-muted">No staff roles defined.</td></tr>`);
var root_5 = $.from_html(`<input type="checkbox" class="checkbox"/>`);
var root_6 = $.from_html(`<span class="as-muted">—</span>`);
var root_7 = $.from_html(`<td style="text-align: center"><!></td>`);
var root_8 = $.from_html(`<tr><td style="font-weight: 500"> </td><!><td style="text-align: center"><input type="checkbox" class="checkbox"/></td></tr>`);
var root_9 = $.from_html(`<button class="button button-outline button-sm" type="button">Cancel</button>`);
var root_10 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Staff Roles</h1></div></header> <div class="stack" style="--stack-gap: 1.25rem"><div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Role</th><th>Permissions</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Select All</button> <button class="button button-ghost button-sm" type="button">Clear</button></div></div></div> <div class="card-content"><form><div class="field-group"><div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sr_nm">Role Name</label><input class="input" id="sr_nm" placeholder="NOC Engineer" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="sr_ds">Description</label><input class="input" id="sr_ds" placeholder="Optional summary"/></div></div></div> <div class="table-wrap"><table class="table"><thead><tr><th>Resource</th><th style="text-align: center; width: 6rem">Read</th><th style="text-align: center; width: 6rem">Write</th><th style="text-align: center; width: 6rem">Delete</th><th style="text-align: center; width: 6rem">All</th></tr></thead><tbody></tbody></table></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button button-sm" type="submit"> </button> <!></div></div></form></div></div></div>`, 1);

export default function RolesView($$anchor, $$props) {
	$.push($$props, true);

	const PERM_MATRIX = [
		{
			key: 'support',
			label: 'Support Tickets',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'customers',
			label: 'Customer Accounts & Orgs',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'servers',
			label: 'Cloud Servers',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'apps',
			label: 'Applications & Proxies',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'services',
			label: 'Managed Services',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'dns',
			label: 'Managed DNS & NSD Service',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'backups',
			label: 'Backup Service & Snapshots',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'nodes',
			label: 'Compute Nodes & Telemetry',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'ips',
			label: 'Public IP Pools',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'templates',
			label: 'OS & Custom Templates',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'plans',
			label: 'Plans & Pricing',
			actions: ['read', 'write', 'delete']
		},

		{
			key: 'roles',
			label: 'Staff Roles & Permissions',
			actions: ['read', 'write', 'delete']
		},
		{ key: 'audit', label: 'Audit Log', actions: ['read'] }
	];

	let staffRoles = $.derived(() => store.data.staffRoles || []);
	let editRoleId = $.state('');
	let roleName = $.state('');
	let roleDesc = $.state('');
	let rolePerms = $.state($.proxy([]));

	async function loadRoles() {
		await loadTab('roles', true);
	}

	function normalizePerms(csv) {
		const out = [];

		const add = (p) => {
			if (p && !out.includes(p)) out.push(p);
		};

		for (const raw of String(csv || '').split(',')) {
			const p = raw.trim();

			if (!p) continue;

			if (p === 'support.reply' || p === 'support.transfer' || p === 'support.close') {
				add('support.write');

				continue;
			}

			if (p === 'nodes.manage') {
				add('nodes.write');
				add('ips.write');

				continue;
			}

			if (p === 'dns.manage') {
				add('dns.write');

				continue;
			}

			if (p === 'billing.read') {
				add('plans.read');

				continue;
			}

			add(p);
		}

		return out;
	}

	function hasPerm(key, action) {
		return $.get(rolePerms).includes(`${key}.${action}`);
	}

	function togglePerm(key, action) {
		const p = `${key}.${action}`;

		if ($.get(rolePerms).includes(p)) {
			$.set(rolePerms, $.get(rolePerms).filter((x) => x !== p), true);
		} else {
			$.set(rolePerms, [...$.get(rolePerms), p], true);
		}
	}

	function rowAllChecked(row) {
		return row.actions.every((a) => $.get(rolePerms).includes(`${row.key}.${a}`));
	}

	function toggleRowAll(row) {
		const perms = row.actions.map((a) => `${row.key}.${a}`);

		if (rowAllChecked(row)) {
			$.set(rolePerms, $.get(rolePerms).filter((x) => !perms.includes(x)), true);
		} else {
			const next = [...$.get(rolePerms)];

			for (const p of perms) {
				if (!next.includes(p)) next.push(p);
			}

			$.set(rolePerms, next, true);
		}
	}

	function selectAllPerms() {
		const all = [];

		for (const row of PERM_MATRIX) {
			for (const a of row.actions) all.push(`${row.key}.${a}`);
		}

		$.set(rolePerms, all, true);
	}

	function clearAllPerms() {
		$.set(rolePerms, [], true);
	}

	function startEditRole(r) {
		$.set(editRoleId, r.id, true);
		$.set(roleName, r.name, true);
		$.set(roleDesc, r.description || '', true);
		$.set(rolePerms, normalizePerms(r.permissions), true);
	}

	function resetRoleForm() {
		$.set(editRoleId, '');
		$.set(roleName, '');
		$.set(roleDesc, '');
		$.set(rolePerms, [], true);
	}

	async function saveStaffRole(e) {
		e.preventDefault();

		try {
			const payload = {
				name: $.get(roleName).trim(),
				description: $.get(roleDesc).trim(),
				permissions: $.get(rolePerms).join(',')
			};

			if ($.get(editRoleId)) {
				await api('PUT', `/api/v1/admin/staff-roles/${encodeURIComponent($.get(editRoleId))}`, payload);
				notify('Staff role updated');
			} else {
				await api('POST', '/api/v1/admin/staff-roles', payload);
				notify('Staff role created');
			}

			resetRoleForm();
			await loadRoles();
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteStaffRole(r) {
		openConfirm(`Delete staff role "${r.name}"?`, 'Users currently assigned this role will lose its inherited permissions.', 'Delete Role', async () => {
			try {
				await api('DELETE', `/api/v1/admin/staff-roles/${encodeURIComponent(r.id)}`);
				notify('Staff role deleted');
				await loadRoles();
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_10();
	var div = $.sibling($.first_child(fragment), 2);
	var div_1 = $.child(div);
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
		() => $.get(staffRoles),
		(r) => r.id,
		($$anchor, r) => {
			var tr = root_3();
			var td = $.child(tr);
			var div_6 = $.child(td);
			var text_1 = $.child(div_6);
			var node = $.sibling(text_1);

			{
				var consequent = ($$anchor) => {
					var span = root();

					$.append($$anchor, span);
				};

				$.if(node, ($$render) => {
					if ($.get(r).is_builtin) $$render(consequent);
				});
			}

			$.reset(div_6);

			var node_1 = $.sibling(div_6, 2);

			{
				var consequent_1 = ($$anchor) => {
					var div_7 = root_1();
					var text_2 = $.child(div_7, true);

					$.reset(div_7);
					$.template_effect(() => $.set_text(text_2, $.get(r).description));
					$.append($$anchor, div_7);
				};

				$.if(node_1, ($$render) => {
					if ($.get(r).description) $$render(consequent_1);
				});
			}

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_3 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var div_8 = $.child(td_2);
			var button = $.child(div_8);
			var node_2 = $.sibling(button, 2);

			{
				var consequent_2 = ($$anchor) => {
					var button_1 = root_2();

					$.delegated('click', button_1, () => deleteStaffRole($.get(r)));
					$.append($$anchor, button_1);
				};

				$.if(node_2, ($$render) => {
					if (!$.get(r).is_builtin) $$render(consequent_2);
				});
			}

			$.reset(div_8);
			$.reset(td_2);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text_1, `${$.get(r).name ?? ''} `);
				$.set_text(text_3, $.get(r).permissions || '—');
			});

			$.delegated('click', button, () => startEditRole($.get(r)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_4();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div_1);

	var div_9 = $.sibling(div_1, 2);
	var div_10 = $.child(div_9);
	var div_11 = $.child(div_10);
	var text_4 = $.child(div_11, true);

	$.reset(div_11);

	var div_12 = $.sibling(div_11, 2);
	var div_13 = $.child(div_12);
	var button_2 = $.child(div_13);
	var button_3 = $.sibling(button_2, 2);

	$.reset(div_13);
	$.reset(div_12);
	$.reset(div_10);

	var div_14 = $.sibling(div_10, 2);
	var form = $.child(div_14);
	var div_15 = $.child(form);
	var div_16 = $.child(div_15);
	var div_17 = $.child(div_16);
	var div_18 = $.child(div_17);
	var input = $.sibling($.child(div_18));

	$.remove_input_defaults(input);
	$.reset(div_18);
	$.reset(div_17);

	var div_19 = $.sibling(div_17, 2);
	var div_20 = $.child(div_19);
	var input_1 = $.sibling($.child(div_20));

	$.remove_input_defaults(input_1);
	$.reset(div_20);
	$.reset(div_19);
	$.reset(div_16);

	var div_21 = $.sibling(div_16, 2);
	var table_1 = $.child(div_21);
	var tbody_1 = $.sibling($.child(table_1));

	$.each(tbody_1, 21, () => PERM_MATRIX, (row) => row.key, ($$anchor, row) => {
		var tr_2 = root_8();
		var td_3 = $.child(tr_2);
		var text_5 = $.child(td_3, true);

		$.reset(td_3);

		var node_3 = $.sibling(td_3);

		$.each(node_3, 16, () => ['read', 'write', 'delete'], $.index, ($$anchor, act) => {
			var td_4 = root_7();
			var node_4 = $.child(td_4);

			{
				var consequent_3 = ($$anchor) => {
					var input_2 = root_5();

					$.remove_input_defaults(input_2);

					$.template_effect(
						($0) => {
							$.set_attribute(input_2, 'aria-label', `${$.get(row).label} ${act}`);
							$.set_checked(input_2, $0);
						},
						[() => hasPerm($.get(row).key, act)]
					);

					$.delegated('change', input_2, () => togglePerm($.get(row).key, act));
					$.append($$anchor, input_2);
				};

				var d = $.derived(() => $.get(row).actions.includes(act));

				var alternate = ($$anchor) => {
					var span_1 = root_6();

					$.append($$anchor, span_1);
				};

				$.if(node_4, ($$render) => {
					if ($.get(d)) $$render(consequent_3); else $$render(alternate, -1);
				});
			}

			$.reset(td_4);
			$.append($$anchor, td_4);
		});

		var td_5 = $.sibling(node_3);
		var input_3 = $.child(td_5);

		$.remove_input_defaults(input_3);
		$.reset(td_5);
		$.reset(tr_2);

		$.template_effect(
			($0) => {
				$.set_text(text_5, $.get(row).label);
				$.set_attribute(input_3, 'aria-label', `All ${$.get(row).label} permissions`);
				$.set_checked(input_3, $0);
			},
			[() => rowAllChecked($.get(row))]
		);

		$.delegated('change', input_3, () => toggleRowAll($.get(row)));
		$.append($$anchor, tr_2);
	});

	$.reset(tbody_1);
	$.reset(table_1);
	$.reset(div_21);

	var div_22 = $.sibling(div_21, 2);
	var button_4 = $.child(div_22);
	var text_6 = $.child(button_4, true);

	$.reset(button_4);

	var node_5 = $.sibling(button_4, 2);

	{
		var consequent_4 = ($$anchor) => {
			var button_5 = root_9();

			$.delegated('click', button_5, resetRoleForm);
			$.append($$anchor, button_5);
		};

		$.if(node_5, ($$render) => {
			if ($.get(editRoleId)) $$render(consequent_4);
		});
	}

	$.reset(div_22);
	$.reset(div_15);
	$.reset(form);
	$.reset(div_14);
	$.reset(div_9);
	$.reset(div);

	$.template_effect(() => {
		$.set_text(text, `Roles (${$.get(staffRoles).length ?? ''})`);
		$.set_text(text_4, $.get(editRoleId) ? 'Edit Role' : 'Create Role');
		$.set_text(text_6, $.get(editRoleId) ? 'Update Role' : '+ Create Role');
	});

	$.delegated('click', button_2, selectAllPerms);
	$.delegated('click', button_3, clearAllPerms);
	$.event('submit', form, saveStaffRole);
	$.bind_value(input, () => $.get(roleName), ($$value) => $.set(roleName, $$value));
	$.bind_value(input_1, () => $.get(roleDesc), ($$value) => $.set(roleDesc, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'change']);
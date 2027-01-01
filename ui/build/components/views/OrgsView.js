import * as $ from 'svelte/internal/client';
import { goto } from "/_alumna/runtime.js";
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button class="card" type="button"><div class="cluster" style="justify-content: space-between"><strong> </strong> <span class="badge badge-outline"> </span></div></button>`);
var root_1 = $.from_html(`<p class="as-muted">No organizations yet.</p>`);
var root_2 = $.from_html(`<tr><td> </td><td><span class="badge badge-secondary"> </span></td><td><button class="button button-destructive button-sm" type="button">Remove</button></td></tr>`);
var root_3 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Rename</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></div></div> <div class="card-content"><form style="margin-bottom: 1rem"><div class="section" style="--gap: 0.5rem"><div class="col col-1-2"><input class="input" type="email" placeholder="user@example.com" required=""/></div> <div class="col col-1-4"><select class="select"><option>member</option><option>billing</option><option>admin</option><option>owner</option></select></div> <div class="col col-1-4"><button class="button button-sm" type="submit">Add</button></div></div></form> <div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Role</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_4 = $.from_html(`<div class="card"><div class="card-content as-muted">Select an organization to manage members.</div></div>`);
var root_5 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="og_rn">New Organization Name</label><input class="input" id="og_rn" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Name</button></div></div></form>`);
var root_6 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="og_n">Organization Name</label><input class="input" id="og_n" placeholder="Acme Cloud" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create</button></div></div></form>`);
var root_7 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Organizations</h1> <p class="as-page-desc">Share projects, servers, and DNS zones across team members with role-based access.</p></div> <div><button class="button button-sm" type="button">+ New Organization</button></div></header> <div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="stack" style="--stack-gap: 0.5rem"></div></div></div></div> <div class="col col-1-2"><!></div></div> <!> <!>`, 1);

export default function OrgsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let renameTarget = $.state(null);
	let renameVal = $.state('');
	let orgName = $.state('');
	let invEmail = $.state('');
	let invRole = $.state('member');

	function openRenameOrg(o) {
		$.set(renameTarget, o, true);
		$.set(renameVal, o.name, true);
	}

	async function submitRenameOrg(e) {
		e.preventDefault();

		if (!$.get(renameTarget)) return;

		try {
			await api('PATCH', `/api/v1/orgs/${encodeURIComponent($.get(renameTarget).id)}`, { name: $.get(renameVal).trim() });
			$.set(renameTarget, null);
			notify('Organization renamed');
			await loadTab('orgs', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteOrg(o) {
		openConfirm(`Delete organization '${o.name}'?`, 'Organizations owning active cloud servers cannot be deleted.', 'Delete Organization', async () => {
			try {
				await api('DELETE', `/api/v1/orgs/${encodeURIComponent(o.id)}`);

				if (store.data.activeOrgId === o.id) store.data.activeOrgId = '';

				notify(`Organization '${o.name}' deleted`);
				await loadTab('orgs', true);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	let activeOrg = $.derived(() => store.orgs.find((o) => o.id === store.data.activeOrgId) || null);

	function selectOrg(id) {
		store.data.activeOrgId = id;
		goto('/orgs/' + encodeURIComponent(id));
	}

	async function createOrg(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/orgs', { name: $.get(orgName).trim() });

			$.set(showCreate, false);
			$.set(orgName, '');
			store.data.activeOrgId = r.id;
			notify(`Organization '${r.name}' created`);
			await loadTab('orgs');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function inviteMember(e) {
		e.preventDefault();

		if (!$.get(activeOrg)) return;

		try {
			await api('POST', `/api/v1/orgs/${encodeURIComponent($.get(activeOrg).id)}/members`, { email: $.get(invEmail).trim(), role: $.get(invRole) });
			$.set(invEmail, '');
			notify('Organization member added');
			await loadTab('orgs', true, $.get(activeOrg).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function removeMember(m) {
		openConfirm(`Remove '${m.email}' from '${$.get(activeOrg)?.name}'?`, 'This user will lose access to this organization.', 'Remove Member', async () => {
			try {
				await api('DELETE', `/api/v1/orgs/${encodeURIComponent($.get(activeOrg).id)}/members/${encodeURIComponent(m.user_id)}`);
				notify('Member removed');
				await loadTab('orgs', true, $.get(activeOrg).id);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_7();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var div_4 = $.child(div_3);
	var div_5 = $.child(div_4);
	var text = $.child(div_5);

	$.reset(div_5);
	$.reset(div_4);

	var div_6 = $.sibling(div_4, 2);
	var div_7 = $.child(div_6);

	$.each(
		div_7,
		21,
		() => store.orgs,
		(o) => o.id,
		($$anchor, o) => {
			var button_1 = root();
			var div_8 = $.child(button_1);
			var strong = $.child(div_8);
			var text_1 = $.child(strong, true);

			$.reset(strong);

			var span = $.sibling(strong, 2);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(div_8);
			$.reset(button_1);

			$.template_effect(() => {
				$.set_style(button_1, `text-align: left; padding: 0.75rem; cursor: pointer; border-color: ${$.get(o).id === store.data.activeOrgId ? 'var(--primary)' : 'var(--border)'}`);
				$.set_text(text_1, $.get(o).name);
				$.set_text(text_2, $.get(o).role || 'member');
			});

			$.delegated('click', button_1, () => selectOrg($.get(o).id));
			$.append($$anchor, button_1);
		},
		($$anchor) => {
			var p = root_1();

			$.append($$anchor, p);
		}
	);

	$.reset(div_7);
	$.reset(div_6);
	$.reset(div_3);
	$.reset(div_2);

	var div_9 = $.sibling(div_2, 2);
	var node = $.child(div_9);

	{
		var consequent = ($$anchor) => {
			var div_10 = root_3();
			var div_11 = $.child(div_10);
			var div_12 = $.child(div_11);
			var text_3 = $.child(div_12);

			$.reset(div_12);

			var div_13 = $.sibling(div_12, 2);
			var div_14 = $.child(div_13);
			var button_2 = $.child(div_14);
			var button_3 = $.sibling(button_2, 2);

			$.reset(div_14);
			$.reset(div_13);
			$.reset(div_11);

			var div_15 = $.sibling(div_11, 2);
			var form = $.child(div_15);
			var div_16 = $.child(form);
			var div_17 = $.child(div_16);
			var input = $.child(div_17);

			$.remove_input_defaults(input);
			$.reset(div_17);

			var div_18 = $.sibling(div_17, 2);
			var select = $.child(div_18);
			var option = $.child(select);

			option.value = option.__value = 'member';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'billing';

			var option_2 = $.sibling(option_1);

			option_2.value = option_2.__value = 'admin';

			var option_3 = $.sibling(option_2);

			option_3.value = option_3.__value = 'owner';
			$.reset(select);
			$.reset(div_18);
			$.next(2);
			$.reset(div_16);
			$.reset(form);

			var div_19 = $.sibling(form, 2);
			var table = $.child(div_19);
			var tbody = $.sibling($.child(table));

			$.each(tbody, 21, () => store.data.orgMembers, (m) => m.user_id, ($$anchor, m) => {
				var tr = root_2();
				var td = $.child(tr);
				var text_4 = $.child(td, true);

				$.reset(td);

				var td_1 = $.sibling(td);
				var span_1 = $.child(td_1);
				var text_5 = $.child(span_1, true);

				$.reset(span_1);
				$.reset(td_1);

				var td_2 = $.sibling(td_1);
				var button_4 = $.child(td_2);

				$.reset(td_2);
				$.reset(tr);

				$.template_effect(() => {
					$.set_text(text_4, $.get(m).email);
					$.set_text(text_5, $.get(m).role);
				});

				$.delegated('click', button_4, () => removeMember($.get(m)));
				$.append($$anchor, tr);
			});

			$.reset(tbody);
			$.reset(table);
			$.reset(div_19);
			$.reset(div_15);
			$.reset(div_10);
			$.template_effect(() => $.set_text(text_3, `Members — ${$.get(activeOrg).name ?? ''}`));
			$.delegated('click', button_2, () => openRenameOrg($.get(activeOrg)));
			$.delegated('click', button_3, () => deleteOrg($.get(activeOrg)));
			$.event('submit', form, inviteMember);
			$.bind_value(input, () => $.get(invEmail), ($$value) => $.set(invEmail, $$value));
			$.bind_select_value(select, () => $.get(invRole), ($$value) => $.set(invRole, $$value));
			$.append($$anchor, div_10);
		};

		var alternate = ($$anchor) => {
			var div_20 = root_4();

			$.append($$anchor, div_20);
		};

		$.if(node, ($$render) => {
			if ($.get(activeOrg)) $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.reset(div_9);
	$.reset(div_1);

	var node_1 = $.sibling(div_1, 2);

	{
		let $0 = $.derived(() => Boolean($.get(renameTarget)));

		Dialog(node_1, {
			get open() {
				return $.get($0);
			},
			title: 'Rename Organization',
			maxWidth: '28rem',
			onclose: () => {
				$.set(renameTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form_1 = root_5();
				var div_21 = $.child(form_1);
				var div_22 = $.child(div_21);
				var input_1 = $.sibling($.child(div_22));

				$.remove_input_defaults(input_1);
				$.reset(div_22);

				var div_23 = $.sibling(div_22, 2);
				var button_5 = $.child(div_23);

				$.next(2);
				$.reset(div_23);
				$.reset(div_21);
				$.reset(form_1);
				$.event('submit', form_1, submitRenameOrg);
				$.bind_value(input_1, () => $.get(renameVal), ($$value) => $.set(renameVal, $$value));

				$.delegated('click', button_5, () => {
					$.set(renameTarget, null);
				});

				$.append($$anchor, form_1);
			},
			$$slots: { default: true }
		});
	}

	var node_2 = $.sibling(node_1, 2);

	Dialog(node_2, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Create Organization',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_2 = root_6();
			var div_24 = $.child(form_2);
			var div_25 = $.child(div_24);
			var input_2 = $.sibling($.child(div_25));

			$.remove_input_defaults(input_2);
			$.reset(div_25);

			var div_26 = $.sibling(div_25, 2);
			var button_6 = $.child(div_26);

			$.next(2);
			$.reset(div_26);
			$.reset(div_24);
			$.reset(form_2);
			$.event('submit', form_2, createOrg);
			$.bind_value(input_2, () => $.get(orgName), ($$value) => $.set(orgName, $$value));

			$.delegated('click', button_6, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form_2);
		},
		$$slots: { default: true }
	});

	$.template_effect(() => $.set_text(text, `Your Organizations (${store.orgs.length ?? ''})`));

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
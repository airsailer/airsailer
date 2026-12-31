import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<button class="card" type="button"><div class="cluster" style="justify-content: space-between"><strong> </strong> <span class="badge badge-outline"> </span></div></button>`);
var root_1 = $.from_html(`<p class="as-muted">No organizations yet.</p>`);
var root_2 = $.from_html(`<tr><td> </td><td><span class="badge badge-secondary"> </span></td><td><button class="button button-destructive button-sm" type="button">Remove</button></td></tr>`);
var root_3 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><form style="margin-bottom: 1rem"><div class="section" style="--gap: 0.5rem"><div class="col col-1-2"><input class="input" type="email" placeholder="user@example.com" required=""/></div> <div class="col col-1-4"><select class="select"><option>member</option><option>billing</option><option>admin</option><option>owner</option></select></div> <div class="col col-1-4"><button class="button button-sm" type="submit">Add</button></div></div></form> <div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Role</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_4 = $.from_html(`<div class="card"><div class="card-content as-muted">Select an organization to manage members.</div></div>`);
var root_5 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Organization"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Create Organization</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="og_n">Organization Name</label><input class="input" id="og_n" placeholder="Acme Cloud" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create</button></div></div></form></div></div></div>`);
var root_6 = $.from_html(`<div class="section" style="--gap: 1rem"><div class="col col-1-2"><div class="card"><div class="card-header"><div class="card-title">Organizations</div> <div class="card-action"><button class="button button-sm" type="button">+ New Org</button></div></div> <div class="card-content"><div class="stack" style="--stack-gap: 0.5rem"></div></div></div></div> <div class="col col-1-2"><!></div></div> <!>`, 1);

export default function OrgsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let orgName = $.state('');
	let invEmail = $.state('');
	let invRole = $.state('member');
	let activeOrg = $.derived(() => store.orgs.find((o) => o.id === store.data.activeOrgId) || null);

	async function selectOrg(id) {
		store.data.activeOrgId = id;

		try {
			store.data.orgMembers = await api('GET', `/api/v1/orgs/${encodeURIComponent(id)}/members`);
		} catch(err) {
			notify(err.message, true);
		}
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
			await selectOrg($.get(activeOrg).id);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function removeMember(m) {
		openConfirm(`Remove '${m.email}' from '${$.get(activeOrg)?.name}'?`, 'This user will lose access to this organization.', 'Remove Member', async () => {
			try {
				await api('DELETE', `/api/v1/orgs/${encodeURIComponent($.get(activeOrg).id)}/members/${encodeURIComponent(m.user_id)}`);
				notify('Member removed');
				await selectOrg($.get(activeOrg).id);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_6();
	var div = $.first_child(fragment);
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var div_4 = $.sibling($.child(div_3), 2);
	var button = $.child(div_4);

	$.reset(div_4);
	$.reset(div_3);

	var div_5 = $.sibling(div_3, 2);
	var div_6 = $.child(div_5);

	$.each(
		div_6,
		21,
		() => store.orgs,
		(o) => o.id,
		($$anchor, o) => {
			var button_1 = root();
			var div_7 = $.child(button_1);
			var strong = $.child(div_7);
			var text = $.child(strong, true);

			$.reset(strong);

			var span = $.sibling(strong, 2);
			var text_1 = $.child(span, true);

			$.reset(span);
			$.reset(div_7);
			$.reset(button_1);

			$.template_effect(() => {
				$.set_style(button_1, `text-align: left; padding: 0.75rem; cursor: pointer; border-color: ${$.get(o).id === store.data.activeOrgId ? 'var(--primary)' : 'var(--border)'}`);
				$.set_text(text, $.get(o).name);
				$.set_text(text_1, $.get(o).role || 'member');
			});

			$.delegated('click', button_1, () => selectOrg($.get(o).id));
			$.append($$anchor, button_1);
		},
		($$anchor) => {
			var p = root_1();

			$.append($$anchor, p);
		}
	);

	$.reset(div_6);
	$.reset(div_5);
	$.reset(div_2);
	$.reset(div_1);

	var div_8 = $.sibling(div_1, 2);
	var node = $.child(div_8);

	{
		var consequent = ($$anchor) => {
			var div_9 = root_3();
			var div_10 = $.child(div_9);
			var div_11 = $.child(div_10);
			var text_2 = $.child(div_11);

			$.reset(div_11);
			$.reset(div_10);

			var div_12 = $.sibling(div_10, 2);
			var form = $.child(div_12);
			var div_13 = $.child(form);
			var div_14 = $.child(div_13);
			var input = $.child(div_14);

			$.remove_input_defaults(input);
			$.reset(div_14);

			var div_15 = $.sibling(div_14, 2);
			var select = $.child(div_15);
			var option = $.child(select);

			option.value = option.__value = 'member';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'billing';

			var option_2 = $.sibling(option_1);

			option_2.value = option_2.__value = 'admin';

			var option_3 = $.sibling(option_2);

			option_3.value = option_3.__value = 'owner';
			$.reset(select);
			$.reset(div_15);
			$.next(2);
			$.reset(div_13);
			$.reset(form);

			var div_16 = $.sibling(form, 2);
			var table = $.child(div_16);
			var tbody = $.sibling($.child(table));

			$.each(tbody, 21, () => store.data.orgMembers, (m) => m.user_id, ($$anchor, m) => {
				var tr = root_2();
				var td = $.child(tr);
				var text_3 = $.child(td, true);

				$.reset(td);

				var td_1 = $.sibling(td);
				var span_1 = $.child(td_1);
				var text_4 = $.child(span_1, true);

				$.reset(span_1);
				$.reset(td_1);

				var td_2 = $.sibling(td_1);
				var button_2 = $.child(td_2);

				$.reset(td_2);
				$.reset(tr);

				$.template_effect(() => {
					$.set_text(text_3, $.get(m).email);
					$.set_text(text_4, $.get(m).role);
				});

				$.delegated('click', button_2, () => removeMember($.get(m)));
				$.append($$anchor, tr);
			});

			$.reset(tbody);
			$.reset(table);
			$.reset(div_16);
			$.reset(div_12);
			$.reset(div_9);
			$.template_effect(() => $.set_text(text_2, `Members — ${$.get(activeOrg).name ?? ''}`));
			$.event('submit', form, inviteMember);
			$.bind_value(input, () => $.get(invEmail), ($$value) => $.set(invEmail, $$value));
			$.bind_select_value(select, () => $.get(invRole), ($$value) => $.set(invRole, $$value));
			$.append($$anchor, div_9);
		};

		var alternate = ($$anchor) => {
			var div_17 = root_4();

			$.append($$anchor, div_17);
		};

		$.if(node, ($$render) => {
			if ($.get(activeOrg)) $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.reset(div_8);
	$.reset(div);

	var node_1 = $.sibling(div, 2);

	{
		var consequent_1 = ($$anchor) => {
			var div_18 = root_5();
			var div_19 = $.child(div_18);
			var div_20 = $.sibling($.child(div_19), 2);
			var form_1 = $.child(div_20);
			var div_21 = $.child(form_1);
			var div_22 = $.child(div_21);
			var input_1 = $.sibling($.child(div_22));

			$.remove_input_defaults(input_1);
			$.reset(div_22);

			var div_23 = $.sibling(div_22, 2);
			var button_3 = $.child(div_23);

			$.next(2);
			$.reset(div_23);
			$.reset(div_21);
			$.reset(form_1);
			$.reset(div_20);
			$.reset(div_19);
			$.reset(div_18);
			$.event('submit', form_1, createOrg);
			$.bind_value(input_1, () => $.get(orgName), ($$value) => $.set(orgName, $$value));

			$.delegated('click', button_3, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_18);
		};

		$.if(node_1, ($$render) => {
			if ($.get(showCreate)) $$render(consequent_1);
		});
	}

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
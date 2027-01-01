import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td class="as-mono"> </td><td> </td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit Prefix</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="5" class="as-muted">No templates configured.</td></tr>`);
var root_2 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="tpl_d">Distribution</label><input class="input" id="tpl_d" placeholder="debian" required=""/></div> <div class="field"><label class="label" for="tpl_r">Release</label><input class="input" id="tpl_r" placeholder="trixie" required=""/></div> <div class="field"><label class="label" for="tpl_v">Optional Version Prefix</label><input class="input" id="tpl_v" placeholder="13"/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Add Template</button></div></div></form>`);
var root_3 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="tpl_ep">Version Prefix</label><input class="input" id="tpl_ep" placeholder="13"/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Prefix</button></div></div></form>`);
var root_4 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">OS Templates Catalog</div> <div class="card-description">Manage distributions, releases, and optional display version prefixes (e.g. "13 - trixie").</div> <div class="card-action"><button class="button button-sm" type="button">+ Add Template</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Distribution</th><th>Release</th><th>Version Prefix</th><th>Display Label</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!>`, 1);

export default function TemplatesView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let editTarget = $.state(null);
	let editPrefixVal = $.state('');
	let distro = $.state('debian');
	let rel = $.state('');
	let verPrefix = $.state('');

	async function addTemplate(e) {
		e.preventDefault();

		try {
			await api('POST', '/api/v1/templates', {
				distro: $.get(distro).trim(),
				release: $.get(rel).trim(),
				version_prefix: $.get(verPrefix).trim()
			});

			$.set(showCreate, false);
			$.set(rel, '');
			$.set(verPrefix, '');
			notify('OS template added');
			await loadTab('templates');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function updatePrefix(t) {
		$.set(editTarget, t, true);
		$.set(editPrefixVal, t.version_prefix || '', true);
	}

	async function submitPrefix(e) {
		e.preventDefault();

		if (!$.get(editTarget)) return;

		try {
			await api('PATCH', `/api/v1/templates/${encodeURIComponent($.get(editTarget).id)}`, { version_prefix: $.get(editPrefixVal).trim() });
			$.set(editTarget, null);
			notify('Template updated');
			await loadTab('templates', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteTemplate(t) {
		openConfirm(`Delete template '${t.distro}/${t.release}'?`, 'Tenants will no longer be able to select this OS release for new servers.', 'Delete Template', async () => {
			try {
				await api('DELETE', `/api/v1/templates/${encodeURIComponent(t.id)}`);
				notify('Template deleted');
				await loadTab('templates');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_4();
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
		() => store.data.templates,
		(t) => t.id,
		($$anchor, t) => {
			var tr = root();
			var td = $.child(tr);
			var text = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_1 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_2 = $.child(td_2, true);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_3 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var div_5 = $.child(td_4);
			var button_1 = $.child(div_5);
			var button_2 = $.sibling(button_1, 2);

			$.reset(div_5);
			$.reset(td_4);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text, $.get(t).distro);
				$.set_text(text_1, $.get(t).release);
				$.set_text(text_2, $.get(t).version_prefix || '—');

				$.set_text(text_3, $.get(t).version_prefix
					? `${$.get(t).version_prefix} - ${$.get(t).release}`
					: $.get(t).release);
			});

			$.delegated('click', button_1, () => updatePrefix($.get(t)));
			$.delegated('click', button_2, () => deleteTemplate($.get(t)));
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

	Dialog(node, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Add OS Template',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_2();
			var div_6 = $.child(form);
			var div_7 = $.child(div_6);
			var input = $.sibling($.child(div_7));

			$.remove_input_defaults(input);
			$.reset(div_7);

			var div_8 = $.sibling(div_7, 2);
			var input_1 = $.sibling($.child(div_8));

			$.remove_input_defaults(input_1);
			$.reset(div_8);

			var div_9 = $.sibling(div_8, 2);
			var input_2 = $.sibling($.child(div_9));

			$.remove_input_defaults(input_2);
			$.reset(div_9);

			var div_10 = $.sibling(div_9, 2);
			var button_3 = $.child(div_10);

			$.next(2);
			$.reset(div_10);
			$.reset(div_6);
			$.reset(form);
			$.event('submit', form, addTemplate);
			$.bind_value(input, () => $.get(distro), ($$value) => $.set(distro, $$value));
			$.bind_value(input_1, () => $.get(rel), ($$value) => $.set(rel, $$value));
			$.bind_value(input_2, () => $.get(verPrefix), ($$value) => $.set(verPrefix, $$value));

			$.delegated('click', button_3, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	var node_1 = $.sibling(node, 2);

	{
		let $0 = $.derived(() => Boolean($.get(editTarget)));

		let $1 = $.derived(() => $.get(editTarget)
			? `Edit Version Prefix — ${$.get(editTarget).distro}/${$.get(editTarget).release}`
			: 'Edit Version Prefix');

		Dialog(node_1, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},
			description: 'Leave blank to display only the release name.',
			maxWidth: '28rem',
			onclose: () => {
				$.set(editTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form_1 = root_3();
				var div_11 = $.child(form_1);
				var div_12 = $.child(div_11);
				var input_3 = $.sibling($.child(div_12));

				$.remove_input_defaults(input_3);
				$.reset(div_12);

				var div_13 = $.sibling(div_12, 2);
				var button_4 = $.child(div_13);

				$.next(2);
				$.reset(div_13);
				$.reset(div_11);
				$.reset(form_1);
				$.event('submit', form_1, submitPrefix);
				$.bind_value(input_3, () => $.get(editPrefixVal), ($$value) => $.set(editPrefixVal, $$value));

				$.delegated('click', button_4, () => {
					$.set(editTarget, null);
				});

				$.append($$anchor, form_1);
			},
			$$slots: { default: true }
		});
	}

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
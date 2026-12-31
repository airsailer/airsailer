import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td class="as-mono"> </td><td> </td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit Prefix</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="5" class="as-muted">No templates configured.</td></tr>`);
var root_2 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Add OS Template"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Add OS Template</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="tpl_d">Distribution</label><input class="input" id="tpl_d" placeholder="debian" required=""/></div> <div class="field"><label class="label" for="tpl_r">Release</label><input class="input" id="tpl_r" placeholder="trixie" required=""/></div> <div class="field"><label class="label" for="tpl_v">Optional Version Prefix</label><input class="input" id="tpl_v" placeholder="13"/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Add Template</button></div></div></form></div></div></div>`);
var root_3 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">OS Templates Catalog</div> <div class="card-description">Manage distributions, releases, and optional display version prefixes (e.g. "13 - trixie").</div> <div class="card-action"><button class="button button-sm" type="button">+ Add Template</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Distribution</th><th>Release</th><th>Version Prefix</th><th>Display Label</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function TemplatesView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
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

	async function updatePrefix(t) {
		const next = window.prompt(`Version prefix for ${t.distro}/${t.release} (blank for none):`, t.version_prefix || '');

		if (next === null) return;

		try {
			await api('PATCH', `/api/v1/templates/${encodeURIComponent(t.id)}`, { version_prefix: next.trim() });
			notify('Template updated');
			await loadTab('templates');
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

	{
		var consequent = ($$anchor) => {
			var div_6 = root_2();
			var div_7 = $.child(div_6);
			var div_8 = $.sibling($.child(div_7), 2);
			var form = $.child(div_8);
			var div_9 = $.child(form);
			var div_10 = $.child(div_9);
			var input = $.sibling($.child(div_10));

			$.remove_input_defaults(input);
			$.reset(div_10);

			var div_11 = $.sibling(div_10, 2);
			var input_1 = $.sibling($.child(div_11));

			$.remove_input_defaults(input_1);
			$.reset(div_11);

			var div_12 = $.sibling(div_11, 2);
			var input_2 = $.sibling($.child(div_12));

			$.remove_input_defaults(input_2);
			$.reset(div_12);

			var div_13 = $.sibling(div_12, 2);
			var button_3 = $.child(div_13);

			$.next(2);
			$.reset(div_13);
			$.reset(div_9);
			$.reset(form);
			$.reset(div_8);
			$.reset(div_7);
			$.reset(div_6);
			$.event('submit', form, addTemplate);
			$.bind_value(input, () => $.get(distro), ($$value) => $.set(distro, $$value));
			$.bind_value(input_1, () => $.get(rel), ($$value) => $.set(rel, $$value));
			$.bind_value(input_2, () => $.get(verPrefix), ($$value) => $.set(verPrefix, $$value));

			$.delegated('click', button_3, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_6);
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
import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<option> </option>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td><span class="badge badge-outline as-mono"> </span></td><td> </td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button type="button"> </button> <button class="button button-outline button-sm" type="button">Prefix</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="6" class="as-muted">No matching templates. Click "Sync Compatible Catalog" to import all images for your cluster architecture.</td></tr>`);
var root_3 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="tpl_d">Distribution</label><input class="input" id="tpl_d" placeholder="debian" required=""/></div> <div class="field"><label class="label" for="tpl_r">Release</label><input class="input" id="tpl_r" placeholder="trixie" required=""/></div> <div class="field"><label class="label" for="tpl_v">Optional Version Prefix</label><input class="input" id="tpl_v" placeholder="13"/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Add Template</button></div></div></form>`);
var root_4 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="tpl_ep">Version Prefix</label><input class="input" id="tpl_ep" placeholder="13"/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Prefix</button></div></div></form>`);
var root_5 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">OS Templates</h1> <p class="as-page-desc">Sync architecture-compatible images from images.linuxcontainers.org and enable only the releases you want tenants to deploy.</p></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button button-outline button-sm" type="button"> </button> <button class="button button-sm" type="button">+ Add Template</button></div></header> <div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-action"><div class="cluster" style="--cluster-gap: 0.5rem; align-items: center"><input class="input" type="search" style="width: 13rem" placeholder="Search distro or release…"/> <select class="select" style="width: auto" aria-label="Filter distribution"><option>All Distros</option><!></select> <select class="select" style="width: auto" aria-label="Filter status"><option>All</option><option>Enabled</option><option>Disabled</option></select></div></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Distribution</th><th>Release</th><th>Arch</th><th>Display Label</th><th>Status</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!>`, 1);

export default function TemplatesView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let editTarget = $.state(null);
	let editPrefixVal = $.state('');
	let distro = $.state('debian');
	let rel = $.state('');
	let verPrefix = $.state('');
	let syncing = $.state(false);
	let search = $.state('');
	let distroFilter = $.state('all');
	let statusFilter = $.state('all');
	let distros = $.derived(() => [...new Set(store.data.templates.map((t) => t.distro))].sort());

	let filteredTemplates = $.derived(() => store.data.templates.filter((t) => {
		if ($.get(distroFilter) !== 'all' && t.distro !== $.get(distroFilter)) return false;
		if ($.get(statusFilter) === 'enabled' && !t.enabled) return false;
		if ($.get(statusFilter) === 'disabled' && t.enabled) return false;

		const q = $.get(search).trim().toLowerCase();

		if (q && !`${t.distro} ${t.release} ${t.version_prefix || ''} ${t.arch || ''}`.toLowerCase().includes(q)) return false;

		return true;
	}));

	let enabledCount = $.derived(() => store.data.templates.filter((t) => t.enabled).length);

	async function syncCatalog() {
		$.set(syncing, true);

		try {
			const r = await api('POST', '/api/v1/templates/sync', {});

			notify(`Synced LXC catalog for ${r.arches}: ${r.added} new compatible template(s) added`);
			await loadTab('templates', true);
		} catch(err) {
			notify(err.message, true);
		} finally {
			$.set(syncing, false);
		}
	}

	async function toggleEnabled(t) {
		try {
			await api('PATCH', `/api/v1/templates/${encodeURIComponent(t.id)}`, { version_prefix: t.version_prefix || '', enabled: !t.enabled });
			notify(`${t.distro}/${t.release} ${!t.enabled ? 'enabled' : 'disabled'}`);
			await loadTab('templates', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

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
			await loadTab('templates', true);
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
			await api('PATCH', `/api/v1/templates/${encodeURIComponent($.get(editTarget).id)}`, {
				version_prefix: $.get(editPrefixVal).trim(),
				enabled: Boolean($.get(editTarget).enabled)
			});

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
				await loadTab('templates', true);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_5();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);
	var text = $.child(button, true);

	$.reset(button);

	var button_1 = $.sibling(button, 2);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var div_2 = $.child(div_1);
	var div_3 = $.child(div_2);
	var text_1 = $.child(div_3);

	$.reset(div_3);

	var div_4 = $.sibling(div_3, 2);
	var div_5 = $.child(div_4);
	var input = $.child(div_5);

	$.remove_input_defaults(input);

	var select = $.sibling(input, 2);
	var option = $.child(select);

	option.value = option.__value = 'all';

	var node = $.sibling(option);

	$.each(node, 17, () => $.get(distros), $.index, ($$anchor, d) => {
		var option_1 = root();
		var text_2 = $.child(option_1, true);

		$.reset(option_1);

		var option_1_value = {};

		$.template_effect(() => {
			$.set_text(text_2, $.get(d));

			if (option_1_value !== (option_1_value = $.get(d))) {
				option_1.value = (option_1.__value = $.get(d)) ?? '';
			}
		});

		$.append($$anchor, option_1);
	});

	$.reset(select);

	var select_1 = $.sibling(select, 2);
	var option_2 = $.child(select_1);

	option_2.value = option_2.__value = 'all';

	var option_3 = $.sibling(option_2);

	option_3.value = option_3.__value = 'enabled';

	var option_4 = $.sibling(option_3);

	option_4.value = option_4.__value = 'disabled';
	$.reset(select_1);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div_2);

	var div_6 = $.sibling(div_2, 2);
	var div_7 = $.child(div_6);
	var table = $.child(div_7);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(filteredTemplates),
		(t) => t.id,
		($$anchor, t) => {
			var tr = root_1();
			var td = $.child(tr);
			var text_3 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_4 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span = $.child(td_2);
			var text_5 = $.child(span, true);

			$.reset(span);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_6 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var span_1 = $.child(td_4);
			var text_7 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var div_8 = $.child(td_5);
			var button_2 = $.child(div_8);
			var text_8 = $.child(button_2, true);

			$.reset(button_2);

			var button_3 = $.sibling(button_2, 2);
			var button_4 = $.sibling(button_3, 2);

			$.reset(div_8);
			$.reset(td_5);
			$.reset(tr);

			$.template_effect(() => {
				$.set_style(tr, `opacity: ${$.get(t).enabled ? 1 : 0.65}`);
				$.set_text(text_3, $.get(t).distro);
				$.set_text(text_4, $.get(t).release);
				$.set_text(text_5, $.get(t).arch || 'amd64');

				$.set_text(text_6, $.get(t).version_prefix
					? `${$.get(t).version_prefix} - ${$.get(t).release}`
					: $.get(t).release);

				$.set_class(span_1, 1, `badge ${$.get(t).enabled ? 'badge-secondary' : 'badge-outline'}`);
				$.set_text(text_7, $.get(t).enabled ? 'Enabled' : 'Disabled');
				$.set_class(button_2, 1, `button ${$.get(t).enabled ? 'button-outline' : ''} button-sm`);
				$.set_text(text_8, $.get(t).enabled ? 'Disable' : 'Enable');
			});

			$.delegated('click', button_2, () => toggleEnabled($.get(t)));
			$.delegated('click', button_3, () => updatePrefix($.get(t)));
			$.delegated('click', button_4, () => deleteTemplate($.get(t)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_7);
	$.reset(div_6);
	$.reset(div_1);

	var node_1 = $.sibling(div_1, 2);

	Dialog(node_1, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Add OS Template',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_3();
			var div_9 = $.child(form);
			var div_10 = $.child(div_9);
			var input_1 = $.sibling($.child(div_10));

			$.remove_input_defaults(input_1);
			$.reset(div_10);

			var div_11 = $.sibling(div_10, 2);
			var input_2 = $.sibling($.child(div_11));

			$.remove_input_defaults(input_2);
			$.reset(div_11);

			var div_12 = $.sibling(div_11, 2);
			var input_3 = $.sibling($.child(div_12));

			$.remove_input_defaults(input_3);
			$.reset(div_12);

			var div_13 = $.sibling(div_12, 2);
			var button_5 = $.child(div_13);

			$.next(2);
			$.reset(div_13);
			$.reset(div_9);
			$.reset(form);
			$.event('submit', form, addTemplate);
			$.bind_value(input_1, () => $.get(distro), ($$value) => $.set(distro, $$value));
			$.bind_value(input_2, () => $.get(rel), ($$value) => $.set(rel, $$value));
			$.bind_value(input_3, () => $.get(verPrefix), ($$value) => $.set(verPrefix, $$value));

			$.delegated('click', button_5, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	var node_2 = $.sibling(node_1, 2);

	{
		let $0 = $.derived(() => Boolean($.get(editTarget)));

		let $1 = $.derived(() => $.get(editTarget)
			? `Edit Version Prefix — ${$.get(editTarget).distro}/${$.get(editTarget).release}`
			: 'Edit Version Prefix');

		Dialog(node_2, {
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
				var form_1 = root_4();
				var div_14 = $.child(form_1);
				var div_15 = $.child(div_14);
				var input_4 = $.sibling($.child(div_15));

				$.remove_input_defaults(input_4);
				$.reset(div_15);

				var div_16 = $.sibling(div_15, 2);
				var button_6 = $.child(div_16);

				$.next(2);
				$.reset(div_16);
				$.reset(div_14);
				$.reset(form_1);
				$.event('submit', form_1, submitPrefix);
				$.bind_value(input_4, () => $.get(editPrefixVal), ($$value) => $.set(editPrefixVal, $$value));

				$.delegated('click', button_6, () => {
					$.set(editTarget, null);
				});

				$.append($$anchor, form_1);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => {
		button.disabled = $.get(syncing);
		$.set_text(text, $.get(syncing) ? 'Syncing…' : 'Sync Compatible Catalog');
		$.set_text(text_1, `Template Catalog (${$.get(enabledCount) ?? ''} enabled / ${store.data.templates.length ?? ''} total)`);
	});

	$.delegated('click', button, syncCatalog);

	$.delegated('click', button_1, () => {
		$.set(showCreate, true);
	});

	$.bind_value(input, () => $.get(search), ($$value) => $.set(search, $$value));
	$.bind_select_value(select, () => $.get(distroFilter), ($$value) => $.set(distroFilter, $$value));
	$.bind_select_value(select_1, () => $.get(statusFilter), ($$value) => $.set(statusFilter, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td><span class="badge badge-secondary"> </span></td><td><button class="button button-destructive button-sm" type="button">Delete</button></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="5" class="as-muted"> </td></tr>`);
var root_2 = $.from_html(`<option> </option>`);
var root_3 = $.from_html(`<option>Cluster (HA)</option>`);
var root_4 = $.from_html(`<div class="col col-1-2"><div class="field"><label class="label" for="sv_c">Cluster Nodes</label> <select class="select" id="sv_c"></select></div></div>`);
var root_5 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="sv_n">Service Name</label><input class="input" id="sv_n" placeholder="main-db" required=""/></div> <div class="field"><label class="label" for="sv_r">Recipe</label> <select class="select" id="sv_r"></select></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sv_t">Topology</label> <select class="select" id="sv_t"><option>Single Node</option><!></select></div></div> <!></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Deploy Service</button></div></div></form></div></div></div>`);
var root_6 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Declarative single-node and clustered managed services compiled from curated recipes.</div> <div class="card-action"><button class="button button-sm" type="button">+ Deploy Service</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Recipe</th><th>Topology</th><th>Status</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function ServicesView($$anchor, $$props) {
	$.push($$props, true);

	let kind = $.prop($$props, 'kind', 3, 'databases');
	let showCreate = $.state(false);
	let sName = $.state('');
	let sRecipe = $.state('');
	let sTopo = $.state('single');
	let sNodes = $.state(3);

	let category = $.derived(() => kind() === 'databases'
		? 'database'
		: kind() === 'cache' ? 'cache_events' : 'object_storage');

	let title = $.derived(() => kind() === 'databases'
		? 'Managed Databases'
		: kind() === 'cache' ? 'Cache & Events' : 'Object Storage');

	let matchingRecipes = $.derived(() => (store.data.recipes || []).filter((r) => r.category === $.get(category)));
	let selectedRecipe = $.derived(() => $.get(matchingRecipes).find((r) => r.id === $.get(sRecipe)) || $.get(matchingRecipes)[0] || null);
	let services = $.derived(() => store.data[kind()] || []);

	let nodeCountOptions = $.derived(() => () => {
		const id = $.get(selectedRecipe)?.id || '';

		if (id === 'mongodb' || id === 'nats' || id === 'garage') return [3, 5];
		if (id === 'postgresql') return [2, 3];
		if (id === 'valkey' || id === 'garnet') return [6, 9];

		return [3];
	});

	function openCreate() {
		$.set(sName, '');
		$.set(sRecipe, $.get(matchingRecipes)[0]?.id || '', true);
		$.set(sTopo, 'single');
		$.set(sNodes, $.get(nodeCountOptions)()[0] || 3, true);
		$.set(showCreate, true);
	}

	$.user_effect(() => {
		const opts = $.get(nodeCountOptions)();

		if (!opts.includes(Number($.get(sNodes)))) $.set(sNodes, opts[0] || 3, true);
	});

	async function createService(e) {
		e.preventDefault();

		const payload = {
			project_id: store.activeProject,
			name: $.get(sName).trim(),
			recipe: $.get(selectedRecipe)?.id || $.get(sRecipe),
			topology: $.get(sTopo)
		};

		if ($.get(sTopo) === 'cluster') payload.cluster_nodes = Number($.get(sNodes));

		try {
			await api('POST', '/api/v1/services', payload);
			$.set(showCreate, false);
			notify(`Managed service '${payload.name}' provisioned`);
			await loadTab(kind());
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteService(s) {
		openConfirm(`Delete service '${s.name}'?`, 'This tears down the managed service definition and its auto-managed records.', 'Delete Service', async () => {
			try {
				await api('DELETE', `/api/v1/services/${encodeURIComponent(s.id)}`);
				notify(`Service '${s.name}' deleted`);
				await loadTab(kind());
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_6();
	var div = $.first_child(fragment);
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var text = $.child(div_2, true);

	$.reset(div_2);

	var div_3 = $.sibling(div_2, 4);
	var button = $.child(div_3);

	$.reset(div_3);
	$.reset(div_1);

	var div_4 = $.sibling(div_1, 2);
	var div_5 = $.child(div_4);
	var table = $.child(div_5);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(services),
		(s) => s.id,
		($$anchor, s) => {
			var tr = root();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_2 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span = $.child(td_2);
			var text_3 = $.child(span, true);

			$.reset(span);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var span_1 = $.child(td_3);
			var text_4 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var button_1 = $.child(td_4);

			$.reset(td_4);
			$.reset(tr);

			$.template_effect(() => {
				$.set_text(text_1, $.get(s).name);
				$.set_text(text_2, $.get(s).recipe);
				$.set_text(text_3, $.get(s).topology);
				$.set_text(text_4, $.get(s).status);
			});

			$.delegated('click', button_1, () => deleteService($.get(s)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_1();
			var td_5 = $.child(tr_1);
			var text_5 = $.child(td_5);

			$.reset(td_5);
			$.reset(tr_1);
			$.template_effect(($0) => $.set_text(text_5, `No ${$0 ?? ''} deployed in this project yet.`), [() => $.get(title).toLowerCase()]);
			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div);

	var node = $.sibling(div, 2);

	{
		var consequent_2 = ($$anchor) => {
			var div_6 = root_5();
			var div_7 = $.child(div_6);
			var div_8 = $.child(div_7);
			var div_9 = $.child(div_8);
			var text_6 = $.child(div_9);

			$.reset(div_9);
			$.reset(div_8);

			var div_10 = $.sibling(div_8, 2);
			var form = $.child(div_10);
			var div_11 = $.child(form);
			var div_12 = $.child(div_11);
			var input = $.sibling($.child(div_12));

			$.remove_input_defaults(input);
			$.reset(div_12);

			var div_13 = $.sibling(div_12, 2);
			var select = $.sibling($.child(div_13), 2);

			$.each(select, 21, () => $.get(matchingRecipes), (r) => r.id, ($$anchor, r) => {
				var option = root_2();
				var text_7 = $.child(option, true);

				$.reset(option);

				var option_value = {};

				$.template_effect(() => {
					$.set_text(text_7, $.get(r).display_name || $.get(r).id);

					if (option_value !== (option_value = $.get(r).id)) {
						option.value = (option.__value = $.get(r).id) ?? '';
					}
				});

				$.append($$anchor, option);
			});

			$.reset(select);
			$.reset(div_13);

			var div_14 = $.sibling(div_13, 2);
			var div_15 = $.child(div_14);
			var div_16 = $.child(div_15);
			var select_1 = $.sibling($.child(div_16), 2);
			var option_1 = $.child(select_1);

			option_1.value = option_1.__value = 'single';

			var node_1 = $.sibling(option_1);

			{
				var consequent = ($$anchor) => {
					var option_2 = root_3();

					option_2.value = option_2.__value = 'cluster';
					$.append($$anchor, option_2);
				};

				var d = $.derived(() => ($.get(selectedRecipe)?.topologies || []).includes('cluster'));

				$.if(node_1, ($$render) => {
					if ($.get(d)) $$render(consequent);
				});
			}

			$.reset(select_1);
			$.reset(div_16);
			$.reset(div_15);

			var node_2 = $.sibling(div_15, 2);

			{
				var consequent_1 = ($$anchor) => {
					var div_17 = root_4();
					var div_18 = $.child(div_17);
					var select_2 = $.sibling($.child(div_18), 2);

					$.each(select_2, 21, () => $.get(nodeCountOptions)(), $.index, ($$anchor, n) => {
						var option_3 = root_2();
						var text_8 = $.child(option_3);

						$.reset(option_3);

						var option_3_value = {};

						$.template_effect(() => {
							$.set_text(text_8, `${$.get(n) ?? ''} Nodes`);

							if (option_3_value !== (option_3_value = $.get(n))) {
								option_3.value = (option_3.__value = $.get(n)) ?? '';
							}
						});

						$.append($$anchor, option_3);
					});

					$.reset(select_2);
					$.reset(div_18);
					$.reset(div_17);
					$.bind_select_value(select_2, () => $.get(sNodes), ($$value) => $.set(sNodes, $$value));
					$.append($$anchor, div_17);
				};

				$.if(node_2, ($$render) => {
					if ($.get(sTopo) === 'cluster') $$render(consequent_1);
				});
			}

			$.reset(div_14);

			var div_19 = $.sibling(div_14, 2);
			var button_2 = $.child(div_19);

			$.next(2);
			$.reset(div_19);
			$.reset(div_11);
			$.reset(form);
			$.reset(div_10);
			$.reset(div_7);
			$.reset(div_6);

			$.template_effect(() => {
				$.set_attribute(div_6, 'aria-label', `Deploy ${$.get(title)}`);
				$.set_text(text_6, `Deploy ${$.get(title) ?? ''}`);
			});

			$.event('submit', form, createService);
			$.bind_value(input, () => $.get(sName), ($$value) => $.set(sName, $$value));
			$.bind_select_value(select, () => $.get(sRecipe), ($$value) => $.set(sRecipe, $$value));
			$.bind_select_value(select_1, () => $.get(sTopo), ($$value) => $.set(sTopo, $$value));

			$.delegated('click', button_2, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_6);
		};

		$.if(node, ($$render) => {
			if ($.get(showCreate)) $$render(consequent_2);
		});
	}

	$.template_effect(() => $.set_text(text, $.get(title)));
	$.delegated('click', button, openCreate);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
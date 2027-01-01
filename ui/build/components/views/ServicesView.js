import * as $ from 'svelte/internal/client';
import { route } from "/_alumna/runtime.js";
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";

var root = $.from_html(`<button class="button button-outline button-sm" type="button">Connect</button>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td><span> </span></td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><div class="cluster" style="--cluster-gap: 0.375rem"><!> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="6" class="as-muted"> </td></tr>`);
var root_3 = $.from_html(`<option> </option>`);
var root_4 = $.from_html(`<option>Cluster (HA)</option>`);
var root_5 = $.from_html(`<div class="col col-1-2"><div class="field"><label class="label" for="sv_c">Cluster Nodes</label> <select class="select" id="sv_c"></select></div></div>`);
var root_6 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="sv_n">Service Name</label><input class="input" id="sv_n" placeholder="main-db" required=""/></div> <div class="field"><label class="label" for="sv_r">Recipe</label> <select class="select" id="sv_r"></select></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="sv_t">Topology</label> <select class="select" id="sv_t"><option>Single Node</option><!></select></div></div> <!></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit"> </button></div></div></form></div></div></div>`);
var root_7 = $.from_html(`<div class="stack" style="--stack-gap: 0.25rem"><span class="as-muted" style="font-size: var(--text-xs)">Connection String</span> <pre class="as-pre"> </pre> <div><button class="button button-outline button-sm" type="button">Copy Connection String</button></div></div>`);
var root_8 = $.from_html(`<tr><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td> </td><td class="as-mono"> </td></tr>`);
var root_9 = $.from_html(`<div class="table-wrap"><table class="table"><thead><tr><th>Container</th><th>Role</th><th>Node</th><th>IP:Port</th></tr></thead><tbody></tbody></table></div>`);
var root_10 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Live private cluster connection details</div></div> <div class="card-content"><div class="stack" style="--stack-gap: 0.75rem"><!> <!> <div class="cluster" style="justify-content: flex-end"><button class="button" type="button">Close</button></div></div></div></div></div>`);
var root_11 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Declarative single-node and clustered managed services compiled from curated recipes.</div> <div class="card-action"><button class="button button-sm" type="button">+ Deploy Service</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Recipe</th><th>Topology</th><th>Status</th><th>Endpoints</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!>`, 1);

export default function ServicesView($$anchor, $$props) {
	$.push($$props, true);

	let kind = $.derived(() => route.path === '/cache'
		? 'cache'
		: route.path === '/storage' ? 'storage' : 'databases');

	let showCreate = $.state(false);
	let deploying = $.state(false);
	let detailSvc = $.state(null);
	let sName = $.state('');
	let sRecipe = $.state('');
	let sTopo = $.state('single');
	let sNodes = $.state(3);

	function parseSvcCfg(s) {
		try {
			return JSON.parse(s.config_json || '{}');
		} catch {
			return {};
		}
	}

	async function copyConn(txt) {
		try {
			await navigator.clipboard.writeText(txt);
			notify('Connection string copied');
		} catch {
			notify('Copy failed', true);
		}
	}

	let category = $.derived(() => $.get(kind) === 'databases'
		? 'database'
		: $.get(kind) === 'cache' ? 'cache_events' : 'object_storage');

	let title = $.derived(() => $.get(kind) === 'databases'
		? 'Managed Databases'
		: $.get(kind) === 'cache' ? 'Cache & Events' : 'Object Storage');

	let matchingRecipes = $.derived(() => (store.data.recipes || []).filter((r) => r.category === $.get(category)));
	let selectedRecipe = $.derived(() => $.get(matchingRecipes).find((r) => r.id === $.get(sRecipe)) || $.get(matchingRecipes)[0] || null);
	let services = $.derived(() => store.data[$.get(kind)] || []);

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
		$.set(deploying, true);

		const payload = {
			project_id: store.activeProject,
			name: $.get(sName).trim(),
			recipe: $.get(selectedRecipe)?.id || $.get(sRecipe),
			topology: $.get(sTopo)
		};

		if ($.get(sTopo) === 'cluster') payload.cluster_nodes = Number($.get(sNodes));

		try {
			const r = await api('POST', '/api/v1/services', payload);

			$.set(showCreate, false);
			notify(`Managed service '${r.name}' (${r.status})`);
			await loadTab($.get(kind));
		} catch(err) {
			notify(err.message, true);
		} finally {
			$.set(deploying, false);
		}
	}

	function deleteService(s) {
		openConfirm(`Delete service '${s.name}'?`, 'This tears down the managed service definition and its auto-managed records.', 'Delete Service', async () => {
			try {
				await api('DELETE', `/api/v1/services/${encodeURIComponent(s.id)}`);
				notify(`Service '${s.name}' deleted`);
				await loadTab($.get(kind));
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_11();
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
			const cfg = $.derived(() => parseSvcCfg($.get(s)));
			var tr = root_1();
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
			var text_5 = $.child(td_4, true);

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var div_6 = $.child(td_5);
			var node = $.child(div_6);

			{
				var consequent = ($$anchor) => {
					var button_1 = root();

					$.delegated('click', button_1, () => {
						$.set(detailSvc, $.get(s), true);
					});

					$.append($$anchor, button_1);
				};

				$.if(node, ($$render) => {
					if ($.get(cfg).connection_summary) $$render(consequent);
				});
			}

			var button_2 = $.sibling(node, 2);

			$.reset(div_6);
			$.reset(td_5);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text_1, $.get(s).name);
					$.set_text(text_2, $.get(s).recipe);
					$.set_text(text_3, $.get(s).topology);
					$.set_class(span_1, 1, `badge ${$.get(s).status === 'RUNNING' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_4, $.get(s).status);
					$.set_text(text_5, $0);
				},
				[
					() => ($.get(cfg).endpoints || []).map((e) => `${e.ip}:${e.port}`).join(', ') || '—'
				]
			);

			$.delegated('click', button_2, () => deleteService($.get(s)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();
			var td_6 = $.child(tr_1);
			var text_6 = $.child(td_6);

			$.reset(td_6);
			$.reset(tr_1);
			$.template_effect(($0) => $.set_text(text_6, `No ${$0 ?? ''} deployed in this project yet.`), [() => $.get(title).toLowerCase()]);
			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div);

	var node_1 = $.sibling(div, 2);

	{
		var consequent_3 = ($$anchor) => {
			var div_7 = root_6();
			var div_8 = $.child(div_7);
			var div_9 = $.child(div_8);
			var div_10 = $.child(div_9);
			var text_7 = $.child(div_10);

			$.reset(div_10);
			$.reset(div_9);

			var div_11 = $.sibling(div_9, 2);
			var form = $.child(div_11);
			var div_12 = $.child(form);
			var div_13 = $.child(div_12);
			var input = $.sibling($.child(div_13));

			$.remove_input_defaults(input);
			$.reset(div_13);

			var div_14 = $.sibling(div_13, 2);
			var select = $.sibling($.child(div_14), 2);

			$.each(select, 21, () => $.get(matchingRecipes), (r) => r.id, ($$anchor, r) => {
				var option = root_3();
				var text_8 = $.child(option, true);

				$.reset(option);

				var option_value = {};

				$.template_effect(() => {
					$.set_text(text_8, $.get(r).name || $.get(r).id);

					if (option_value !== (option_value = $.get(r).id)) {
						option.value = (option.__value = $.get(r).id) ?? '';
					}
				});

				$.append($$anchor, option);
			});

			$.reset(select);
			$.reset(div_14);

			var div_15 = $.sibling(div_14, 2);
			var div_16 = $.child(div_15);
			var div_17 = $.child(div_16);
			var select_1 = $.sibling($.child(div_17), 2);
			var option_1 = $.child(select_1);

			option_1.value = option_1.__value = 'single';

			var node_2 = $.sibling(option_1);

			{
				var consequent_1 = ($$anchor) => {
					var option_2 = root_4();

					option_2.value = option_2.__value = 'cluster';
					$.append($$anchor, option_2);
				};

				var d = $.derived(() => ($.get(selectedRecipe)?.topologies || []).includes('cluster'));

				$.if(node_2, ($$render) => {
					if ($.get(d)) $$render(consequent_1);
				});
			}

			$.reset(select_1);
			$.reset(div_17);
			$.reset(div_16);

			var node_3 = $.sibling(div_16, 2);

			{
				var consequent_2 = ($$anchor) => {
					var div_18 = root_5();
					var div_19 = $.child(div_18);
					var select_2 = $.sibling($.child(div_19), 2);

					$.each(select_2, 21, () => $.get(nodeCountOptions)(), $.index, ($$anchor, n) => {
						var option_3 = root_3();
						var text_9 = $.child(option_3);

						$.reset(option_3);

						var option_3_value = {};

						$.template_effect(() => {
							$.set_text(text_9, `${$.get(n) ?? ''} Nodes`);

							if (option_3_value !== (option_3_value = $.get(n))) {
								option_3.value = (option_3.__value = $.get(n)) ?? '';
							}
						});

						$.append($$anchor, option_3);
					});

					$.reset(select_2);
					$.reset(div_19);
					$.reset(div_18);
					$.bind_select_value(select_2, () => $.get(sNodes), ($$value) => $.set(sNodes, $$value));
					$.append($$anchor, div_18);
				};

				$.if(node_3, ($$render) => {
					if ($.get(sTopo) === 'cluster') $$render(consequent_2);
				});
			}

			$.reset(div_15);

			var div_20 = $.sibling(div_15, 2);
			var button_3 = $.child(div_20);
			var button_4 = $.sibling(button_3, 2);
			var text_10 = $.child(button_4, true);

			$.reset(button_4);
			$.reset(div_20);
			$.reset(div_12);
			$.reset(form);
			$.reset(div_11);
			$.reset(div_8);
			$.reset(div_7);

			$.template_effect(() => {
				$.set_attribute(div_7, 'aria-label', `Deploy ${$.get(title)}`);
				$.set_text(text_7, `Deploy ${$.get(title) ?? ''}`);
				button_3.disabled = $.get(deploying);
				button_4.disabled = $.get(deploying);
				$.set_text(text_10, $.get(deploying) ? 'Provisioning…' : 'Deploy Service');
			});

			$.event('submit', form, createService);
			$.bind_value(input, () => $.get(sName), ($$value) => $.set(sName, $$value));
			$.bind_select_value(select, () => $.get(sRecipe), ($$value) => $.set(sRecipe, $$value));
			$.bind_select_value(select_1, () => $.get(sTopo), ($$value) => $.set(sTopo, $$value));

			$.delegated('click', button_3, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_7);
		};

		$.if(node_1, ($$render) => {
			if ($.get(showCreate)) $$render(consequent_3);
		});
	}

	var node_4 = $.sibling(node_1, 2);

	{
		var consequent_6 = ($$anchor) => {
			const cfg = $.derived(() => parseSvcCfg($.get(detailSvc)));
			var div_21 = root_10();
			var div_22 = $.child(div_21);
			var div_23 = $.child(div_22);
			var div_24 = $.child(div_23);
			var text_11 = $.child(div_24);

			$.reset(div_24);
			$.next(2);
			$.reset(div_23);

			var div_25 = $.sibling(div_23, 2);
			var div_26 = $.child(div_25);
			var node_5 = $.child(div_26);

			{
				var consequent_4 = ($$anchor) => {
					var div_27 = root_7();
					var pre = $.sibling($.child(div_27), 2);
					var text_12 = $.child(pre, true);

					$.reset(pre);

					var div_28 = $.sibling(pre, 2);
					var button_5 = $.child(div_28);

					$.reset(div_28);
					$.reset(div_27);
					$.template_effect(() => $.set_text(text_12, $.get(cfg).connection_summary));
					$.delegated('click', button_5, () => copyConn($.get(cfg).connection_summary));
					$.append($$anchor, div_27);
				};

				$.if(node_5, ($$render) => {
					if ($.get(cfg).connection_summary) $$render(consequent_4);
				});
			}

			var node_6 = $.sibling(node_5, 2);

			{
				var consequent_5 = ($$anchor) => {
					var div_29 = root_9();
					var table_1 = $.child(div_29);
					var tbody_1 = $.sibling($.child(table_1));

					$.each(tbody_1, 21, () => $.get(cfg).endpoints, $.index, ($$anchor, ep) => {
						var tr_2 = root_8();
						var td_7 = $.child(tr_2);
						var text_13 = $.child(td_7, true);

						$.reset(td_7);

						var td_8 = $.sibling(td_7);
						var span_2 = $.child(td_8);
						var text_14 = $.child(span_2, true);

						$.reset(span_2);
						$.reset(td_8);

						var td_9 = $.sibling(td_8);
						var text_15 = $.child(td_9, true);

						$.reset(td_9);

						var td_10 = $.sibling(td_9);
						var text_16 = $.child(td_10);

						$.reset(td_10);
						$.reset(tr_2);

						$.template_effect(() => {
							$.set_text(text_13, $.get(ep).name);
							$.set_text(text_14, $.get(ep).role);
							$.set_text(text_15, $.get(ep).node);
							$.set_text(text_16, `${$.get(ep).ip ?? ''}:${$.get(ep).port ?? ''}`);
						});

						$.append($$anchor, tr_2);
					});

					$.reset(tbody_1);
					$.reset(table_1);
					$.reset(div_29);
					$.append($$anchor, div_29);
				};

				$.if(node_6, ($$render) => {
					if (($.get(cfg).endpoints || []).length > 0) $$render(consequent_5);
				});
			}

			var div_30 = $.sibling(node_6, 2);
			var button_6 = $.child(div_30);

			$.reset(div_30);
			$.reset(div_26);
			$.reset(div_25);
			$.reset(div_22);
			$.reset(div_21);

			$.template_effect(() => {
				$.set_attribute(div_21, 'aria-label', `Connection Details — ${$.get(detailSvc).name}`);
				$.set_text(text_11, `${$.get(detailSvc).name ?? ''} (${$.get(detailSvc).recipe ?? ''} · ${$.get(detailSvc).topology ?? ''})`);
			});

			$.delegated('click', button_6, () => {
				$.set(detailSvc, null);
			});

			$.append($$anchor, div_21);
		};

		$.if(node_4, ($$render) => {
			if ($.get(detailSvc)) $$render(consequent_6);
		});
	}

	$.template_effect(() => $.set_text(text, $.get(title)));
	$.delegated('click', button, openCreate);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
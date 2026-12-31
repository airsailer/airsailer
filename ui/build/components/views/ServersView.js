import * as $ from 'svelte/internal/client';

import {
	store,
	api,
	notify,
	openConfirm,
	loadTab,
	isAdmin,
	fmtRam,
	fmtUsd
} from "/components/store.js";

var root = $.from_html(`<button class="button button-outline button-sm" type="button">Restart</button> <button class="button button-outline button-sm" type="button">Stop</button>`, 1);
var root_1 = $.from_html(`<button class="button button-outline button-sm" type="button">Start</button>`);
var root_2 = $.from_html(`<tr><td style="font-weight: 500"> </td><td> </td><td class="as-mono"> </td><td class="as-mono"> </td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap"><!> <button class="button button-outline button-sm" type="button">Resize</button> <button class="button button-outline button-sm" type="button">Clone</button> <button class="button button-outline button-sm" type="button">Monitor</button> <button class="button button-outline button-sm" type="button">Stats</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_3 = $.from_html(`<tr><td colspan="6" class="as-muted">No cloud servers in this project yet.</td></tr>`);
var root_4 = $.from_html(`<option> </option>`);
var root_5 = $.from_html(`<div class="field"><label class="label" for="cs_plan">Select Plan</label> <select class="select" id="cs_plan"></select></div>`);
var root_6 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs)">Estimated monthly cost: <strong class="as-mono"> </strong></div>`);
var root_7 = $.from_html(`<div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="cs_cpu">Exclusive CPUs</label><input class="input" id="cs_cpu" type="number" min="1" max="256"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="cs_ram">RAM (MB)</label><input class="input" id="cs_ram" type="number" min="512" step="512"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="cs_disk">Disk (GB)</label><input class="input" id="cs_disk" type="number" min="10" step="10"/></div></div></div> <!>`, 1);
var root_8 = $.from_html(`<details><summary class="as-muted" style="font-size: var(--text-xs); cursor: pointer">Advanced Admin Override (Optional Node / Custom IP)</summary> <div class="section" style="--gap: 0.75rem; margin-top: 0.5rem"><div class="col col-1-2"><div class="field"><label class="label" for="cs_node">Pin Specific Node</label> <select class="select" id="cs_node"><option>Automatic Placement</option><!></select></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cs_ip">Custom IPv4 (blank = auto)</label> <input class="input as-mono" id="cs_ip" placeholder="Auto-assigned"/></div></div></div></details>`);
var root_9 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Create Cloud Server"><div class="card as-modal-card" style="max-width: 34rem"><div class="card-header"><div class="card-title">Create Cloud Server</div> <div class="card-description">Private IPv4 address is assigned automatically by Airsailer.</div></div> <div class="card-content"><form><div class="field-group"><div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="cs_name">Server Name</label> <input class="input" id="cs_name" placeholder="web-01" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cs_cls">Region</label> <select class="select" id="cs_cls"></select></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="cs_distro">OS Distribution</label> <select class="select" id="cs_distro"></select></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cs_rel">Release</label> <select class="select" id="cs_rel"></select></div></div></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button type="button">Pre-Configured Plan</button> <button type="button">Flexible (Exclusive)</button> <select class="select" style="width: auto; margin-left: auto" aria-label="Storage Tier"><option>Fast SSD / NVMe</option><option>Budget HDD</option></select></div> <!> <!> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Cloud Server</button></div></div></form></div></div></div>`);
var root_10 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Online Resize"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="rs_ram">RAM (MB)</label><input class="input" id="rs_ram" type="number" min="64" step="64" required=""/></div> <div class="field"><label class="label" for="rs_disk">Disk (GB)</label><input class="input" id="rs_disk" type="number" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Resize Online</button></div></div></form></div></div></div>`);
var root_11 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Clone Server"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="cln_name">New Server Name</label><input class="input" id="cln_name" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Clone Server</button></div></div></form></div></div></div>`);
var root_12 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Auto-Recovery Monitor"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Automatically reboots the server if its HTTP/TCP endpoint goes offline. Pauses automatically on manual stop.</div></div> <div class="card-content"><form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Auto-Recovery Monitor</span></label> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="mn_port">Check Port</label><input class="input" id="mn_port" type="number" min="1" max="65535"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="mn_path">HTTP Path</label><input class="input as-mono" id="mn_path"/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="mn_max">Max Reboots</label><input class="input" id="mn_max" type="number" min="1" max="10"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="mn_win">Window (minutes)</label><input class="input" id="mn_win" type="number" min="5" max="1440"/></div></div></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Monitor</button></div></div></form></div></div></div>`);
var root_13 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Live Server Stats"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><pre class="as-pre"> </pre> <div class="cluster" style="justify-content: flex-end; margin-top: 0.75rem"><button class="button" type="button">Close</button></div></div></div></div>`);
var root_14 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Cloud Servers</div> <div class="card-description">Zero-overprovisioning cloud servers with automatic IP assignment, online resize, and auto-recovery monitors.</div> <div class="card-action"><button class="button button-sm" type="button">+ Create Cloud Server</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>OS</th><th>Resources</th><th>IP Address</th><th>State</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!> <!> <!> <!>`, 1);

export default function ServersView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let createMode = $.state('plan' // 'plan' | 'flexible'
	);
	let cName = $.state('');
	let cCluster = $.state('cls_hil1');
	let cTier = $.state('ssd');
	let cPlanId = $.state('');
	let cDistro = $.state('debian');
	let cRelease = $.state('trixie');
	let cVcpus = $.state(1);
	let cRam = $.state(2048);
	let cDisk = $.state(20);
	let cCustomNode = $.state('');
	let cCustomIp = $.state('');
	let showAdvanced = $.state(false);

	// Resize, Clone, Monitor, Stats modals
	let resizeTarget = $.state(null);

	let rRam = $.state(2048);
	let rDisk = $.state(20);
	let cloneTarget = $.state(null);
	let cloneName = $.state('');
	let monitorTarget = $.state(null);
	let mEnabled = $.state(true);
	let mPort = $.state(80);
	let mPath = $.state('/');
	let mMaxReboots = $.state(3);
	let mWindow = $.state(60);
	let statsTarget = $.state(null);
	let statsData = $.state(null);
	let distros = $.derived(() => [...new Set(store.data.templates.map((t) => t.distro))]);
	let releasesForDistro = $.derived(() => store.data.templates.filter((t) => t.distro === $.get(cDistro)));
	let plansForTier = $.derived(() => store.data.plans.filter((p) => p.storage_tier === $.get(cTier)));

	$.user_effect(() => {
		if ($.get(releasesForDistro).length && !$.get(releasesForDistro).some((r) => r.release === $.get(cRelease))) {
			$.set(cRelease, $.get(releasesForDistro)[0].release, true);
		}
	});

	$.user_effect(() => {
		if ($.get(plansForTier).length && !$.get(plansForTier).some((p) => p.id === $.get(cPlanId))) {
			$.set(cPlanId, $.get(plansForTier)[0].id, true);
		}
	});

	let flexEstimateCents = $.derived(() => () => {
		const fp = store.data.flexPricing || {
			cpu_cents_mo: 800,
			ram_gb_cents_mo: 400,
			ssd_gb_cents_mo: 20,
			hdd_gb_cents_mo: 5
		};

		const storRate = $.get(cTier) === 'hdd' ? fp.hdd_gb_cents_mo : fp.ssd_gb_cents_mo;

		return Math.round(Number($.get(cVcpus)) * fp.cpu_cents_mo + Number($.get(cRam)) / 1024 * fp.ram_gb_cents_mo + Number($.get(cDisk)) * storRate);
	});

	let projectContainers = $.derived(() => store.activeProject
		? store.data.computing.filter((c) => c.project_id === store.activeProject)
		: store.data.computing);

	function openCreateModal() {
		$.set(cName, '');
		$.set(cCluster, store.data.clusters[0]?.id || 'cls_hil1', true);
		$.set(cTier, 'ssd');
		$.set(cDistro, $.get(distros)[0] || 'debian', true);
		$.set(cCustomNode, '');
		$.set(cCustomIp, '');
		$.set(showAdvanced, false);
		$.set(createMode, store.data.plans.length ? 'plan' : 'flexible', true);
		$.set(showCreate, true);
	}

	async function submitCreate(e) {
		e.preventDefault();

		const payload = {
			project_id: store.activeProject,
			cluster_id: $.get(cCluster),
			name: $.get(cName).trim(),
			template: $.get(cDistro),
			distro_release: $.get(cRelease),
			storage_tier: $.get(cTier)
		};

		if ($.get(createMode) === 'plan' && $.get(cPlanId)) {
			payload.plan_id = $.get(cPlanId);
		} else {
			payload.vcpus = Number($.get(cVcpus));
			payload.ram_mb = Number($.get(cRam));
			payload.disk_gb = Number($.get(cDisk));
		}

		if (isAdmin() && $.get(cCustomNode)) payload.node_id = $.get(cCustomNode);
		if (isAdmin() && $.get(cCustomIp).trim()) payload.primary_ip = $.get(cCustomIp).trim();

		try {
			const r = await api('POST', '/api/v1/containers', payload);

			$.set(showCreate, false);
			notify(`Cloud Server '${r.name}' created (${r.primary_ip || 'auto-IP'})`);
			await loadTab('computing');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function powerAction(c, action) {
		try {
			await api('POST', `/api/v1/containers/${encodeURIComponent(c.id)}/${action}`);
			notify(`Server '${c.name}' ${action}ed`);
			await loadTab('computing');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteServer(c) {
		openConfirm(`Delete Cloud Server '${c.name}'?`, 'This permanently destroys the container and its storage volume.', 'Delete Server', async () => {
			try {
				await api('DELETE', `/api/v1/containers/${encodeURIComponent(c.id)}`);
				notify(`Server '${c.name}' deleted`);
				await loadTab('computing');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	async function submitResize(e) {
		e.preventDefault();

		try {
			await api('POST', `/api/v1/containers/${encodeURIComponent($.get(resizeTarget).id)}/resize`, { ram_mb: Number($.get(rRam)), disk_gb: Number($.get(rDisk)) });
			notify(`Server '${$.get(resizeTarget).name}' resized online`);
			$.set(resizeTarget, null);
			await loadTab('computing');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function submitClone(e) {
		e.preventDefault();

		try {
			await api('POST', `/api/v1/containers/${encodeURIComponent($.get(cloneTarget).id)}/clone`, { target_name: $.get(cloneName).trim() });
			notify(`Cloned '${$.get(cloneTarget).name}' to '${$.get(cloneName)}'`);
			$.set(cloneTarget, null);
			await loadTab('computing');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function openMonitor(c) {
		$.set(monitorTarget, c, true);

		try {
			const m = await api('GET', `/api/v1/containers/${encodeURIComponent(c.id)}/monitor`);

			$.set(mEnabled, Boolean(m.enabled), true);
			$.set(mPort, m.check_port || 80, true);
			$.set(mPath, m.check_path || '/', true);
			$.set(mMaxReboots, m.max_reboots || 3, true);
			$.set(mWindow, m.window_minutes || 60, true);
		} catch {
			$.set(mEnabled, false);
			$.set(mPort, 80);
			$.set(mPath, '/');
			$.set(mMaxReboots, 3);
			$.set(mWindow, 60);
		}
	}

	async function saveMonitor(e) {
		e.preventDefault();

		try {
			await api('PUT', `/api/v1/containers/${encodeURIComponent($.get(monitorTarget).id)}/monitor`, {
				enabled: Boolean($.get(mEnabled)),
				check_port: Number($.get(mPort)),
				check_path: $.get(mPath).trim() || '/',
				max_reboots: Number($.get(mMaxReboots)),
				window_minutes: Number($.get(mWindow))
			});

			notify(`Auto-recovery monitor saved for '${$.get(monitorTarget).name}'`);
			$.set(monitorTarget, null);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function openStats(c) {
		$.set(statsTarget, c, true);
		$.set(statsData, null);

		try {
			$.set(statsData, await api('GET', `/api/v1/containers/${encodeURIComponent(c.id)}/stats`), true);
		} catch(err) {
			notify(err.message, true);
			$.set(statsTarget, null);
		}
	}

	var fragment = root_14();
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
		() => $.get(projectContainers),
		(c) => c.id,
		($$anchor, c) => {
			var tr = root_2();
			var td = $.child(tr);
			var text = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var text_1 = $.child(td_1);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_2 = $.child(td_2);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_3 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var span = $.child(td_4);
			var text_4 = $.child(span, true);

			$.reset(span);
			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var div_5 = $.child(td_5);
			var node = $.child(div_5);

			{
				var consequent = ($$anchor) => {
					var fragment_1 = root();
					var button_1 = $.first_child(fragment_1);
					var button_2 = $.sibling(button_1, 2);

					$.delegated('click', button_1, () => powerAction($.get(c), 'restart'));
					$.delegated('click', button_2, () => powerAction($.get(c), 'stop'));
					$.append($$anchor, fragment_1);
				};

				var alternate = ($$anchor) => {
					var button_3 = root_1();

					$.delegated('click', button_3, () => powerAction($.get(c), 'start'));
					$.append($$anchor, button_3);
				};

				$.if(node, ($$render) => {
					if ($.get(c).state === 'RUNNING') $$render(consequent); else $$render(alternate, -1);
				});
			}

			var button_4 = $.sibling(node, 2);
			var button_5 = $.sibling(button_4, 2);
			var button_6 = $.sibling(button_5, 2);
			var button_7 = $.sibling(button_6, 2);
			var button_8 = $.sibling(button_7, 2);

			$.reset(div_5);
			$.reset(td_5);
			$.reset(tr);

			$.template_effect(
				($0) => {
					$.set_text(text, $.get(c).name);
					$.set_text(text_1, `${$.get(c).template ?? ''} / ${$.get(c).distro_release ?? ''}`);
					$.set_text(text_2, `${$.get(c).vcpus ?? ''} vCPU · ${$0 ?? ''} · ${$.get(c).disk_gb ?? ''} GB`);
					$.set_text(text_3, $.get(c).primary_ip || '—');
					$.set_class(span, 1, `badge ${$.get(c).state === 'RUNNING' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_4, $.get(c).state);
				},
				[() => fmtRam($.get(c).ram_mb)]
			);

			$.delegated('click', button_4, () => {
				$.set(resizeTarget, $.get(c), true);
				$.set(rRam, $.get(c).ram_mb, true);
				$.set(rDisk, $.get(c).disk_gb, true);
			});

			$.delegated('click', button_5, () => {
				$.set(cloneTarget, $.get(c), true);
				$.set(cloneName, $.get(c).name + '-clone');
			});

			$.delegated('click', button_6, () => openMonitor($.get(c)));
			$.delegated('click', button_7, () => openStats($.get(c)));
			$.delegated('click', button_8, () => deleteServer($.get(c)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_3();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_4);
	$.reset(div_3);
	$.reset(div);

	var node_1 = $.sibling(div, 2);

	{
		var consequent_4 = ($$anchor) => {
			var div_6 = root_9();
			var div_7 = $.child(div_6);
			var div_8 = $.sibling($.child(div_7), 2);
			var form = $.child(div_8);
			var div_9 = $.child(form);
			var div_10 = $.child(div_9);
			var div_11 = $.child(div_10);
			var div_12 = $.child(div_11);
			var input = $.sibling($.child(div_12), 2);

			$.remove_input_defaults(input);
			$.reset(div_12);
			$.reset(div_11);

			var div_13 = $.sibling(div_11, 2);
			var div_14 = $.child(div_13);
			var select = $.sibling($.child(div_14), 2);

			$.each(select, 21, () => store.data.clusters, (cl) => cl.id, ($$anchor, cl) => {
				var option = root_4();
				var text_5 = $.child(option);

				$.reset(option);

				var option_value = {};

				$.template_effect(() => {
					$.set_text(text_5, `${$.get(cl).code ?? ''} — ${$.get(cl).display_name ?? ''}`);

					if (option_value !== (option_value = $.get(cl).id)) {
						option.value = (option.__value = $.get(cl).id) ?? '';
					}
				});

				$.append($$anchor, option);
			});

			$.reset(select);
			$.reset(div_14);
			$.reset(div_13);
			$.reset(div_10);

			var div_15 = $.sibling(div_10, 2);
			var div_16 = $.child(div_15);
			var div_17 = $.child(div_16);
			var select_1 = $.sibling($.child(div_17), 2);

			$.each(select_1, 21, () => $.get(distros), $.index, ($$anchor, d) => {
				var option_1 = root_4();
				var text_6 = $.child(option_1, true);

				$.reset(option_1);

				var option_1_value = {};

				$.template_effect(() => {
					$.set_text(text_6, $.get(d));

					if (option_1_value !== (option_1_value = $.get(d))) {
						option_1.value = (option_1.__value = $.get(d)) ?? '';
					}
				});

				$.append($$anchor, option_1);
			});

			$.reset(select_1);
			$.reset(div_17);
			$.reset(div_16);

			var div_18 = $.sibling(div_16, 2);
			var div_19 = $.child(div_18);
			var select_2 = $.sibling($.child(div_19), 2);

			$.each(select_2, 21, () => $.get(releasesForDistro), (r) => r.id, ($$anchor, r) => {
				var option_2 = root_4();
				var text_7 = $.child(option_2, true);

				$.reset(option_2);

				var option_2_value = {};

				$.template_effect(() => {
					$.set_text(text_7, $.get(r).version_prefix
						? `${$.get(r).version_prefix} - ${$.get(r).release}`
						: $.get(r).release);

					if (option_2_value !== (option_2_value = $.get(r).release)) {
						option_2.value = (option_2.__value = $.get(r).release) ?? '';
					}
				});

				$.append($$anchor, option_2);
			});

			$.reset(select_2);
			$.reset(div_19);
			$.reset(div_18);
			$.reset(div_15);

			var div_20 = $.sibling(div_15, 2);
			var button_9 = $.child(div_20);
			var button_10 = $.sibling(button_9, 2);
			var select_3 = $.sibling(button_10, 2);
			var option_3 = $.child(select_3);

			option_3.value = option_3.__value = 'ssd';

			var option_4 = $.sibling(option_3);

			option_4.value = option_4.__value = 'hdd';
			$.reset(select_3);
			$.reset(div_20);

			var node_2 = $.sibling(div_20, 2);

			{
				var consequent_1 = ($$anchor) => {
					var div_21 = root_5();
					var select_4 = $.sibling($.child(div_21), 2);

					$.each(select_4, 21, () => $.get(plansForTier), (p) => p.id, ($$anchor, p) => {
						var option_5 = root_4();
						var text_8 = $.child(option_5);

						$.reset(option_5);

						var option_5_value = {};

						$.template_effect(
							($0, $1, $2) => {
								$.set_text(text_8, `${$.get(p).name ?? ''} — ${$.get(p).vcpus ?? ''} vCPU, ${$0 ?? ''}, ${$.get(p).disk_gb ?? ''} GB ${$1 ?? ''}${$2 ?? ''}`);

								if (option_5_value !== (option_5_value = $.get(p).id)) {
									option_5.value = (option_5.__value = $.get(p).id) ?? '';
								}
							},
							[
								() => fmtRam($.get(p).ram_mb),
								() => $.get(p).storage_tier.toUpperCase(),
								() => store.features.show_pricing && $.get(p).price_cents_mo > 0 ? ` (${fmtUsd($.get(p).price_cents_mo)}/mo)` : ''
							]
						);

						$.append($$anchor, option_5);
					});

					$.reset(select_4);
					$.reset(div_21);
					$.bind_select_value(select_4, () => $.get(cPlanId), ($$value) => $.set(cPlanId, $$value));
					$.append($$anchor, div_21);
				};

				var alternate_1 = ($$anchor) => {
					var fragment_2 = root_7();
					var div_22 = $.first_child(fragment_2);
					var div_23 = $.child(div_22);
					var div_24 = $.child(div_23);
					var input_1 = $.sibling($.child(div_24));

					$.remove_input_defaults(input_1);
					$.reset(div_24);
					$.reset(div_23);

					var div_25 = $.sibling(div_23, 2);
					var div_26 = $.child(div_25);
					var input_2 = $.sibling($.child(div_26));

					$.remove_input_defaults(input_2);
					$.reset(div_26);
					$.reset(div_25);

					var div_27 = $.sibling(div_25, 2);
					var div_28 = $.child(div_27);
					var input_3 = $.sibling($.child(div_28));

					$.remove_input_defaults(input_3);
					$.reset(div_28);
					$.reset(div_27);
					$.reset(div_22);

					var node_3 = $.sibling(div_22, 2);

					{
						var consequent_2 = ($$anchor) => {
							var div_29 = root_6();
							var strong = $.sibling($.child(div_29));
							var text_9 = $.child(strong);

							$.reset(strong);
							$.reset(div_29);
							$.template_effect(($0) => $.set_text(text_9, `${$0 ?? ''}/mo`), [() => fmtUsd($.get(flexEstimateCents)())]);
							$.append($$anchor, div_29);
						};

						var d_1 = $.derived(() => store.features.show_pricing && $.get(flexEstimateCents)() > 0);

						$.if(node_3, ($$render) => {
							if ($.get(d_1)) $$render(consequent_2);
						});
					}

					$.bind_value(input_1, () => $.get(cVcpus), ($$value) => $.set(cVcpus, $$value));
					$.bind_value(input_2, () => $.get(cRam), ($$value) => $.set(cRam, $$value));
					$.bind_value(input_3, () => $.get(cDisk), ($$value) => $.set(cDisk, $$value));
					$.append($$anchor, fragment_2);
				};

				$.if(node_2, ($$render) => {
					if ($.get(createMode) === 'plan') $$render(consequent_1); else $$render(alternate_1, -1);
				});
			}

			var node_4 = $.sibling(node_2, 2);

			{
				var consequent_3 = ($$anchor) => {
					var details = root_8();
					var div_30 = $.sibling($.child(details), 2);
					var div_31 = $.child(div_30);
					var div_32 = $.child(div_31);
					var select_5 = $.sibling($.child(div_32), 2);
					var option_6 = $.child(select_5);

					option_6.value = option_6.__value = '';

					var node_5 = $.sibling(option_6);

					$.each(node_5, 17, () => store.data.nodes, (nd) => nd.id, ($$anchor, nd) => {
						var option_7 = root_4();
						var text_10 = $.child(option_7);

						$.reset(option_7);

						var option_7_value = {};

						$.template_effect(() => {
							$.set_text(text_10, `${$.get(nd).name ?? ''} (${$.get(nd).container_subnet ?? ''})`);

							if (option_7_value !== (option_7_value = $.get(nd).id)) {
								option_7.value = (option_7.__value = $.get(nd).id) ?? '';
							}
						});

						$.append($$anchor, option_7);
					});

					$.reset(select_5);
					$.reset(div_32);
					$.reset(div_31);

					var div_33 = $.sibling(div_31, 2);
					var div_34 = $.child(div_33);
					var input_4 = $.sibling($.child(div_34), 2);

					$.remove_input_defaults(input_4);
					$.reset(div_34);
					$.reset(div_33);
					$.reset(div_30);
					$.reset(details);
					$.bind_select_value(select_5, () => $.get(cCustomNode), ($$value) => $.set(cCustomNode, $$value));
					$.bind_value(input_4, () => $.get(cCustomIp), ($$value) => $.set(cCustomIp, $$value));
					$.bind_property('open', 'toggle', details, ($$value) => $.set(showAdvanced, $$value), () => $.get(showAdvanced));
					$.append($$anchor, details);
				};

				var d_2 = $.derived(() => isAdmin());

				$.if(node_4, ($$render) => {
					if ($.get(d_2)) $$render(consequent_3);
				});
			}

			var div_35 = $.sibling(node_4, 2);
			var button_11 = $.child(div_35);

			$.next(2);
			$.reset(div_35);
			$.reset(div_9);
			$.reset(form);
			$.reset(div_8);
			$.reset(div_7);
			$.reset(div_6);

			$.template_effect(() => {
				$.set_class(button_9, 1, `button button-sm ${$.get(createMode) === 'plan' ? '' : 'button-outline'}`);
				$.set_class(button_10, 1, `button button-sm ${$.get(createMode) === 'flexible' ? '' : 'button-outline'}`);
			});

			$.event('submit', form, submitCreate);
			$.bind_value(input, () => $.get(cName), ($$value) => $.set(cName, $$value));
			$.bind_select_value(select, () => $.get(cCluster), ($$value) => $.set(cCluster, $$value));
			$.bind_select_value(select_1, () => $.get(cDistro), ($$value) => $.set(cDistro, $$value));
			$.bind_select_value(select_2, () => $.get(cRelease), ($$value) => $.set(cRelease, $$value));

			$.delegated('click', button_9, () => {
				$.set(createMode, 'plan');
			});

			$.delegated('click', button_10, () => {
				$.set(createMode, 'flexible');
			});

			$.bind_select_value(select_3, () => $.get(cTier), ($$value) => $.set(cTier, $$value));

			$.delegated('click', button_11, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_6);
		};

		$.if(node_1, ($$render) => {
			if ($.get(showCreate)) $$render(consequent_4);
		});
	}

	var node_6 = $.sibling(node_1, 2);

	{
		var consequent_5 = ($$anchor) => {
			var div_36 = root_10();
			var div_37 = $.child(div_36);
			var div_38 = $.child(div_37);
			var div_39 = $.child(div_38);
			var text_11 = $.child(div_39);

			$.reset(div_39);
			$.reset(div_38);

			var div_40 = $.sibling(div_38, 2);
			var form_1 = $.child(div_40);
			var div_41 = $.child(form_1);
			var div_42 = $.child(div_41);
			var input_5 = $.sibling($.child(div_42));

			$.remove_input_defaults(input_5);
			$.reset(div_42);

			var div_43 = $.sibling(div_42, 2);
			var input_6 = $.sibling($.child(div_43));

			$.remove_input_defaults(input_6);
			$.reset(div_43);

			var div_44 = $.sibling(div_43, 2);
			var button_12 = $.child(div_44);

			$.next(2);
			$.reset(div_44);
			$.reset(div_41);
			$.reset(form_1);
			$.reset(div_40);
			$.reset(div_37);
			$.reset(div_36);

			$.template_effect(() => {
				$.set_text(text_11, `Online Resize — ${$.get(resizeTarget).name ?? ''}`);
				$.set_attribute(input_6, 'min', $.get(resizeTarget).disk_gb);
			});

			$.event('submit', form_1, submitResize);
			$.bind_value(input_5, () => $.get(rRam), ($$value) => $.set(rRam, $$value));
			$.bind_value(input_6, () => $.get(rDisk), ($$value) => $.set(rDisk, $$value));

			$.delegated('click', button_12, () => {
				$.set(resizeTarget, null);
			});

			$.append($$anchor, div_36);
		};

		$.if(node_6, ($$render) => {
			if ($.get(resizeTarget)) $$render(consequent_5);
		});
	}

	var node_7 = $.sibling(node_6, 2);

	{
		var consequent_6 = ($$anchor) => {
			var div_45 = root_11();
			var div_46 = $.child(div_45);
			var div_47 = $.child(div_46);
			var div_48 = $.child(div_47);
			var text_12 = $.child(div_48);

			$.reset(div_48);
			$.reset(div_47);

			var div_49 = $.sibling(div_47, 2);
			var form_2 = $.child(div_49);
			var div_50 = $.child(form_2);
			var div_51 = $.child(div_50);
			var input_7 = $.sibling($.child(div_51));

			$.remove_input_defaults(input_7);
			$.reset(div_51);

			var div_52 = $.sibling(div_51, 2);
			var button_13 = $.child(div_52);

			$.next(2);
			$.reset(div_52);
			$.reset(div_50);
			$.reset(form_2);
			$.reset(div_49);
			$.reset(div_46);
			$.reset(div_45);
			$.template_effect(() => $.set_text(text_12, `Clone — ${$.get(cloneTarget).name ?? ''}`));
			$.event('submit', form_2, submitClone);
			$.bind_value(input_7, () => $.get(cloneName), ($$value) => $.set(cloneName, $$value));

			$.delegated('click', button_13, () => {
				$.set(cloneTarget, null);
			});

			$.append($$anchor, div_45);
		};

		$.if(node_7, ($$render) => {
			if ($.get(cloneTarget)) $$render(consequent_6);
		});
	}

	var node_8 = $.sibling(node_7, 2);

	{
		var consequent_7 = ($$anchor) => {
			var div_53 = root_12();
			var div_54 = $.child(div_53);
			var div_55 = $.child(div_54);
			var div_56 = $.child(div_55);
			var text_13 = $.child(div_56);

			$.reset(div_56);
			$.next(2);
			$.reset(div_55);

			var div_57 = $.sibling(div_55, 2);
			var form_3 = $.child(div_57);
			var div_58 = $.child(form_3);
			var label = $.child(div_58);
			var input_8 = $.child(label);

			$.remove_input_defaults(input_8);
			$.next(2);
			$.reset(label);

			var div_59 = $.sibling(label, 2);
			var div_60 = $.child(div_59);
			var div_61 = $.child(div_60);
			var input_9 = $.sibling($.child(div_61));

			$.remove_input_defaults(input_9);
			$.reset(div_61);
			$.reset(div_60);

			var div_62 = $.sibling(div_60, 2);
			var div_63 = $.child(div_62);
			var input_10 = $.sibling($.child(div_63));

			$.remove_input_defaults(input_10);
			$.reset(div_63);
			$.reset(div_62);
			$.reset(div_59);

			var div_64 = $.sibling(div_59, 2);
			var div_65 = $.child(div_64);
			var div_66 = $.child(div_65);
			var input_11 = $.sibling($.child(div_66));

			$.remove_input_defaults(input_11);
			$.reset(div_66);
			$.reset(div_65);

			var div_67 = $.sibling(div_65, 2);
			var div_68 = $.child(div_67);
			var input_12 = $.sibling($.child(div_68));

			$.remove_input_defaults(input_12);
			$.reset(div_68);
			$.reset(div_67);
			$.reset(div_64);

			var div_69 = $.sibling(div_64, 2);
			var button_14 = $.child(div_69);

			$.next(2);
			$.reset(div_69);
			$.reset(div_58);
			$.reset(form_3);
			$.reset(div_57);
			$.reset(div_54);
			$.reset(div_53);
			$.template_effect(() => $.set_text(text_13, `Auto-Recovery Monitor — ${$.get(monitorTarget).name ?? ''}`));
			$.event('submit', form_3, saveMonitor);
			$.bind_checked(input_8, () => $.get(mEnabled), ($$value) => $.set(mEnabled, $$value));
			$.bind_value(input_9, () => $.get(mPort), ($$value) => $.set(mPort, $$value));
			$.bind_value(input_10, () => $.get(mPath), ($$value) => $.set(mPath, $$value));
			$.bind_value(input_11, () => $.get(mMaxReboots), ($$value) => $.set(mMaxReboots, $$value));
			$.bind_value(input_12, () => $.get(mWindow), ($$value) => $.set(mWindow, $$value));

			$.delegated('click', button_14, () => {
				$.set(monitorTarget, null);
			});

			$.append($$anchor, div_53);
		};

		$.if(node_8, ($$render) => {
			if ($.get(monitorTarget)) $$render(consequent_7);
		});
	}

	var node_9 = $.sibling(node_8, 2);

	{
		var consequent_8 = ($$anchor) => {
			var div_70 = root_13();
			var div_71 = $.child(div_70);
			var div_72 = $.child(div_71);
			var div_73 = $.child(div_72);
			var text_14 = $.child(div_73);

			$.reset(div_73);
			$.reset(div_72);

			var div_74 = $.sibling(div_72, 2);
			var pre = $.child(div_74);
			var text_15 = $.child(pre, true);

			$.reset(pre);

			var div_75 = $.sibling(pre, 2);
			var button_15 = $.child(div_75);

			$.reset(div_75);
			$.reset(div_74);
			$.reset(div_71);
			$.reset(div_70);

			$.template_effect(
				($0) => {
					$.set_text(text_14, `Live Stats — ${$.get(statsTarget).name ?? ''}`);
					$.set_text(text_15, $0);
				},
				[
					() => $.get(statsData)
						? JSON.stringify($.get(statsData), null, 2)
						: 'Loading…'
				]
			);

			$.delegated('click', button_15, () => {
				$.set(statsTarget, null);
			});

			$.append($$anchor, div_70);
		};

		$.if(node_9, ($$render) => {
			if ($.get(statsTarget)) $$render(consequent_8);
		});
	}

	$.delegated('click', button, openCreateModal);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
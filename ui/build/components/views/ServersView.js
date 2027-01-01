import * as $ from 'svelte/internal/client';

import {
	store,
	api,
	notify,
	openConfirm,
	loadTab,
	isAdmin,
	fmtRam,
	fmtUsd,
	ensureServerCatalogs,
	copyText
} from "/components/store.js";

import Dialog from "/components/ui/Dialog.js";
import OsIcon from "/components/OsIcon.js";

var root = $.from_html(`<span> </span> <button class="button button-ghost button-sm" type="button" style="margin-left: 0.25rem">Copy</button>`, 1);
var root_1 = $.from_html(`<button class="button button-outline button-sm" type="button">Restart</button> <button class="button button-outline button-sm" type="button">Stop</button>`, 1);
var root_2 = $.from_html(`<button class="button button-outline button-sm" type="button">Start</button>`);
var root_3 = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-outline as-mono"> </span></td><td> </td><td class="as-mono"> </td><td class="as-mono"><!></td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.25rem; flex-wrap: wrap"><!> <button class="button button-outline button-sm" type="button">Resize</button> <button class="button button-outline button-sm" type="button">Clone</button> <button class="button button-outline button-sm" type="button">Monitor</button> <button class="button button-outline button-sm" type="button">Stats</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_4 = $.from_html(`<tr><td colspan="7" class="as-muted">No cloud servers in this project yet.</td></tr>`);
var root_5 = $.from_html(`<option> </option>`);
var root_6 = $.from_html(`<div class="as-os-rel"> </div>`);
var root_7 = $.from_html(`<button type="button"><!> <div><div class="as-os-name"> </div> <!></div></button>`);
var root_8 = $.from_html(`<option>Fast SSD / NVMe</option>`);
var root_9 = $.from_html(`<option>Budget HDD</option>`);
var root_10 = $.from_html(`<div class="field"><label class="label" for="cs_tier">Storage Tier</label> <select class="select" id="cs_tier"><!><!></select></div>`);
var root_11 = $.from_html(`<div class="field"><label class="label" for="cs_plan">Select Plan</label> <select class="select" id="cs_plan"></select></div>`);
var root_12 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs)">Estimated monthly cost: <strong class="as-mono"> </strong></div>`);
var root_13 = $.from_html(`<div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="cs_cpu">Exclusive CPUs</label><input class="input" id="cs_cpu" type="number" min="1" max="256"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="cs_ram">RAM (MB)</label><input class="input" id="cs_ram" type="number" min="512" step="512"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="cs_disk">Disk (GB)</label><input class="input" id="cs_disk" type="number" min="10" step="10"/></div></div></div> <!>`, 1);
var root_14 = $.from_html(`<details><summary class="as-muted" style="font-size: var(--text-xs); cursor: pointer">Advanced Admin Override (Optional Node / Custom IP)</summary> <div class="section" style="--gap: 0.75rem; margin-top: 0.5rem"><div class="col col-1-2"><div class="field"><label class="label" for="cs_node">Pin Specific Node</label> <select class="select" id="cs_node"><option>Automatic Placement</option><!></select></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cs_ip">Custom IPv4 (blank = auto)</label> <input class="input as-mono" id="cs_ip" placeholder="Auto-assigned"/></div></div></div></details>`);
var root_15 = $.from_html(`<form><div class="field-group"><div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="cs_name">Server Name</label> <input class="input" id="cs_name" placeholder="web-01" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cs_cls">Region</label> <select class="select" id="cs_cls"></select></div></div></div> <div class="field"><div class="label">Operating System</div> <div class="as-os-grid" role="radiogroup" aria-label="Operating System"></div></div> <div class="field"><div class="label">Hardware Plan</div> <div class="as-plan-radios" role="radiogroup" aria-label="Hardware Plan"><label><input type="radio" name="as_plan_mode" value="plan"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Pre-Configured Plan</div> <div class="as-muted" style="font-size: var(--text-xs)">Cost-optimized fixed resource packages</div></div></label> <label><input type="radio" name="as_plan_mode" value="flexible"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Flexible (Exclusive) Plan</div> <div class="as-muted" style="font-size: var(--text-xs)">Dedicated CPUs, RAM &amp; storage independently</div></div></label></div></div> <!> <!> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Cloud Server</button></div></div></form>`);
var root_16 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="rs_ram">RAM (MB)</label><input class="input" id="rs_ram" type="number" min="64" step="64" required=""/></div> <div class="field"><label class="label" for="rs_disk">Disk (GB)</label><input class="input" id="rs_disk" type="number" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Resize Online</button></div></div></form>`);
var root_17 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="cln_name">New Server Name</label><input class="input" id="cln_name" required=""/></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Clone Server</button></div></div></form>`);
var root_18 = $.from_html(`<form><div class="field-group"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enable Auto-Recovery Monitor</span></label> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="mn_port">Check Port</label><input class="input" id="mn_port" type="number" min="1" max="65535"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="mn_path">HTTP Path</label><input class="input as-mono" id="mn_path"/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="mn_max">Max Reboots</label><input class="input" id="mn_max" type="number" min="1" max="10"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="mn_win">Window (minutes)</label><input class="input" id="mn_win" type="number" min="5" max="1440"/></div></div></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Monitor</button></div></div></form>`);
var root_19 = $.from_html(`<pre class="as-pre"> </pre> <div class="dialog-footer"><button class="button" type="button">Close</button></div>`, 1);
var root_20 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Cloud Servers</h1></div> <div class="cluster" style="--cluster-gap: 0.5rem"><input class="input" type="search" style="width: 14rem" placeholder="Search name, IP, OS…"/> <button class="button button-sm" type="button">+ Create Cloud Server</button></div></header> <div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Region</th><th>OS</th><th>Resources</th><th>IP Address</th><th>State</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!> <!> <!> <!>`, 1);

export default function ServersView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let createMode = $.state('' // '' | 'plan' | 'flexible' (initially unselected)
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
	let enabledTemplates = $.derived(() => store.data.templates.filter((t) => t.enabled !== false));

	let availableTiers = $.derived(() => () => {
		const activeNodes = store.data.nodes.filter((n) => n.status !== 'revoked');
		const inRegion = activeNodes.filter((n) => !$.get(cCluster) || (n.cluster_id || 'cls_hil1') === $.get(cCluster));
		const pool = inRegion.length ? inRegion : activeNodes;
		const set = new Set();

		for (const n of pool) {
			for (const part of String(n.storage_tiers || 'ssd').split(',')) {
				const s = part.trim().toLowerCase();

				if (s === 'ssd' || s === 'hdd') set.add(s);
			}
		}

		if (!set.size) set.add('ssd');

		return [...set];
	});

	let plansForTier = $.derived(() => store.data.plans.filter((p) => p.storage_tier === $.get(cTier)));

	$.user_effect(() => {
		const tiers = $.get(availableTiers)();

		if (tiers.length && !tiers.includes($.get(cTier))) {
			$.set(cTier, tiers[0], true);
		}
	});

	$.user_effect(() => {
		if ($.get(enabledTemplates).length && !$.get(enabledTemplates).some((r) => r.distro === $.get(cDistro) && r.release === $.get(cRelease))) {
			$.set(cDistro, $.get(enabledTemplates)[0].distro, true);
			$.set(cRelease, $.get(enabledTemplates)[0].release, true);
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

	let srvSearch = $.state('');

	let projectContainers = $.derived(() => (store.activeProject
		? store.data.computing.filter((c) => c.project_id === store.activeProject)
		: store.data.computing).filter((c) => {
		const q = $.get(srvSearch).trim().toLowerCase();

		return !q || `${c.name} ${c.primary_ip || ''} ${c.template} ${c.distro_release} ${c.state}`.toLowerCase().includes(q);
	}));

	function regionForContainer(c) {
		const nd = store.data.nodes.find((n) => n.id === c.node_id);
		const cl = store.data.clusters.find((x) => x.id === (nd?.cluster_id || 'cls_hil1'));

		return cl ? cl.code : 'hil1';
	}

	let createModalSeq = 0;

	async function openCreateModal() {
		const seq = ++createModalSeq;

		$.set(cName, '');
		$.set(cCluster, store.data.clusters[0]?.id || 'cls_hil1', true);
		$.set(cTier, 'ssd');
		$.set(cCustomNode, '');
		$.set(cCustomIp, '');
		$.set(showAdvanced, false);
		$.set(createMode, '');
		$.set(showCreate, true);
		await ensureServerCatalogs();

		if (!$.get(showCreate) || seq !== createModalSeq) return;

		if ($.get(enabledTemplates).length && !$.get(enabledTemplates).some((t) => t.distro === $.get(cDistro) && t.release === $.get(cRelease))) {
			$.set(cDistro, $.get(enabledTemplates)[0].distro, true);
			$.set(cRelease, $.get(enabledTemplates)[0].release, true);
		}
	}

	async function submitCreate(e) {
		e.preventDefault();

		if (!$.get(createMode)) {
			notify('Please select a Pre-Configured Plan or Flexible (Exclusive) Plan', true);

			return;
		}

		const payload = {
			project_id: store.activeProject,
			cluster_id: $.get(cCluster),
			name: $.get(cName).trim(),
			template: $.get(cDistro),
			distro_release: $.get(cRelease),
			storage_tier: $.get(cTier)
		};

		if ($.get(createMode) === 'plan') {
			if (!$.get(cPlanId)) {
				notify('Select a pre-configured plan first', true);

				return;
			}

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
		const run = async () => {
			try {
				await api('POST', `/api/v1/containers/${encodeURIComponent(c.id)}/${action}`);

				const verb = action === 'stop'
					? 'stopped'
					: action === 'start' ? 'started' : 'restarted';

				notify(`Server '${c.name}' ${verb}`);
				await loadTab('computing');
			} catch(err) {
				notify(err.message, true);
			}
		};

		if (action === 'stop' || action === 'restart') {
			openConfirm(
				`${action === 'stop' ? 'Stop' : 'Restart'} Cloud Server '${c.name}'?`,
				action === 'stop'
					? 'This will shut down the running server and pause its auto-recovery monitor.'
					: 'This will reboot the running server.',
				action === 'stop' ? 'Stop Server' : 'Restart Server',
				run
			);

			return;
		}

		await run();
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

	var fragment = root_20();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var input = $.child(div);

	$.remove_input_defaults(input);

	var button = $.sibling(input, 2);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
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
		() => $.get(projectContainers),
		(c) => c.id,
		($$anchor, c) => {
			var tr = root_3();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span = $.child(td_1);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_3 = $.child(td_2);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_4 = $.child(td_3);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var node = $.child(td_4);

			{
				var consequent = ($$anchor) => {
					var fragment_1 = root();
					var span_1 = $.first_child(fragment_1);
					var text_5 = $.child(span_1, true);

					$.reset(span_1);

					var button_1 = $.sibling(span_1, 2);

					$.template_effect(() => $.set_text(text_5, $.get(c).primary_ip));
					$.delegated('click', button_1, () => copyText($.get(c).primary_ip, 'IP copied'));
					$.append($$anchor, fragment_1);
				};

				var alternate = ($$anchor) => {
					var text_6 = $.text('—');

					$.append($$anchor, text_6);
				};

				$.if(node, ($$render) => {
					if ($.get(c).primary_ip) $$render(consequent); else $$render(alternate, -1);
				});
			}

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var span_2 = $.child(td_5);
			var text_7 = $.child(span_2, true);

			$.reset(span_2);
			$.reset(td_5);

			var td_6 = $.sibling(td_5);
			var div_6 = $.child(td_6);
			var node_1 = $.child(div_6);

			{
				var consequent_1 = ($$anchor) => {
					var fragment_2 = root_1();
					var button_2 = $.first_child(fragment_2);
					var button_3 = $.sibling(button_2, 2);

					$.delegated('click', button_2, () => powerAction($.get(c), 'restart'));
					$.delegated('click', button_3, () => powerAction($.get(c), 'stop'));
					$.append($$anchor, fragment_2);
				};

				var alternate_1 = ($$anchor) => {
					var button_4 = root_2();

					$.delegated('click', button_4, () => powerAction($.get(c), 'start'));
					$.append($$anchor, button_4);
				};

				$.if(node_1, ($$render) => {
					if ($.get(c).state === 'RUNNING') $$render(consequent_1); else $$render(alternate_1, -1);
				});
			}

			var button_5 = $.sibling(node_1, 2);
			var button_6 = $.sibling(button_5, 2);
			var button_7 = $.sibling(button_6, 2);
			var button_8 = $.sibling(button_7, 2);
			var button_9 = $.sibling(button_8, 2);

			$.reset(div_6);
			$.reset(td_6);
			$.reset(tr);

			$.template_effect(
				($0, $1) => {
					$.set_text(text_1, $.get(c).name);
					$.set_text(text_2, $0);
					$.set_text(text_3, `${$.get(c).template ?? ''} / ${$.get(c).distro_release ?? ''}`);
					$.set_text(text_4, `${$.get(c).vcpus ?? ''} vCPU · ${$1 ?? ''} · ${$.get(c).disk_gb ?? ''} GB`);
					$.set_class(span_2, 1, `badge ${$.get(c).state === 'RUNNING' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_7, $.get(c).state);
				},
				[
					() => regionForContainer($.get(c)),
					() => fmtRam($.get(c).ram_mb)
				]
			);

			$.delegated('click', button_5, () => {
				$.set(resizeTarget, $.get(c), true);
				$.set(rRam, $.get(c).ram_mb, true);
				$.set(rDisk, $.get(c).disk_gb, true);
			});

			$.delegated('click', button_6, () => {
				$.set(cloneTarget, $.get(c), true);
				$.set(cloneName, $.get(c).name + '-clone');
			});

			$.delegated('click', button_7, () => openMonitor($.get(c)));
			$.delegated('click', button_8, () => openStats($.get(c)));
			$.delegated('click', button_9, () => deleteServer($.get(c)));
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

	var node_2 = $.sibling(div_1, 2);

	Dialog(node_2, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Create Cloud Server',
		description: 'Private IPv4 address is assigned automatically by Airsailer.',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_15();
			var div_7 = $.child(form);
			var div_8 = $.child(div_7);
			var div_9 = $.child(div_8);
			var div_10 = $.child(div_9);
			var input_1 = $.sibling($.child(div_10), 2);

			$.remove_input_defaults(input_1);
			$.reset(div_10);
			$.reset(div_9);

			var div_11 = $.sibling(div_9, 2);
			var div_12 = $.child(div_11);
			var select = $.sibling($.child(div_12), 2);

			$.each(select, 21, () => store.data.clusters, (cl) => cl.id, ($$anchor, cl) => {
				var option = root_5();
				var text_8 = $.child(option);

				$.reset(option);

				var option_value = {};

				$.template_effect(() => {
					$.set_text(text_8, `${$.get(cl).code ?? ''} — ${$.get(cl).display_name ?? ''}`);

					if (option_value !== (option_value = $.get(cl).id)) {
						option.value = (option.__value = $.get(cl).id) ?? '';
					}
				});

				$.append($$anchor, option);
			});

			$.reset(select);
			$.reset(div_12);
			$.reset(div_11);
			$.reset(div_8);

			var div_13 = $.sibling(div_8, 2);
			var div_14 = $.sibling($.child(div_13), 2);

			$.each(div_14, 21, () => $.get(enabledTemplates), (t) => t.id, ($$anchor, t) => {
				const active = $.derived(() => $.get(cDistro) === $.get(t).distro && $.get(cRelease) === $.get(t).release);
				var button_10 = root_7();
				let classes;
				var node_3 = $.child(button_10);

				OsIcon(node_3, {
					get distro() {
						return $.get(t).distro;
					},
					size: 22
				});

				var div_15 = $.sibling(node_3, 2);
				var div_16 = $.child(div_15);
				var text_9 = $.child(div_16);

				$.reset(div_16);

				var node_4 = $.sibling(div_16, 2);

				{
					var consequent_2 = ($$anchor) => {
						var div_17 = root_6();
						var text_10 = $.child(div_17, true);

						$.reset(div_17);
						$.template_effect(() => $.set_text(text_10, $.get(t).release));
						$.append($$anchor, div_17);
					};

					$.if(node_4, ($$render) => {
						if ($.get(t).version_prefix) $$render(consequent_2);
					});
				}

				$.reset(div_15);
				$.reset(button_10);

				$.template_effect(() => {
					classes = $.set_class(button_10, 1, 'as-os-card', null, classes, { 'as-os-card-active': $.get(active) });
					$.set_text(text_9, `${$.get(t).distro ?? ''} ${($.get(t).version_prefix || $.get(t).release) ?? ''}`);
				});

				$.delegated('click', button_10, () => {
					$.set(cDistro, $.get(t).distro, true);
					$.set(cRelease, $.get(t).release, true);
				});

				$.append($$anchor, button_10);
			});

			$.reset(div_14);
			$.reset(div_13);

			var div_18 = $.sibling(div_13, 2);
			var div_19 = $.sibling($.child(div_18), 2);
			var label = $.child(div_19);
			let classes_1;
			var input_2 = $.child(label);

			$.remove_input_defaults(input_2);
			$.next(2);
			$.reset(label);

			var label_1 = $.sibling(label, 2);
			let classes_2;
			var input_3 = $.child(label_1);

			$.remove_input_defaults(input_3);
			$.next(2);
			$.reset(label_1);
			$.reset(div_19);
			$.reset(div_18);

			var node_5 = $.sibling(div_18, 2);

			{
				var consequent_5 = ($$anchor) => {
					var div_20 = root_10();
					var select_1 = $.sibling($.child(div_20), 2);
					var node_6 = $.child(select_1);

					{
						var consequent_3 = ($$anchor) => {
							var option_1 = root_8();

							option_1.value = option_1.__value = 'ssd';
							$.append($$anchor, option_1);
						};

						var d = $.derived(() => $.get(availableTiers)().includes('ssd'));

						$.if(node_6, ($$render) => {
							if ($.get(d)) $$render(consequent_3);
						});
					}

					var node_7 = $.sibling(node_6);

					{
						var consequent_4 = ($$anchor) => {
							var option_2 = root_9();

							option_2.value = option_2.__value = 'hdd';
							$.append($$anchor, option_2);
						};

						var d_1 = $.derived(() => $.get(availableTiers)().includes('hdd'));

						$.if(node_7, ($$render) => {
							if ($.get(d_1)) $$render(consequent_4);
						});
					}

					$.reset(select_1);
					$.reset(div_20);
					$.bind_select_value(select_1, () => $.get(cTier), ($$value) => $.set(cTier, $$value));
					$.append($$anchor, div_20);
				};

				var d_2 = $.derived(() => $.get(createMode) && $.get(availableTiers)().length > 1);

				$.if(node_5, ($$render) => {
					if ($.get(d_2)) $$render(consequent_5);
				});
			}

			var node_8 = $.sibling(node_5, 2);

			{
				var consequent_6 = ($$anchor) => {
					var div_21 = root_11();
					var select_2 = $.sibling($.child(div_21), 2);

					$.each(select_2, 21, () => $.get(plansForTier), (p) => p.id, ($$anchor, p) => {
						var option_3 = root_5();
						var text_11 = $.child(option_3);

						$.reset(option_3);

						var option_3_value = {};

						$.template_effect(
							($0, $1, $2) => {
								$.set_text(text_11, `${$.get(p).name ?? ''} — ${$.get(p).vcpus ?? ''} vCPU, ${$0 ?? ''}, ${$.get(p).disk_gb ?? ''} GB ${$1 ?? ''}${$2 ?? ''}`);

								if (option_3_value !== (option_3_value = $.get(p).id)) {
									option_3.value = (option_3.__value = $.get(p).id) ?? '';
								}
							},
							[
								() => fmtRam($.get(p).ram_mb),
								() => $.get(p).storage_tier.toUpperCase(),
								() => store.features.show_pricing && $.get(p).price_cents_mo > 0 ? ` (${fmtUsd($.get(p).price_cents_mo)}/mo)` : ''
							]
						);

						$.append($$anchor, option_3);
					});

					$.reset(select_2);
					$.reset(div_21);
					$.bind_select_value(select_2, () => $.get(cPlanId), ($$value) => $.set(cPlanId, $$value));
					$.append($$anchor, div_21);
				};

				var consequent_8 = ($$anchor) => {
					var fragment_3 = root_13();
					var div_22 = $.first_child(fragment_3);
					var div_23 = $.child(div_22);
					var div_24 = $.child(div_23);
					var input_4 = $.sibling($.child(div_24));

					$.remove_input_defaults(input_4);
					$.reset(div_24);
					$.reset(div_23);

					var div_25 = $.sibling(div_23, 2);
					var div_26 = $.child(div_25);
					var input_5 = $.sibling($.child(div_26));

					$.remove_input_defaults(input_5);
					$.reset(div_26);
					$.reset(div_25);

					var div_27 = $.sibling(div_25, 2);
					var div_28 = $.child(div_27);
					var input_6 = $.sibling($.child(div_28));

					$.remove_input_defaults(input_6);
					$.reset(div_28);
					$.reset(div_27);
					$.reset(div_22);

					var node_9 = $.sibling(div_22, 2);

					{
						var consequent_7 = ($$anchor) => {
							var div_29 = root_12();
							var strong = $.sibling($.child(div_29));
							var text_12 = $.child(strong);

							$.reset(strong);
							$.reset(div_29);
							$.template_effect(($0) => $.set_text(text_12, `${$0 ?? ''}/mo`), [() => fmtUsd($.get(flexEstimateCents)())]);
							$.append($$anchor, div_29);
						};

						var d_3 = $.derived(() => store.features.show_pricing && $.get(flexEstimateCents)() > 0);

						$.if(node_9, ($$render) => {
							if ($.get(d_3)) $$render(consequent_7);
						});
					}

					$.bind_value(input_4, () => $.get(cVcpus), ($$value) => $.set(cVcpus, $$value));
					$.bind_value(input_5, () => $.get(cRam), ($$value) => $.set(cRam, $$value));
					$.bind_value(input_6, () => $.get(cDisk), ($$value) => $.set(cDisk, $$value));
					$.append($$anchor, fragment_3);
				};

				$.if(node_8, ($$render) => {
					if ($.get(createMode) === 'plan') $$render(consequent_6); else if ($.get(createMode) === 'flexible') $$render(consequent_8, 1);
				});
			}

			var node_10 = $.sibling(node_8, 2);

			{
				var consequent_9 = ($$anchor) => {
					var details = root_14();
					var div_30 = $.sibling($.child(details), 2);
					var div_31 = $.child(div_30);
					var div_32 = $.child(div_31);
					var select_3 = $.sibling($.child(div_32), 2);
					var option_4 = $.child(select_3);

					option_4.value = option_4.__value = '';

					var node_11 = $.sibling(option_4);

					$.each(node_11, 17, () => store.data.nodes, (nd) => nd.id, ($$anchor, nd) => {
						var option_5 = root_5();
						var text_13 = $.child(option_5);

						$.reset(option_5);

						var option_5_value = {};

						$.template_effect(() => {
							$.set_text(text_13, `${$.get(nd).name ?? ''} (${$.get(nd).container_subnet ?? ''})`);

							if (option_5_value !== (option_5_value = $.get(nd).id)) {
								option_5.value = (option_5.__value = $.get(nd).id) ?? '';
							}
						});

						$.append($$anchor, option_5);
					});

					$.reset(select_3);
					$.reset(div_32);
					$.reset(div_31);

					var div_33 = $.sibling(div_31, 2);
					var div_34 = $.child(div_33);
					var input_7 = $.sibling($.child(div_34), 2);

					$.remove_input_defaults(input_7);
					$.reset(div_34);
					$.reset(div_33);
					$.reset(div_30);
					$.reset(details);
					$.bind_select_value(select_3, () => $.get(cCustomNode), ($$value) => $.set(cCustomNode, $$value));
					$.bind_value(input_7, () => $.get(cCustomIp), ($$value) => $.set(cCustomIp, $$value));
					$.bind_property('open', 'toggle', details, ($$value) => $.set(showAdvanced, $$value), () => $.get(showAdvanced));
					$.append($$anchor, details);
				};

				var d_4 = $.derived(() => isAdmin());

				$.if(node_10, ($$render) => {
					if ($.get(d_4)) $$render(consequent_9);
				});
			}

			var div_35 = $.sibling(node_10, 2);
			var button_11 = $.child(div_35);

			$.next(2);
			$.reset(div_35);
			$.reset(div_7);
			$.reset(form);

			$.template_effect(() => {
				classes_1 = $.set_class(label, 1, 'as-plan-radio', null, classes_1, { 'as-plan-radio-active': $.get(createMode) === 'plan' });
				$.set_checked(input_2, $.get(createMode) === 'plan');
				classes_2 = $.set_class(label_1, 1, 'as-plan-radio', null, classes_2, { 'as-plan-radio-active': $.get(createMode) === 'flexible' });
				$.set_checked(input_3, $.get(createMode) === 'flexible');
			});

			$.event('submit', form, submitCreate);
			$.bind_value(input_1, () => $.get(cName), ($$value) => $.set(cName, $$value));
			$.bind_select_value(select, () => $.get(cCluster), ($$value) => $.set(cCluster, $$value));

			$.delegated('change', input_2, () => {
				$.set(createMode, 'plan');
			});

			$.delegated('change', input_3, () => {
				$.set(createMode, 'flexible');
			});

			$.delegated('click', button_11, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	var node_12 = $.sibling(node_2, 2);

	{
		let $0 = $.derived(() => Boolean($.get(resizeTarget)));

		let $1 = $.derived(() => $.get(resizeTarget)
			? `Online Resize — ${$.get(resizeTarget).name}`
			: 'Online Resize');

		Dialog(node_12, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},

			onclose: () => {
				$.set(resizeTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var fragment_4 = $.comment();
				var node_13 = $.first_child(fragment_4);

				{
					var consequent_10 = ($$anchor) => {
						var form_1 = root_16();
						var div_36 = $.child(form_1);
						var div_37 = $.child(div_36);
						var input_8 = $.sibling($.child(div_37));

						$.remove_input_defaults(input_8);
						$.reset(div_37);

						var div_38 = $.sibling(div_37, 2);
						var input_9 = $.sibling($.child(div_38));

						$.remove_input_defaults(input_9);
						$.reset(div_38);

						var div_39 = $.sibling(div_38, 2);
						var button_12 = $.child(div_39);

						$.next(2);
						$.reset(div_39);
						$.reset(div_36);
						$.reset(form_1);
						$.template_effect(() => $.set_attribute(input_9, 'min', $.get(resizeTarget).disk_gb));
						$.event('submit', form_1, submitResize);
						$.bind_value(input_8, () => $.get(rRam), ($$value) => $.set(rRam, $$value));
						$.bind_value(input_9, () => $.get(rDisk), ($$value) => $.set(rDisk, $$value));

						$.delegated('click', button_12, () => {
							$.set(resizeTarget, null);
						});

						$.append($$anchor, form_1);
					};

					$.if(node_13, ($$render) => {
						if ($.get(resizeTarget)) $$render(consequent_10);
					});
				}

				$.append($$anchor, fragment_4);
			},
			$$slots: { default: true }
		});
	}

	var node_14 = $.sibling(node_12, 2);

	{
		let $0 = $.derived(() => Boolean($.get(cloneTarget)));
		let $1 = $.derived(() => $.get(cloneTarget) ? `Clone — ${$.get(cloneTarget).name}` : 'Clone Server');

		Dialog(node_14, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},

			onclose: () => {
				$.set(cloneTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form_2 = root_17();
				var div_40 = $.child(form_2);
				var div_41 = $.child(div_40);
				var input_10 = $.sibling($.child(div_41));

				$.remove_input_defaults(input_10);
				$.reset(div_41);

				var div_42 = $.sibling(div_41, 2);
				var button_13 = $.child(div_42);

				$.next(2);
				$.reset(div_42);
				$.reset(div_40);
				$.reset(form_2);
				$.event('submit', form_2, submitClone);
				$.bind_value(input_10, () => $.get(cloneName), ($$value) => $.set(cloneName, $$value));

				$.delegated('click', button_13, () => {
					$.set(cloneTarget, null);
				});

				$.append($$anchor, form_2);
			},
			$$slots: { default: true }
		});
	}

	var node_15 = $.sibling(node_14, 2);

	{
		let $0 = $.derived(() => Boolean($.get(monitorTarget)));

		let $1 = $.derived(() => $.get(monitorTarget)
			? `Auto-Recovery Monitor — ${$.get(monitorTarget).name}`
			: 'Auto-Recovery Monitor');

		Dialog(node_15, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},
			description: 'Automatically reboots the server if its HTTP/TCP endpoint goes offline. Pauses automatically on manual stop.',
			onclose: () => {
				$.set(monitorTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form_3 = root_18();
				var div_43 = $.child(form_3);
				var label_2 = $.child(div_43);
				var input_11 = $.child(label_2);

				$.remove_input_defaults(input_11);
				$.next(2);
				$.reset(label_2);

				var div_44 = $.sibling(label_2, 2);
				var div_45 = $.child(div_44);
				var div_46 = $.child(div_45);
				var input_12 = $.sibling($.child(div_46));

				$.remove_input_defaults(input_12);
				$.reset(div_46);
				$.reset(div_45);

				var div_47 = $.sibling(div_45, 2);
				var div_48 = $.child(div_47);
				var input_13 = $.sibling($.child(div_48));

				$.remove_input_defaults(input_13);
				$.reset(div_48);
				$.reset(div_47);
				$.reset(div_44);

				var div_49 = $.sibling(div_44, 2);
				var div_50 = $.child(div_49);
				var div_51 = $.child(div_50);
				var input_14 = $.sibling($.child(div_51));

				$.remove_input_defaults(input_14);
				$.reset(div_51);
				$.reset(div_50);

				var div_52 = $.sibling(div_50, 2);
				var div_53 = $.child(div_52);
				var input_15 = $.sibling($.child(div_53));

				$.remove_input_defaults(input_15);
				$.reset(div_53);
				$.reset(div_52);
				$.reset(div_49);

				var div_54 = $.sibling(div_49, 2);
				var button_14 = $.child(div_54);

				$.next(2);
				$.reset(div_54);
				$.reset(div_43);
				$.reset(form_3);
				$.event('submit', form_3, saveMonitor);
				$.bind_checked(input_11, () => $.get(mEnabled), ($$value) => $.set(mEnabled, $$value));
				$.bind_value(input_12, () => $.get(mPort), ($$value) => $.set(mPort, $$value));
				$.bind_value(input_13, () => $.get(mPath), ($$value) => $.set(mPath, $$value));
				$.bind_value(input_14, () => $.get(mMaxReboots), ($$value) => $.set(mMaxReboots, $$value));
				$.bind_value(input_15, () => $.get(mWindow), ($$value) => $.set(mWindow, $$value));

				$.delegated('click', button_14, () => {
					$.set(monitorTarget, null);
				});

				$.append($$anchor, form_3);
			},
			$$slots: { default: true }
		});
	}

	var node_16 = $.sibling(node_15, 2);

	{
		let $0 = $.derived(() => Boolean($.get(statsTarget)));

		let $1 = $.derived(() => $.get(statsTarget)
			? `Live Stats — ${$.get(statsTarget).name}`
			: 'Live Stats');

		Dialog(node_16, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},

			onclose: () => {
				$.set(statsTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var fragment_5 = root_19();
				var pre = $.first_child(fragment_5);
				var text_14 = $.child(pre, true);

				$.reset(pre);

				var div_55 = $.sibling(pre, 2);
				var button_15 = $.child(div_55);

				$.reset(div_55);

				$.template_effect(($0) => $.set_text(text_14, $0), [
					() => $.get(statsData)
						? JSON.stringify($.get(statsData), null, 2)
						: 'Loading…'
				]);

				$.delegated('click', button_15, () => {
					$.set(statsTarget, null);
				});

				$.append($$anchor, fragment_5);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => $.set_text(text, `Active Servers (${$.get(projectContainers).length ?? ''})`));
	$.bind_value(input, () => $.get(srvSearch), ($$value) => $.set(srvSearch, $$value));
	$.delegated('click', button, openCreateModal);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'change']);
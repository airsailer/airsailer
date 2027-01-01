import * as $ from 'svelte/internal/client';

import {
	store,
	api,
	notify,
	openConfirm,
	loadTab,
	fmtRam,
	fmtStorage,
	pctOf,
	pctBadgeClass,
	copyText
} from "/components/store.js";

import { on_menu_toggle, menu_keydown } from "/components/ui/Place.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<option> </option>`);
var root_1 = $.from_html(`<div class="alert alert-destructive" role="alert"><div class="alert-title"> </div> <div class="alert-description"> </div></div>`);
var root_2 = $.from_html(`<span class="badge badge-outline">Cordoned</span>`);
var root_3 = $.from_html(`<div><strong>Public IPv4:</strong> <span class="as-mono"> </span></div>`);
var root_4 = $.from_html(`<div><strong>Public IPv6:</strong> <span class="as-mono"> </span></div>`);
var root_5 = $.from_html(`<div><strong>Private IP:</strong> <span class="as-mono"> </span></div>`);
var root_6 = $.from_html(`<tr><td><div class="cluster" style="--cluster-gap: 0.5rem; align-items: center"><span></span> <span style="font-weight: 500"> </span> <!></div></td><td class="as-mono"> </td><td class="as-mono"> </td><td class="as-mono"> </td><td class="as-mono"> </td><td><button class="button button-ghost button-icon button-sm" type="button">⋯</button> <div popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end" style="min-width: 15rem; padding: 0.5rem"><div class="stack" style="--stack-gap: 0.375rem; padding: 0.25rem 0.375rem; font-size: var(--text-xs)"><div><strong>Status:</strong> </div> <div><strong>LXCFS:</strong> </div> <div><strong>Thin-Pool Alert:</strong> </div> <!> <!> <!></div> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem">Edit Region &amp; Storage Tiers</button> <button class="menu-item" type="button" role="menuitem"> </button> <button class="menu-item" type="button" role="menuitem" data-variant="destructive">Revoke Node Certificate</button></div></td></tr>`);
var root_7 = $.from_html(`<tr><td colspan="6" class="as-muted">No compute nodes registered yet. Click "+ Join Node" to add one.</td></tr>`);
var root_8 = $.from_html(`<tr><td class="as-mono" style="font-weight: 600"> </td><td> </td><td class="as-muted"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono"> </td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_9 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title">Cluster Root CA</div> <div class="card-description">Pinned SHA-256 certificate authority used for zero-TOFU mTLS across all nodes and Tether devices.</div> <div class="card-action"><button class="button button-outline button-sm" type="button">Copy SHA-256</button></div></div> <div class="card-content"><code class="as-code-block"> </code></div></div>`);
var root_10 = $.from_html(`<tr><td style="font-weight: 500"> </td><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono"> </td><td class="as-mono"> </td><td><button class="button button-destructive button-sm" type="button">Revoke</button></td></tr>`);
var root_11 = $.from_html(`<div class="card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Active single-use IP-whitelisted enrollment tickets on port 9444. Revoking a pending ticket never affects already-joined nodes.</div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Node</th><th>Expected IP</th><th>Mode</th><th>Subnet</th><th>Expires</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div>`);
var root_12 = $.from_html(`<tr style="opacity: 0.75"><td> </td><td class="as-mono"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono"> </td><td><span> </span></td></tr>`);
var root_13 = $.from_html(`<details class="card" style="padding: 1rem"><summary style="cursor: pointer; font-weight: 500; font-size: var(--text-sm)"> </summary> <div class="table-wrap" style="margin-top: 0.75rem"><table class="table"><thead><tr><th>Node</th><th>Expected IP</th><th>Mode</th><th>Subnet</th><th>Status</th></tr></thead><tbody></tbody></table></div></details>`);
var root_14 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><div class="alert"><div class="alert-title">Run on the new server:</div></div> <pre class="as-pre"> </pre> <div class="dialog-footer"><button class="button button-outline" type="button">Copy Command</button> <button class="button" type="button">Done</button></div></div>`);
var root_15 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="jn_name">Node Name</label><input class="input" id="jn_name" placeholder="wing5" required=""/></div> <div class="field"><label class="label" for="jn_ip">Expected Source IP</label><input class="input as-mono" id="jn_ip" placeholder="203.0.113.50" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="jn_mode">Network Mode</label> <select class="select" id="jn_mode"><option>WireGuard Mesh</option><option>Dedicated Private LAN</option></select></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="jn_ttl">TTL (seconds, 60–900)</label><input class="input" id="jn_ttl" type="number" min="60" max="900"/></div></div></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Issue Join Ticket</button></div></div></form>`);
var root_16 = $.from_html(`<label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Region Enabled (visible to customers)</span></label>`);
var root_17 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="cl_code">Region Code</label><input class="input as-mono" id="cl_code" placeholder="iad1" required=""/></div> <div class="field"><label class="label" for="cl_name">Display Name</label><input class="input" id="cl_name" placeholder="US East — Ashburn 1" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="cl_co">Country</label><input class="input" id="cl_co" placeholder="US"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cl_ci">City</label><input class="input" id="cl_ci" placeholder="Ashburn"/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="cl_wg">WireGuard CIDR</label><input class="input as-mono" id="cl_wg" required=""/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="cl_ct">Container CIDR</label><input class="input as-mono" id="cl_ct" required=""/></div></div></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit"> </button></div></div></form>`);
var root_18 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="en_cls">Region</label> <select class="select" id="en_cls"></select></div> <div class="field"><label class="label" for="en_tr">Storage Tiers</label> <select class="select" id="en_tr"><option>Fast SSD / NVMe Only</option><option>Budget HDD Only</option><option>Both SSD &amp; HDD</option></select></div> <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Cordoned (pause new placements on this node)</span></label> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Changes</button></div></div></form>`);
var root_19 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Nodes &amp; Telemetry</h1> <p class="as-page-desc">Monitor cluster hardware capacity, manage regions, and enroll or revoke bare-metal compute hosts.</p></div> <div class="cluster" style="--cluster-gap: 0.5rem; align-items: center"><select class="select" id="cls_filter" style="width: auto; min-width: 12rem" aria-label="Filter by region"><option> </option><!></select> <button class="button button-outline button-sm" type="button">+ New Region</button> <button class="button button-sm" type="button">+ Join Node</button></div></header> <div class="stack" style="--stack-gap: 1rem"><!> <div class="section" style="--gap: 1rem"><div class="col col-1-4"><div class="card"><div class="card-header"><div class="card-description">Cluster CPU</div> <div class="card-title as-mono"> </div> <div class="card-action"><span> </span></div></div> <div class="card-content"><progress class="progress" max="100"></progress></div></div></div> <div class="col col-1-4"><div class="card"><div class="card-header"><div class="card-description">Cluster Memory</div> <div class="card-title as-mono"> </div> <div class="card-action"><span> </span></div></div> <div class="card-content"><progress class="progress" max="100"></progress></div></div></div> <div class="col col-1-4"><div class="card"><div class="card-header"><div class="card-description">Thin-Pool Storage</div> <div class="card-title as-mono"> </div> <div class="card-action"><span> </span></div></div> <div class="card-content"><progress class="progress" max="100"></progress></div></div></div> <div class="col col-1-4"><div class="card"><div class="card-header"><div class="card-description">Nodes Online</div> <div class="card-title as-mono"> </div> <div class="card-action"><span class="badge badge-secondary"> </span></div></div> <div class="card-content"><progress class="progress" max="100"></progress></div></div></div></div> <div class="card"><div class="card-header"><div class="card-title">Cluster Nodes</div> <div class="card-description">Real-time hardware telemetry, thin-pool health, and maintenance controls</div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Node</th><th>Subnet</th><th>CPU</th><th>Memory</th><th>Storage</th><th>Details</th></tr></thead><tbody></tbody></table></div></div></div> <div class="card"><div class="card-header"><div class="card-title">Regions</div> <div class="card-description">Named clusters exposed to customers when provisioning Cloud Servers.</div> <div class="card-action"><button class="button button-outline button-sm" type="button">+ New Region</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Code</th><th>Display Name</th><th>Location</th><th>Networks</th><th>Nodes</th><th>Status</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!> <!></div> <!> <!> <!>`, 1);

export default function NodesView($$anchor, $$props) {
	$.push($$props, true);

	let showJoinModal = $.state(false);
	let showClusterModal = $.state(false);
	let editingClusterId = $.state('');
	let joinName = $.state('');
	let joinIp = $.state('');
	let joinMode = $.state('wireguard');
	let joinTtl = $.state(300);
	let joinResult = $.state(null);
	let clsCode = $.state('');
	let clsName = $.state('');
	let clsCountry = $.state('');
	let clsCity = $.state('');
	let clsWgCidr = $.state('100.64.0.0/16');
	let clsCtCidr = $.state('10.100.0.0/16');
	let clsEnabled = $.state(true);
	let editNodeTarget = $.state(null);
	let editNodeCluster = $.state('');
	let editNodeTiers = $.state('ssd');
	let editNodeCordoned = $.state(false);
	let pendingTickets = $.derived(() => store.data.tickets.filter((t) => t.status === 'pending'));
	let historyTickets = $.derived(() => store.data.tickets.filter((t) => t.status !== 'pending'));

	let filteredTel = $.derived(() => store.data.activeClusterId
		? store.data.telemetry.filter((t) => {
			const nd = store.data.nodes.find((x) => x.id === t.node_id);

			return (nd?.cluster_id || 'cls_hil1') === store.data.activeClusterId;
		})
		: store.data.telemetry);

	let totCores = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.total_cores || 0), 0));
	let usedCores = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.used_cores || 0), 0));
	let totRam = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.total_ram_mb || 0), 0));
	let usedRam = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.used_ram_mb || 0), 0));
	let totStor = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.total_storage_gb || 0), 0));
	let usedStor = $.derived(() => $.get(filteredTel).reduce((a, n) => a + (n.used_storage_gb || 0), 0));
	let onlineCnt = $.derived(() => $.get(filteredTel).filter((n) => n.status === 'online').length);
	let cpuPct = $.derived(() => pctOf($.get(usedCores), $.get(totCores)));
	let ramPct = $.derived(() => pctOf($.get(usedRam), $.get(totRam)));
	let storPct = $.derived(() => pctOf($.get(usedStor), $.get(totStor)));
	let onlinePct = $.derived(() => pctOf($.get(onlineCnt), $.get(filteredTel).length));
	let attentionNodes = $.derived(() => $.get(filteredTel).filter((n) => n.status !== 'online' || !n.lxcfs_healthy || n.thinpool_alert === 'warning' || n.thinpool_alert === 'critical' || pctOf(n.used_ram_mb, n.total_ram_mb) >= 85));

	async function submitJoinTicket(e) {
		e.preventDefault();

		try {
			$.set(
				joinResult,
				await api('POST', '/api/v1/nodes/join-tickets', {
					node_name: $.get(joinName).trim(),
					expected_ip: $.get(joinIp).trim(),
					network_mode: $.get(joinMode),
					ttl_seconds: Number($.get(joinTtl)) || 300
				}),
				true
			);

			notify(`Join ticket issued for '${$.get(joinName)}'`);
			await loadTab('nodes');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function openNewCluster() {
		$.set(editingClusterId, '');
		$.set(clsCode, '');
		$.set(clsName, '');
		$.set(clsCountry, '');
		$.set(clsCity, '');
		$.set(clsWgCidr, '100.64.0.0/16');
		$.set(clsCtCidr, '10.100.0.0/16');
		$.set(clsEnabled, true);
		$.set(showClusterModal, true);
	}

	function openEditCluster(c) {
		$.set(editingClusterId, c.id, true);
		$.set(clsCode, c.code || '', true);
		$.set(clsName, c.display_name || '', true);
		$.set(clsCountry, c.country || '', true);
		$.set(clsCity, c.city || '', true);
		$.set(clsWgCidr, c.wg_cidr || '100.64.0.0/16', true);
		$.set(clsCtCidr, c.container_cidr || '10.100.0.0/16', true);
		$.set(clsEnabled, c.enabled !== false);
		$.set(showClusterModal, true);
	}

	async function submitCluster(e) {
		e.preventDefault();

		const payload = {
			code: $.get(clsCode).trim(),
			display_name: $.get(clsName).trim(),
			country: $.get(clsCountry).trim(),
			city: $.get(clsCity).trim(),
			wg_cidr: $.get(clsWgCidr).trim() || '100.64.0.0/16',
			container_cidr: $.get(clsCtCidr).trim() || '10.100.0.0/16',
			enabled: Boolean($.get(clsEnabled))
		};

		try {
			if ($.get(editingClusterId)) {
				await api('PATCH', `/api/v1/clusters/${encodeURIComponent($.get(editingClusterId))}`, payload);
				notify(`Region '${payload.display_name}' updated`);
			} else {
				await api('POST', '/api/v1/clusters', payload);
				notify('Region created');
			}

			$.set(showClusterModal, false);
			$.set(editingClusterId, '');
			await loadTab('nodes', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteCluster(c) {
		openConfirm(`Delete region '${c.code} — ${c.display_name}'?`, 'Regions with assigned compute nodes cannot be deleted until nodes are moved.', 'Delete Region', async () => {
			try {
				await api('DELETE', `/api/v1/clusters/${encodeURIComponent(c.id)}`);

				if (store.data.activeClusterId === c.id) store.data.activeClusterId = '';

				notify(`Region '${c.code}' deleted`);
				await loadTab('nodes', true);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	function openEditNode(n, nd) {
		$.set(editNodeTarget, n, true);
		$.set(editNodeCluster, nd?.cluster_id || store.data.clusters[0]?.id || 'cls_hil1', true);
		$.set(editNodeTiers, nd?.storage_tiers || 'ssd', true);
		$.set(editNodeCordoned, Boolean(nd?.cordoned), true);
	}

	async function submitEditNode(e) {
		e.preventDefault();

		if (!$.get(editNodeTarget)) return;

		try {
			await api('POST', `/api/v1/nodes/${encodeURIComponent($.get(editNodeTarget).node_id)}/cordon`, {
				cluster_id: $.get(editNodeCluster),
				storage_tiers: $.get(editNodeTiers),
				cordoned: Boolean($.get(editNodeCordoned))
			});

			$.set(editNodeTarget, null);
			notify('Node placement attributes updated');
			await loadTab('nodes', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	function fmtRemaining(expMs) {
		const sec = Math.max(0, Math.round((Number(expMs || 0) - Date.now()) / 1000));

		if (sec <= 0) return 'expired';

		return sec >= 60 ? `${Math.floor(sec / 60)}m ${sec % 60}s` : `${sec}s`;
	}

	async function toggleCordon(n, currentlyCordoned) {
		const next = !currentlyCordoned;

		try {
			await api('POST', `/api/v1/nodes/${encodeURIComponent(n.node_id)}/cordon`, { cordoned: next });

			notify(next
				? `Node '${n.name}' cordoned`
				: `Node '${n.name}' uncordoned`);

			await loadTab('nodes');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function revokeNodeCert(n) {
		openConfirm(`Revoke certificate for '${n.name}'?`, 'This immediately cuts off mTLS control-plane communication with this host until it is re-joined.', 'Revoke Certificate', async () => {
			try {
				await api('POST', `/api/v1/nodes/${encodeURIComponent(n.node_id)}/revoke-cert`);
				notify(`Certificate revoked for '${n.name}'`);
				await loadTab('nodes');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	function revokeTicket(t) {
		openConfirm(`Revoke join ticket for '${t.node_name}'?`, 'The single-use token and its temporary firewall whitelist will be immediately removed.', 'Revoke Ticket', async () => {
			try {
				await api('DELETE', `/api/v1/nodes/join-tickets/${encodeURIComponent(t.id)}`);
				notify('Join ticket revoked');
				await loadTab('nodes');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_19();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var select = $.child(div);
	var option = $.child(select);
	var text = $.child(option);

	$.reset(option);
	option.value = option.__value = '';

	var node = $.sibling(option);

	$.each(node, 17, () => store.data.clusters, (c) => c.id, ($$anchor, c) => {
		var option_1 = root();
		var text_1 = $.child(option_1);

		$.reset(option_1);

		var option_1_value = {};

		$.template_effect(() => {
			$.set_text(text_1, `${$.get(c).code ?? ''} — ${$.get(c).display_name ?? ''}`);

			if (option_1_value !== (option_1_value = $.get(c).id)) {
				option_1.value = (option_1.__value = $.get(c).id) ?? '';
			}
		});

		$.append($$anchor, option_1);
	});

	$.reset(select);

	var button = $.sibling(select, 2);
	var button_1 = $.sibling(button, 2);

	$.reset(div);
	$.reset(header);

	var div_1 = $.sibling(header, 2);
	var node_1 = $.child(div_1);

	{
		var consequent = ($$anchor) => {
			var div_2 = root_1();
			var div_3 = $.child(div_2);
			var text_2 = $.child(div_3);

			$.reset(div_3);

			var div_4 = $.sibling(div_3, 2);
			var text_3 = $.child(div_4, true);

			$.reset(div_4);
			$.reset(div_2);

			$.template_effect(
				($0) => {
					$.set_text(text_2, `Needs Attention (${$.get(attentionNodes).length ?? ''} ${$.get(attentionNodes).length === 1 ? 'node' : 'nodes'})`);
					$.set_text(text_3, $0);
				},
				[
					() => $.get(attentionNodes).map((n) => `${n.name} (${n.status !== 'online'
						? n.status
						: !n.lxcfs_healthy
							? 'LXCFS unhealthy'
							: n.thinpool_alert !== 'ok' ? 'thinpool ' + n.thinpool_alert : 'high RAM'})`).join(', ')
				]
			);

			$.append($$anchor, div_2);
		};

		$.if(node_1, ($$render) => {
			if ($.get(attentionNodes).length > 0) $$render(consequent);
		});
	}

	var div_5 = $.sibling(node_1, 2);
	var div_6 = $.child(div_5);
	var div_7 = $.child(div_6);
	var div_8 = $.child(div_7);
	var div_9 = $.sibling($.child(div_8), 2);
	var text_4 = $.child(div_9);

	$.reset(div_9);

	var div_10 = $.sibling(div_9, 2);
	var span = $.child(div_10);
	var text_5 = $.child(span);

	$.reset(span);
	$.reset(div_10);
	$.reset(div_8);

	var div_11 = $.sibling(div_8, 2);
	var progress = $.child(div_11);

	$.reset(div_11);
	$.reset(div_7);
	$.reset(div_6);

	var div_12 = $.sibling(div_6, 2);
	var div_13 = $.child(div_12);
	var div_14 = $.child(div_13);
	var div_15 = $.sibling($.child(div_14), 2);
	var text_6 = $.child(div_15);

	$.reset(div_15);

	var div_16 = $.sibling(div_15, 2);
	var span_1 = $.child(div_16);
	var text_7 = $.child(span_1);

	$.reset(span_1);
	$.reset(div_16);
	$.reset(div_14);

	var div_17 = $.sibling(div_14, 2);
	var progress_1 = $.child(div_17);

	$.reset(div_17);
	$.reset(div_13);
	$.reset(div_12);

	var div_18 = $.sibling(div_12, 2);
	var div_19 = $.child(div_18);
	var div_20 = $.child(div_19);
	var div_21 = $.sibling($.child(div_20), 2);
	var text_8 = $.child(div_21);

	$.reset(div_21);

	var div_22 = $.sibling(div_21, 2);
	var span_2 = $.child(div_22);
	var text_9 = $.child(span_2);

	$.reset(span_2);
	$.reset(div_22);
	$.reset(div_20);

	var div_23 = $.sibling(div_20, 2);
	var progress_2 = $.child(div_23);

	$.reset(div_23);
	$.reset(div_19);
	$.reset(div_18);

	var div_24 = $.sibling(div_18, 2);
	var div_25 = $.child(div_24);
	var div_26 = $.child(div_25);
	var div_27 = $.sibling($.child(div_26), 2);
	var text_10 = $.child(div_27);

	$.reset(div_27);

	var div_28 = $.sibling(div_27, 2);
	var span_3 = $.child(div_28);
	var text_11 = $.child(span_3);

	$.reset(span_3);
	$.reset(div_28);
	$.reset(div_26);

	var div_29 = $.sibling(div_26, 2);
	var progress_3 = $.child(div_29);

	$.reset(div_29);
	$.reset(div_25);
	$.reset(div_24);
	$.reset(div_5);

	var div_30 = $.sibling(div_5, 2);
	var div_31 = $.sibling($.child(div_30), 2);
	var div_32 = $.child(div_31);
	var table = $.child(div_32);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(filteredTel),
		(n) => n.node_id,
		($$anchor, n) => {
			const nd = $.derived(() => store.data.nodes.find((x) => x.id === $.get(n).node_id));
			var tr = root_6();
			var td = $.child(tr);
			var div_33 = $.child(td);
			var span_4 = $.child(div_33);
			var span_5 = $.sibling(span_4, 2);
			var text_12 = $.child(span_5, true);

			$.reset(span_5);

			var node_2 = $.sibling(span_5, 2);

			{
				var consequent_1 = ($$anchor) => {
					var span_6 = root_2();

					$.append($$anchor, span_6);
				};

				$.if(node_2, ($$render) => {
					if ($.get(nd)?.cordoned) $$render(consequent_1);
				});
			}

			$.reset(div_33);
			$.reset(td);

			var td_1 = $.sibling(td);
			var text_13 = $.child(td_1, true);

			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_14 = $.child(td_2);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_15 = $.child(td_3);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var text_16 = $.child(td_4);

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var button_2 = $.child(td_5);
			var div_34 = $.sibling(button_2, 2);
			var div_35 = $.child(div_34);
			var div_36 = $.child(div_35);
			var text_17 = $.sibling($.child(div_36));

			$.reset(div_36);

			var div_37 = $.sibling(div_36, 2);
			var text_18 = $.sibling($.child(div_37));

			$.reset(div_37);

			var div_38 = $.sibling(div_37, 2);
			var text_19 = $.sibling($.child(div_38));

			$.reset(div_38);

			var node_3 = $.sibling(div_38, 2);

			{
				var consequent_2 = ($$anchor) => {
					var div_39 = root_3();
					var span_7 = $.sibling($.child(div_39), 2);
					var text_20 = $.child(span_7, true);

					$.reset(span_7);
					$.reset(div_39);
					$.template_effect(() => $.set_text(text_20, $.get(nd).public_ip));
					$.append($$anchor, div_39);
				};

				$.if(node_3, ($$render) => {
					if ($.get(nd)?.public_ip) $$render(consequent_2);
				});
			}

			var node_4 = $.sibling(node_3, 2);

			{
				var consequent_3 = ($$anchor) => {
					var div_40 = root_4();
					var span_8 = $.sibling($.child(div_40), 2);
					var text_21 = $.child(span_8, true);

					$.reset(span_8);
					$.reset(div_40);
					$.template_effect(() => $.set_text(text_21, $.get(nd).public_ipv6));
					$.append($$anchor, div_40);
				};

				$.if(node_4, ($$render) => {
					if ($.get(nd)?.public_ipv6) $$render(consequent_3);
				});
			}

			var node_5 = $.sibling(node_4, 2);

			{
				var consequent_4 = ($$anchor) => {
					var div_41 = root_5();
					var span_9 = $.sibling($.child(div_41), 2);
					var text_22 = $.child(span_9, true);

					$.reset(span_9);
					$.reset(div_41);
					$.template_effect(() => $.set_text(text_22, $.get(nd).private_ip));
					$.append($$anchor, div_41);
				};

				$.if(node_5, ($$render) => {
					if ($.get(nd)?.private_ip) $$render(consequent_4);
				});
			}

			$.reset(div_35);

			var button_3 = $.sibling(div_35, 4);
			var button_4 = $.sibling(button_3, 2);
			var text_23 = $.child(button_4, true);

			$.reset(button_4);

			var button_5 = $.sibling(button_4, 2);

			$.reset(div_34);
			$.reset(td_5);
			$.reset(tr);

			$.template_effect(
				($0, $1, $2, $3, $4) => {
					$.set_class(span_4, 1, `as-dot ${$.get(n).status === 'online' ? 'as-dot-ok' : 'as-dot-bad'}`);
					$.set_attribute(span_4, 'title', $.get(n).status);
					$.set_text(text_12, $.get(n).name);
					$.set_text(text_13, $.get(nd)?.container_subnet || '—');
					$.set_text(text_14, `${($.get(n).used_cores || 0) ?? ''} / ${($.get(n).total_cores || 0) ?? ''}`);
					$.set_text(text_15, `${$0 ?? ''} / ${$1 ?? ''}`);
					$.set_text(text_16, `${$2 ?? ''} / ${$3 ?? ''}`);
					$.set_attribute(button_2, 'popovertarget', `node-pop-${$.get(n).node_id}`);
					$.set_attribute(button_2, 'aria-label', `Details for ${$.get(n).name}`);
					$.set_attribute(div_34, 'id', `node-pop-${$.get(n).node_id}`);
					$.set_text(text_17, ` ${$.get(n).status ?? ''}`);
					$.set_text(text_18, ` ${$.get(n).lxcfs_healthy ? 'Healthy' : 'Unhealthy'}`);
					$.set_text(text_19, ` ${($.get(n).thinpool_alert || 'ok') ?? ''} (${$4 ?? ''}%)`);
					$.set_text(text_23, $.get(nd)?.cordoned ? 'Uncordon Node' : 'Cordon (Drain) Node');
				},
				[
					() => fmtRam($.get(n).used_ram_mb),
					() => fmtRam($.get(n).total_ram_mb),
					() => fmtStorage($.get(n).used_storage_gb),
					() => fmtStorage($.get(n).total_storage_gb),
					() => Number($.get(n).thinpool_data_percent || 0).toFixed(1)
				]
			);

			$.event('toggle', div_34, function (...$$args) {
				on_menu_toggle?.apply(this, $$args);
			});

			$.delegated('keydown', div_34, function (...$$args) {
				menu_keydown?.apply(this, $$args);
			});

			$.delegated('click', button_3, () => openEditNode($.get(n), $.get(nd)));
			$.delegated('click', button_4, () => toggleCordon($.get(n), Boolean($.get(nd)?.cordoned)));
			$.delegated('click', button_5, () => revokeNodeCert($.get(n)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_7();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_32);
	$.reset(div_31);
	$.reset(div_30);

	var div_42 = $.sibling(div_30, 2);
	var div_43 = $.child(div_42);
	var div_44 = $.sibling($.child(div_43), 4);
	var button_6 = $.child(div_44);

	$.reset(div_44);
	$.reset(div_43);

	var div_45 = $.sibling(div_43, 2);
	var div_46 = $.child(div_45);
	var table_1 = $.child(div_46);
	var tbody_1 = $.sibling($.child(table_1));

	$.each(tbody_1, 21, () => store.data.clusters, (c) => c.id, ($$anchor, c) => {
		const cnt = $.derived(() => store.data.nodes.filter((nd) => (nd.cluster_id || 'cls_hil1') === $.get(c).id).length);
		var tr_2 = root_8();
		var td_6 = $.child(tr_2);
		var text_24 = $.child(td_6, true);

		$.reset(td_6);

		var td_7 = $.sibling(td_6);
		var text_25 = $.child(td_7, true);

		$.reset(td_7);

		var td_8 = $.sibling(td_7);
		var text_26 = $.child(td_8, true);

		$.reset(td_8);

		var td_9 = $.sibling(td_8);
		var text_27 = $.child(td_9, true);

		$.reset(td_9);

		var td_10 = $.sibling(td_9);
		var text_28 = $.child(td_10, true);

		$.reset(td_10);

		var td_11 = $.sibling(td_10);
		var span_10 = $.child(td_11);
		var text_29 = $.child(span_10, true);

		$.reset(span_10);
		$.reset(td_11);

		var td_12 = $.sibling(td_11);
		var div_47 = $.child(td_12);
		var button_7 = $.child(div_47);
		var button_8 = $.sibling(button_7, 2);

		$.reset(div_47);
		$.reset(td_12);
		$.reset(tr_2);

		$.template_effect(
			($0) => {
				$.set_text(text_24, $.get(c).code);
				$.set_text(text_25, $.get(c).display_name);
				$.set_text(text_26, $0);
				$.set_text(text_27, $.get(c).container_cidr);
				$.set_text(text_28, $.get(cnt));
				$.set_class(span_10, 1, `badge ${$.get(c).enabled ? 'badge-secondary' : 'badge-outline'}`);
				$.set_text(text_29, $.get(c).enabled ? 'Enabled' : 'Disabled');
				button_8.disabled = $.get(cnt) > 0;
				$.set_attribute(button_8, 'title', $.get(cnt) > 0 ? 'Move nodes out before deleting' : 'Delete region');
			},
			[
				() => [$.get(c).city, $.get(c).country].filter(Boolean).join(', ') || '—'
			]
		);

		$.delegated('click', button_7, () => openEditCluster($.get(c)));
		$.delegated('click', button_8, () => deleteCluster($.get(c)));
		$.append($$anchor, tr_2);
	});

	$.reset(tbody_1);
	$.reset(table_1);
	$.reset(div_46);
	$.reset(div_45);
	$.reset(div_42);

	var node_6 = $.sibling(div_42, 2);

	{
		var consequent_5 = ($$anchor) => {
			var div_48 = root_9();
			var div_49 = $.child(div_48);
			var div_50 = $.sibling($.child(div_49), 4);
			var button_9 = $.child(div_50);

			$.reset(div_50);
			$.reset(div_49);

			var div_51 = $.sibling(div_49, 2);
			var code = $.child(div_51);
			var text_30 = $.child(code, true);

			$.reset(code);
			$.reset(div_51);
			$.reset(div_48);
			$.template_effect(() => $.set_text(text_30, store.data.ca.ca_fingerprint));
			$.delegated('click', button_9, () => copyText(store.data.ca.ca_fingerprint, 'CA fingerprint copied'));
			$.append($$anchor, div_48);
		};

		$.if(node_6, ($$render) => {
			if (store.data.ca?.ca_fingerprint) $$render(consequent_5);
		});
	}

	var node_7 = $.sibling(node_6, 2);

	{
		var consequent_6 = ($$anchor) => {
			var div_52 = root_11();
			var div_53 = $.child(div_52);
			var div_54 = $.child(div_53);
			var text_31 = $.child(div_54);

			$.reset(div_54);
			$.next(2);
			$.reset(div_53);

			var div_55 = $.sibling(div_53, 2);
			var div_56 = $.child(div_55);
			var table_2 = $.child(div_56);
			var tbody_2 = $.sibling($.child(table_2));

			$.each(tbody_2, 21, () => $.get(pendingTickets), (t) => t.id, ($$anchor, t) => {
				var tr_3 = root_10();
				var td_13 = $.child(tr_3);
				var text_32 = $.child(td_13, true);

				$.reset(td_13);

				var td_14 = $.sibling(td_13);
				var text_33 = $.child(td_14, true);

				$.reset(td_14);

				var td_15 = $.sibling(td_14);
				var span_11 = $.child(td_15);
				var text_34 = $.child(span_11, true);

				$.reset(span_11);
				$.reset(td_15);

				var td_16 = $.sibling(td_15);
				var text_35 = $.child(td_16, true);

				$.reset(td_16);

				var td_17 = $.sibling(td_16);
				var text_36 = $.child(td_17, true);

				$.reset(td_17);

				var td_18 = $.sibling(td_17);
				var button_10 = $.child(td_18);

				$.reset(td_18);
				$.reset(tr_3);

				$.template_effect(
					($0) => {
						$.set_text(text_32, $.get(t).node_name);
						$.set_text(text_33, $.get(t).expected_ip);
						$.set_text(text_34, $.get(t).network_mode);
						$.set_text(text_35, $.get(t).allocated_subnet || '—');
						$.set_text(text_36, $0);
					},
					[() => fmtRemaining($.get(t).expires_at)]
				);

				$.delegated('click', button_10, () => revokeTicket($.get(t)));
				$.append($$anchor, tr_3);
			});

			$.reset(tbody_2);
			$.reset(table_2);
			$.reset(div_56);
			$.reset(div_55);
			$.reset(div_52);
			$.template_effect(() => $.set_text(text_31, `Pending Join Tickets (${$.get(pendingTickets).length ?? ''})`));
			$.append($$anchor, div_52);
		};

		$.if(node_7, ($$render) => {
			if ($.get(pendingTickets).length > 0) $$render(consequent_6);
		});
	}

	var node_8 = $.sibling(node_7, 2);

	{
		var consequent_7 = ($$anchor) => {
			var details = root_13();
			var summary = $.child(details);
			var text_37 = $.child(summary);

			$.reset(summary);

			var div_57 = $.sibling(summary, 2);
			var table_3 = $.child(div_57);
			var tbody_3 = $.sibling($.child(table_3));

			$.each(tbody_3, 21, () => $.get(historyTickets), (t) => t.id, ($$anchor, t) => {
				var tr_4 = root_12();
				var td_19 = $.child(tr_4);
				var text_38 = $.child(td_19, true);

				$.reset(td_19);

				var td_20 = $.sibling(td_19);
				var text_39 = $.child(td_20, true);

				$.reset(td_20);

				var td_21 = $.sibling(td_20);
				var span_12 = $.child(td_21);
				var text_40 = $.child(span_12, true);

				$.reset(span_12);
				$.reset(td_21);

				var td_22 = $.sibling(td_21);
				var text_41 = $.child(td_22, true);

				$.reset(td_22);

				var td_23 = $.sibling(td_22);
				var span_13 = $.child(td_23);
				var text_42 = $.child(span_13, true);

				$.reset(span_13);
				$.reset(td_23);
				$.reset(tr_4);

				$.template_effect(() => {
					$.set_text(text_38, $.get(t).node_name);
					$.set_text(text_39, $.get(t).expected_ip);
					$.set_text(text_40, $.get(t).network_mode);
					$.set_text(text_41, $.get(t).allocated_subnet || '—');
					$.set_class(span_13, 1, `badge ${$.get(t).status === 'consumed' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_42, $.get(t).status);
				});

				$.append($$anchor, tr_4);
			});

			$.reset(tbody_3);
			$.reset(table_3);
			$.reset(div_57);
			$.reset(details);
			$.template_effect(() => $.set_text(text_37, `Recent Join Ticket History (${$.get(historyTickets).length ?? ''} consumed / expired / revoked)`));
			$.append($$anchor, details);
		};

		$.if(node_8, ($$render) => {
			if ($.get(historyTickets).length > 0) $$render(consequent_7);
		});
	}

	$.reset(div_1);

	var node_9 = $.sibling(div_1, 2);

	Dialog(node_9, {
		get open() {
			return $.get(showJoinModal);
		},
		title: 'Join Compute Node',
		description: 'Issues an ephemeral single-use IP-whitelisted join ticket on port 9444.',
		onclose: () => {
			$.set(showJoinModal, false);
		},

		children: ($$anchor, $$slotProps) => {
			var fragment_1 = $.comment();
			var node_10 = $.first_child(fragment_1);

			{
				var consequent_8 = ($$anchor) => {
					var div_58 = root_14();
					var pre = $.sibling($.child(div_58), 2);
					var text_43 = $.child(pre, true);

					$.reset(pre);

					var div_59 = $.sibling(pre, 2);
					var button_11 = $.child(div_59);
					var button_12 = $.sibling(button_11, 2);

					$.reset(div_59);
					$.reset(div_58);
					$.template_effect(() => $.set_text(text_43, $.get(joinResult).join_command));
					$.delegated('click', button_11, () => copyText($.get(joinResult).join_command, 'Join command copied'));

					$.delegated('click', button_12, () => {
						$.set(showJoinModal, false);
					});

					$.append($$anchor, div_58);
				};

				var alternate = ($$anchor) => {
					var form = root_15();
					var div_60 = $.child(form);
					var div_61 = $.child(div_60);
					var input = $.sibling($.child(div_61));

					$.remove_input_defaults(input);
					$.reset(div_61);

					var div_62 = $.sibling(div_61, 2);
					var input_1 = $.sibling($.child(div_62));

					$.remove_input_defaults(input_1);
					$.reset(div_62);

					var div_63 = $.sibling(div_62, 2);
					var div_64 = $.child(div_63);
					var div_65 = $.child(div_64);
					var select_1 = $.sibling($.child(div_65), 2);
					var option_2 = $.child(select_1);

					option_2.value = option_2.__value = 'wireguard';

					var option_3 = $.sibling(option_2);

					option_3.value = option_3.__value = 'lan';
					$.reset(select_1);
					$.reset(div_65);
					$.reset(div_64);

					var div_66 = $.sibling(div_64, 2);
					var div_67 = $.child(div_66);
					var input_2 = $.sibling($.child(div_67));

					$.remove_input_defaults(input_2);
					$.reset(div_67);
					$.reset(div_66);
					$.reset(div_63);

					var div_68 = $.sibling(div_63, 2);
					var button_13 = $.child(div_68);

					$.next(2);
					$.reset(div_68);
					$.reset(div_60);
					$.reset(form);
					$.event('submit', form, submitJoinTicket);
					$.bind_value(input, () => $.get(joinName), ($$value) => $.set(joinName, $$value));
					$.bind_value(input_1, () => $.get(joinIp), ($$value) => $.set(joinIp, $$value));
					$.bind_select_value(select_1, () => $.get(joinMode), ($$value) => $.set(joinMode, $$value));
					$.bind_value(input_2, () => $.get(joinTtl), ($$value) => $.set(joinTtl, $$value));

					$.delegated('click', button_13, () => {
						$.set(showJoinModal, false);
					});

					$.append($$anchor, form);
				};

				$.if(node_10, ($$render) => {
					if ($.get(joinResult)) $$render(consequent_8); else $$render(alternate, -1);
				});
			}

			$.append($$anchor, fragment_1);
		},
		$$slots: { default: true }
	});

	var node_11 = $.sibling(node_9, 2);

	{
		let $0 = $.derived(() => $.get(editingClusterId) ? 'Edit Region' : 'New Region / Cluster');

		Dialog(node_11, {
			get open() {
				return $.get(showClusterModal);
			},

			get title() {
				return $.get($0);
			},
			description: 'Configure a named region such as hil1, iad1, or fra1.',
			onclose: () => {
				$.set(showClusterModal, false);
			},

			children: ($$anchor, $$slotProps) => {
				var form_1 = root_17();
				var div_69 = $.child(form_1);
				var div_70 = $.child(div_69);
				var input_3 = $.sibling($.child(div_70));

				$.remove_input_defaults(input_3);
				$.reset(div_70);

				var div_71 = $.sibling(div_70, 2);
				var input_4 = $.sibling($.child(div_71));

				$.remove_input_defaults(input_4);
				$.reset(div_71);

				var div_72 = $.sibling(div_71, 2);
				var div_73 = $.child(div_72);
				var div_74 = $.child(div_73);
				var input_5 = $.sibling($.child(div_74));

				$.remove_input_defaults(input_5);
				$.reset(div_74);
				$.reset(div_73);

				var div_75 = $.sibling(div_73, 2);
				var div_76 = $.child(div_75);
				var input_6 = $.sibling($.child(div_76));

				$.remove_input_defaults(input_6);
				$.reset(div_76);
				$.reset(div_75);
				$.reset(div_72);

				var div_77 = $.sibling(div_72, 2);
				var div_78 = $.child(div_77);
				var div_79 = $.child(div_78);
				var input_7 = $.sibling($.child(div_79));

				$.remove_input_defaults(input_7);
				$.reset(div_79);
				$.reset(div_78);

				var div_80 = $.sibling(div_78, 2);
				var div_81 = $.child(div_80);
				var input_8 = $.sibling($.child(div_81));

				$.remove_input_defaults(input_8);
				$.reset(div_81);
				$.reset(div_80);
				$.reset(div_77);

				var node_12 = $.sibling(div_77, 2);

				{
					var consequent_9 = ($$anchor) => {
						var label = root_16();
						var input_9 = $.child(label);

						$.remove_input_defaults(input_9);
						$.next(2);
						$.reset(label);
						$.bind_checked(input_9, () => $.get(clsEnabled), ($$value) => $.set(clsEnabled, $$value));
						$.append($$anchor, label);
					};

					$.if(node_12, ($$render) => {
						if ($.get(editingClusterId)) $$render(consequent_9);
					});
				}

				var div_82 = $.sibling(node_12, 2);
				var button_14 = $.child(div_82);
				var button_15 = $.sibling(button_14, 2);
				var text_44 = $.child(button_15, true);

				$.reset(button_15);
				$.reset(div_82);
				$.reset(div_69);
				$.reset(form_1);
				$.template_effect(() => $.set_text(text_44, $.get(editingClusterId) ? 'Save Region' : 'Create Region'));
				$.event('submit', form_1, submitCluster);
				$.bind_value(input_3, () => $.get(clsCode), ($$value) => $.set(clsCode, $$value));
				$.bind_value(input_4, () => $.get(clsName), ($$value) => $.set(clsName, $$value));
				$.bind_value(input_5, () => $.get(clsCountry), ($$value) => $.set(clsCountry, $$value));
				$.bind_value(input_6, () => $.get(clsCity), ($$value) => $.set(clsCity, $$value));
				$.bind_value(input_7, () => $.get(clsWgCidr), ($$value) => $.set(clsWgCidr, $$value));
				$.bind_value(input_8, () => $.get(clsCtCidr), ($$value) => $.set(clsCtCidr, $$value));

				$.delegated('click', button_14, () => {
					$.set(showClusterModal, false);
				});

				$.append($$anchor, form_1);
			},
			$$slots: { default: true }
		});
	}

	var node_13 = $.sibling(node_11, 2);

	{
		let $0 = $.derived(() => Boolean($.get(editNodeTarget)));

		let $1 = $.derived(() => $.get(editNodeTarget)
			? `Edit Node — ${$.get(editNodeTarget).name}`
			: 'Edit Node');

		Dialog(node_13, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},
			description: 'Assign this host to a region, configure supported storage tiers, or toggle cordon.',
			maxWidth: '28rem',
			onclose: () => {
				$.set(editNodeTarget, null);
			},

			children: ($$anchor, $$slotProps) => {
				var form_2 = root_18();
				var div_83 = $.child(form_2);
				var div_84 = $.child(div_83);
				var select_2 = $.sibling($.child(div_84), 2);

				$.each(select_2, 21, () => store.data.clusters, (c) => c.id, ($$anchor, c) => {
					var option_4 = root();
					var text_45 = $.child(option_4);

					$.reset(option_4);

					var option_4_value = {};

					$.template_effect(() => {
						$.set_text(text_45, `${$.get(c).code ?? ''} — ${$.get(c).display_name ?? ''}`);

						if (option_4_value !== (option_4_value = $.get(c).id)) {
							option_4.value = (option_4.__value = $.get(c).id) ?? '';
						}
					});

					$.append($$anchor, option_4);
				});

				$.reset(select_2);
				$.reset(div_84);

				var div_85 = $.sibling(div_84, 2);
				var select_3 = $.sibling($.child(div_85), 2);
				var option_5 = $.child(select_3);

				option_5.value = option_5.__value = 'ssd';

				var option_6 = $.sibling(option_5);

				option_6.value = option_6.__value = 'hdd';

				var option_7 = $.sibling(option_6);

				option_7.value = option_7.__value = 'ssd,hdd';
				$.reset(select_3);
				$.reset(div_85);

				var label_1 = $.sibling(div_85, 2);
				var input_10 = $.child(label_1);

				$.remove_input_defaults(input_10);
				$.next(2);
				$.reset(label_1);

				var div_86 = $.sibling(label_1, 2);
				var button_16 = $.child(div_86);

				$.next(2);
				$.reset(div_86);
				$.reset(div_83);
				$.reset(form_2);
				$.event('submit', form_2, submitEditNode);
				$.bind_select_value(select_2, () => $.get(editNodeCluster), ($$value) => $.set(editNodeCluster, $$value));
				$.bind_select_value(select_3, () => $.get(editNodeTiers), ($$value) => $.set(editNodeTiers, $$value));
				$.bind_checked(input_10, () => $.get(editNodeCordoned), ($$value) => $.set(editNodeCordoned, $$value));

				$.delegated('click', button_16, () => {
					$.set(editNodeTarget, null);
				});

				$.append($$anchor, form_2);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(
		($0, $1, $2, $3, $4, $5, $6) => {
			$.set_text(text, `All Regions (${store.data.clusters.length ?? ''})`);
			$.set_text(text_4, `${$.get(usedCores) ?? ''} / ${$.get(totCores) ?? ''} cores`);
			$.set_class(span, 1, `badge ${$0 ?? ''}`);
			$.set_text(text_5, `${$.get(cpuPct) ?? ''}%`);
			$.set_value(progress, $.get(cpuPct));
			$.set_text(text_6, `${$1 ?? ''} / ${$2 ?? ''}`);
			$.set_class(span_1, 1, `badge ${$3 ?? ''}`);
			$.set_text(text_7, `${$.get(ramPct) ?? ''}%`);
			$.set_value(progress_1, $.get(ramPct));
			$.set_text(text_8, `${$4 ?? ''} / ${$5 ?? ''}`);
			$.set_class(span_2, 1, `badge ${$6 ?? ''}`);
			$.set_text(text_9, `${$.get(storPct) ?? ''}%`);
			$.set_value(progress_2, $.get(storPct));
			$.set_text(text_10, `${$.get(onlineCnt) ?? ''} / ${$.get(filteredTel).length ?? ''}`);
			$.set_text(text_11, `${$.get(onlinePct) ?? ''}%`);
			$.set_value(progress_3, $.get(onlinePct));
		},
		[
			() => pctBadgeClass($.get(cpuPct)),
			() => fmtRam($.get(usedRam)),
			() => fmtRam($.get(totRam)),
			() => pctBadgeClass($.get(ramPct)),
			() => fmtStorage($.get(usedStor)),
			() => fmtStorage($.get(totStor)),
			() => pctBadgeClass($.get(storPct))
		]
	);

	$.bind_select_value(select, () => store.data.activeClusterId, ($$value) => store.data.activeClusterId = $$value);
	$.delegated('click', button, openNewCluster);

	$.delegated('click', button_1, () => {
		$.set(joinResult, null);
		$.set(showJoinModal, true);
	});

	$.delegated('click', button_6, openNewCluster);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown']);
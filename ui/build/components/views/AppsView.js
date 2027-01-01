import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab, copyText } from "/components/store.js";
import { on_menu_toggle, menu_keydown, choose_item } from "/components/ui/Place.js";
import Dialog from "/components/ui/Dialog.js";
import WizardStepper from "/components/WizardStepper.js";
import LiveOperationStepper from "/components/LiveOperationStepper.js";

var root = $.from_html(`<button class="menu-item" type="button" role="menuitem">Recommended DNS Records</button>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-outline"> </span></td><td><span class="badge badge-secondary"> </span></td><td class="as-mono"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><button class="button button-ghost button-icon button-sm" type="button">⋮</button> <div popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end"><!> <button class="menu-item" data-variant="destructive" type="button" role="menuitem">Delete Application</button></div></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="6" class="as-muted">No applications in this project yet.</td></tr>`);
var root_3 = $.from_html(`<div class="field"><label class="label" for="gw_n">Application Name</label><input class="input" id="gw_n" placeholder="my-rails-app" required=""/></div> <div class="field"><label class="label" for="gw_r">GitHub / GitLab Repository URL</label><input class="input as-mono" id="gw_r" placeholder="https://github.com/org/repo.git" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="gw_b">Branch</label><input class="input as-mono" id="gw_b"/></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="gw_rt">Runtime Preset</label> <select class="select" id="gw_rt"><option>Ruby on Rails</option><option>Laravel (PHP)</option><option>Node.js</option><option>Avant</option><option>Go</option><option>Custom</option></select></div></div></div> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="button">Next →</button></div>`, 1);
var root_4 = $.from_html(`<div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="gw_i">Instances</label><input class="input" id="gw_i" type="number" min="1" max="10"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="gw_m">RAM (MB)</label><input class="input" id="gw_m" type="number" min="512" step="512"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="gw_d">Disk (GB)</label><input class="input" id="gw_d" type="number" min="10" step="10"/></div></div></div> <div class="dialog-footer"><button class="button button-outline" type="button">← Back</button> <button class="button" type="button">Next →</button></div>`, 1);
var root_5 = $.from_html(`<div class="section" style="--gap: 0.75rem"><div class="col col-2-3"><div class="field"><label class="label" for="gw_dom">Public Domain</label><input class="input as-mono" id="gw_dom" placeholder="app.example.com"/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="gw_p">App Port</label><input class="input" id="gw_p" type="number" min="1" max="65535"/></div></div></div> <div class="field"><label class="label" for="gw_tls">TLS Mode</label> <select class="select" id="gw_tls"><option>Let's Encrypt (Automatic)</option><option>Self-Signed</option><option>HTTP Only</option></select></div> <div class="dialog-footer"><button class="button button-outline" type="button">← Back</button> <button class="button" type="submit">Deploy Application</button></div>`, 1);
var root_6 = $.from_html(`<div class="field" style="margin-top: 0.75rem"><div class="label">Git Webhook Secret</div> <div class="cluster" style="--cluster-gap: 0.5rem"><code class="as-mono" style="font-size: var(--text-xs)"> </code> <button class="button button-outline button-sm" type="button">Copy</button></div></div>`);
var root_7 = $.from_html(`<button class="button button-outline" type="button">View DNS Records</button>`);
var root_8 = $.from_html(`<!> <!> <div class="dialog-footer"><!> <button class="button" type="button">Done</button></div>`, 1);
var root_9 = $.from_html(`<!> <form><div class="field-group"><!></div></form>`, 1);
var root_10 = $.from_html(`<option> </option>`);
var root_11 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="mg_srv">Target Cloud Server</label> <select class="select" id="mg_srv" required=""></select></div> <div class="field"><label class="label" for="mg_f">Files Backup URL (S3 / HTTPS .tar.gz or .zip)</label><input class="input as-mono" id="mg_f" placeholder="https://s3.example.com/staging/files.tar.gz" required=""/></div> <div class="field"><label class="label" for="mg_db">Database Dump URL (optional .sql / .sql.gz)</label><input class="input as-mono" id="mg_db" placeholder="https://s3.example.com/staging/db.sql.gz"/></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Close</button> <button class="button" type="submit">Start Migration</button></div></div></form>`);
var root_12 = $.from_html(`<div class="field"><label class="label" for="px_lp">Listen Port</label> <input class="input" id="px_lp" type="number" min="1" max="65535" required=""/></div>`);
var root_13 = $.from_html(`<div class="field"><label class="label" for="px_bp">App Port</label> <input class="input" id="px_bp" type="number" min="1" max="65535" required=""/></div>`);
var root_14 = $.from_html(`<div class="field"><label class="label" for="px_dom">Domains (comma-separated)</label> <input class="input as-mono" id="px_dom" placeholder="app.example.com" required=""/></div>`);
var root_15 = $.from_html(`<div class="field" style="margin-top: 0.5rem"><label class="label" for="px_cpem">Fullchain PEM</label> <textarea class="textarea as-mono" id="px_cpem" rows="3" required=""></textarea></div> <div class="field"><label class="label" for="px_kpem">Private Key PEM</label> <textarea class="textarea as-mono" id="px_kpem" rows="3" required=""></textarea></div>`, 1);
var root_16 = $.from_html(`<div class="field"><div class="label">TLS Certificate</div> <div class="as-plan-radios" role="radiogroup" aria-label="TLS Certificate"><label><input type="radio" name="as_tls_mode" value="letsencrypt"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Let's Encrypt</div> <div class="as-muted" style="font-size: var(--text-xs)">Automatic ACME TLS &amp; renewal</div></div></label> <label><input type="radio" name="as_tls_mode" value="self_signed"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Self-Signed</div> <div class="as-muted" style="font-size: var(--text-xs)">Instant internal/staging TLS</div></div></label></div> <div style="margin-top: 0.35rem"><label class="cluster" style="--cluster-gap: 0.4rem; align-items: center; font-size: var(--text-xs); cursor: pointer"><input type="radio" name="as_tls_mode" value="custom_origin"/> <span>Use Custom / Cloudflare Origin PEM Certificate</span></label></div> <!></div>`);
var root_17 = $.from_html(`<label class="as-server-pick-row"><span class="cluster" style="--cluster-gap: 0.5rem; align-items: center"><input type="checkbox"/> <span style="font-weight: 500"> </span></span> <span class="as-muted as-mono" style="font-size: var(--text-xs)"> </span></label>`);
var root_18 = $.from_html(`<div class="as-server-picker"></div>`);
var root_19 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs)">No Cloud Servers in this project yet. You can enter a private upstream IP below.</div> <input class="input as-mono" placeholder="10.100.1.2"/>`, 1);
var root_20 = $.from_html(`<div class="field"><label class="label" for="px_tbp">Target Server Port</label> <input class="input" id="px_tbp" type="number" min="1" max="65535" required=""/></div>`);
var root_21 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="px_n">Application Name</label> <input class="input" id="px_n" placeholder="web-edge" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="px_k">Kind</label> <select class="select" id="px_k"><option>HTTPS</option><option>HTTP</option><option>TCP</option></select></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="px_v">Visibility</label> <select class="select" id="px_v"><option>Public</option><option>Private</option></select></div></div> <div class="col col-1-3"><!></div></div> <!> <!> <div class="field"><div class="label">Upstream Cloud Servers</div> <!></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Application</button></div></div></form>`);
var root_22 = $.from_html(`<tr><td><span class="badge badge-outline"> </span></td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono"> </td><td><button class="button button-outline button-sm" type="button">Copy</button></td></tr>`);
var root_23 = $.from_html(`<tr><td colspan="5" class="as-muted">No public IPv4 or IPv6 ingress addresses detected yet.</td></tr>`);
var root_24 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><div class="table-wrap"><table class="table"><thead><tr><th>Type</th><th>Host / Domain</th><th>Value</th><th>TTL</th><th></th></tr></thead><tbody></tbody></table></div> <div class="dialog-footer"><button class="button" type="button">Done</button></div></div>`);
var root_25 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Applications</h1></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button button-outline button-sm" type="button">Migrate Backup</button> <button class="button button-outline button-sm" type="button">Deploy Git App</button> <button class="button button-sm" type="button">+ New Application</button></div></header> <div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Protocol</th><th>Visibility</th><th>Port</th><th>Domains</th><th style="width: 4rem">Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!> <!> <!>`, 1);

export default function AppsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);

	// 4-Step Git App Onboarding Wizard
	let showGitWizard = $.state(false);

	let gitStep = $.state(0);
	let gName = $.state('');
	let gRepo = $.state('');
	let gBranch = $.state('main');
	let gRuntime = $.state('rails');
	let gDomain = $.state('');
	let gTls = $.state('letsencrypt');
	let gInstances = $.state(1);
	let gPort = $.state(3000);
	let gRam = $.state(1024);
	let gDisk = $.state(20);
	let gitJob = $.state(null);
	let gitResult = $.state(null);

	// Classical Backup Migration modal
	let showMigrate = $.state(false);

	let mServerId = $.state('');
	let mFilesUrl = $.state('');
	let mDbUrl = $.state('');
	let migrateJob = $.state(null);
	let pName = $.state('');
	let pProtocol = $.state('https' // 'https' | 'http' | 'tcp'
	);
	let pTlsMode = $.state('letsencrypt' // 'letsencrypt' | 'self_signed' | 'custom_origin'
	);
	let pVis = $.state('public');
	let pDomains = $.state('');
	let pListenPort = $.state(443);
	let pSelectedServers = $.state($.proxy([]));
	let pBackendPort = $.state(8080);
	let pManualIp = $.state('');
	let pCertPem = $.state('');
	let pKeyPem = $.state('');

	// External DNS Recommendations modal
	let dnsRecs = $.state(null);

	function fmtDomains(raw) {
		try {
			const arr = JSON.parse(raw || '[]');

			if (Array.isArray(arr) && arr.length) return arr.join(', ');
		} catch {}

		return raw && raw !== '[]' ? raw : '—';
	}

	let projectProxies = $.derived(() => store.activeProject
		? store.data.applications.filter((p) => p.project_id === store.activeProject)
		: store.data.applications);

	let projectServers = $.derived(() => (store.activeProject
		? store.data.computing.filter((c) => c.project_id === store.activeProject)
		: store.data.computing).filter((c) => c.primary_ip));

	function toggleServer(id) {
		if ($.get(pSelectedServers).includes(id)) {
			$.set(pSelectedServers, $.get(pSelectedServers).filter((x) => x !== id), true);
		} else {
			$.set(pSelectedServers, [...$.get(pSelectedServers), id], true);
		}
	}

	async function ensureServersLoaded() {
		if (store.data.computing.length) return;

		try {
			const pid = store.activeProject
				? '?project_id=' + encodeURIComponent(store.activeProject)
				: '';

			const rows = await api('GET', '/api/v1/containers' + pid);

			store.data.computing = rows || [];
		} catch {}
	}

	function openCreate() {
		$.set(pName, '');
		$.set(pProtocol, 'https');
		$.set(pTlsMode, 'letsencrypt');
		$.set(pVis, 'public');
		$.set(pDomains, '');
		$.set(pListenPort, 443);
		$.set(pSelectedServers, $.get(projectServers).length === 1 ? [$.get(projectServers)[0].id] : [], true);
		$.set(pBackendPort, 8080);
		$.set(pManualIp, '');
		$.set(pCertPem, '');
		$.set(pKeyPem, '');
		$.set(showCreate, true);
		ensureServersLoaded();
	}

	async function openDnsRecommendations(proxyId) {
		try {
			$.set(dnsRecs, await api('GET', `/api/v1/proxies/${encodeURIComponent(proxyId)}/dns-recommendations`), true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function createProxy(e) {
		e.preventDefault();

		const isWeb = $.get(pProtocol) === 'http' || $.get(pProtocol) === 'https';

		const doms = isWeb
			? $.get(pDomains).split(',').map((s) => s.trim()).filter(Boolean)
			: [];

		const payload = {
			project_id: store.activeProject,
			name: $.get(pName).trim(),
			kind: $.get(pProtocol),
			visibility: $.get(pVis),
			listen_port: $.get(pProtocol) === 'https'
				? 443
				: $.get(pProtocol) === 'http' ? 80 : Number($.get(pListenPort)),
			domains_json: JSON.stringify(doms),
			target_port: Number($.get(pBackendPort))
		};

		if ($.get(pSelectedServers).length > 0) {
			payload.container_ids = $.get(pSelectedServers);
		} else if ($.get(pManualIp).trim()) {
			payload.backends_json = JSON.stringify([
				{
					ip: $.get(pManualIp).trim(),
					port: Number($.get(pBackendPort))
				}
			]);
		} else {
			notify('Select at least one Cloud Server (or enter a custom upstream IP)', true);

			return;
		}

		if ($.get(pProtocol) === 'https') {
			payload.tls_mode = $.get(pTlsMode);

			if ($.get(pTlsMode) === 'custom_origin') {
				payload.cert_pem = $.get(pCertPem);
				payload.key_pem = $.get(pKeyPem);
			}
		}

		try {
			const created = await api('POST', '/api/v1/proxies', payload);

			$.set(showCreate, false);
			notify(`Application '${$.get(pName).trim()}' created`);
			await loadTab('applications', true);

			if (isWeb && created?.id) {
				const recs = await api('GET', `/api/v1/proxies/${encodeURIComponent(created.id)}/dns-recommendations`).catch(() => null);

				if (recs && !recs.managed_by_airsailer_dns && recs.records?.length) {
					$.set(dnsRecs, recs, true);
				}
			}
		} catch(err) {
			notify(err.message, true);
		}
	}

	function openGitWizard() {
		$.set(gitStep, 0);
		$.set(gName, '');
		$.set(gRepo, '');
		$.set(gBranch, 'main');
		$.set(gRuntime, 'rails');
		$.set(gDomain, '');
		$.set(gTls, 'letsencrypt');
		$.set(gInstances, 1);
		$.set(gPort, 3000);
		$.set(gRam, 1024);
		$.set(gDisk, 20);
		$.set(gitJob, null);
		$.set(gitResult, null);
		$.set(showGitWizard, true);
	}

	async function submitGitDeploy(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/apps/deploy-git', {
				project_id: store.activeProject,
				name: $.get(gName).trim(),
				repo_url: $.get(gRepo).trim(),
				branch: $.get(gBranch).trim() || 'main',
				runtime: $.get(gRuntime),
				domain: $.get(gDomain).trim(),
				tls_mode: $.get(gTls),
				instances: Number($.get(gInstances)),
				app_port: Number($.get(gPort)),
				ram_mb: Number($.get(gRam)),
				disk_gb: Number($.get(gDisk))
			});

			$.set(gitResult, r, true);
			$.set(gitStep, 3);

			if (r.job_id) {
				$.set(gitJob, await api('GET', `/api/v1/jobs/${encodeURIComponent(r.job_id)}`).catch(() => null), true);
			}

			notify(`Git application '${$.get(gName).trim()}' deployed`);
			await loadTab('applications', true);
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function submitBackupMigrate(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/apps/migrate-backup', {
				project_id: store.activeProject,
				container_id: $.get(mServerId),
				files_url: $.get(mFilesUrl).trim(),
				db_dump_url: $.get(mDbUrl).trim()
			});

			if (r.job_id) {
				$.set(migrateJob, await api('GET', `/api/v1/jobs/${encodeURIComponent(r.job_id)}`).catch(() => null), true);
			}

			notify('Backup migration pipeline completed');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteProxy(p) {
		openConfirm(`Delete application '${p.name}'?`, 'Nginx routing rules for this application will be removed from all host nodes.', 'Delete Application', async () => {
			try {
				await api('DELETE', `/api/v1/proxies/${encodeURIComponent(p.id)}`);
				notify(`Application '${p.name}' deleted`);
				await loadTab('applications', true);
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_25();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);
	var button_1 = $.sibling(button, 2);
	var button_2 = $.sibling(button_1, 2);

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
		() => $.get(projectProxies),
		(p) => p.id,
		($$anchor, p) => {
			var tr = root_1();
			var td = $.child(tr);
			var text_1 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span = $.child(td_1);
			var text_2 = $.child(span, true);

			$.reset(span);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var span_1 = $.child(td_2);
			var text_3 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var text_4 = $.child(td_3, true);

			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var text_5 = $.child(td_4, true);

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var button_3 = $.child(td_5);
			var div_6 = $.sibling(button_3, 2);
			var node = $.child(div_6);

			{
				var consequent = ($$anchor) => {
					var button_4 = root();

					$.delegated('click', button_4, (e) => {
						choose_item(e);
						openDnsRecommendations($.get(p).id);
					});

					$.append($$anchor, button_4);
				};

				$.if(node, ($$render) => {
					if ($.get(p).kind === 'http') $$render(consequent);
				});
			}

			var button_5 = $.sibling(node, 2);

			$.reset(div_6);
			$.reset(td_5);
			$.reset(tr);

			$.template_effect(
				($0, $1) => {
					$.set_text(text_1, $.get(p).name);
					$.set_text(text_2, $0);
					$.set_text(text_3, $.get(p).visibility);
					$.set_text(text_4, $.get(p).listen_port);
					$.set_text(text_5, $1);
					$.set_attribute(button_3, 'popovertarget', `app-menu-${$.get(p).id}`);
					$.set_attribute(button_3, 'aria-label', `Actions for ${$.get(p).name}`);
					$.set_attribute(div_6, 'id', `app-menu-${$.get(p).id}`);
				},
				[
					() => $.get(p).kind === 'http' && $.get(p).certificate_id ? 'HTTPS' : String($.get(p).kind || '').toUpperCase(),
					() => fmtDomains($.get(p).domains_json)
				]
			);

			$.event('toggle', div_6, function (...$$args) {
				on_menu_toggle?.apply(this, $$args);
			});

			$.delegated('keydown', div_6, function (...$$args) {
				menu_keydown?.apply(this, $$args);
			});

			$.delegated('click', button_5, (e) => {
				choose_item(e);
				deleteProxy($.get(p));
			});

			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_5);
	$.reset(div_4);
	$.reset(div_1);

	var node_1 = $.sibling(div_1, 2);

	Dialog(node_1, {
		get open() {
			return $.get(showGitWizard);
		},
		title: 'Deploy Git Application',
		maxWidth: '44rem',
		onclose: () => {
			$.set(showGitWizard, false);
		},

		children: ($$anchor, $$slotProps) => {
			var fragment_1 = root_9();
			var node_2 = $.first_child(fragment_1);

			WizardStepper(node_2, {
				steps: ['Repository', 'Compute', 'Ingress & TLS', 'Deploy'],
				get active() {
					return $.get(gitStep);
				},

				onselect: (idx) => {
					if (idx < 3) $.set(gitStep, idx, true);
				}
			});

			var form = $.sibling(node_2, 2);
			var div_7 = $.child(form);
			var node_3 = $.child(div_7);

			{
				var consequent_1 = ($$anchor) => {
					var fragment_2 = root_3();
					var div_8 = $.first_child(fragment_2);
					var input = $.sibling($.child(div_8));

					$.remove_input_defaults(input);
					$.reset(div_8);

					var div_9 = $.sibling(div_8, 2);
					var input_1 = $.sibling($.child(div_9));

					$.remove_input_defaults(input_1);
					$.reset(div_9);

					var div_10 = $.sibling(div_9, 2);
					var div_11 = $.child(div_10);
					var div_12 = $.child(div_11);
					var input_2 = $.sibling($.child(div_12));

					$.remove_input_defaults(input_2);
					$.reset(div_12);
					$.reset(div_11);

					var div_13 = $.sibling(div_11, 2);
					var div_14 = $.child(div_13);
					var select = $.sibling($.child(div_14), 2);
					var option = $.child(select);

					option.value = option.__value = 'rails';

					var option_1 = $.sibling(option);

					option_1.value = option_1.__value = 'laravel';

					var option_2 = $.sibling(option_1);

					option_2.value = option_2.__value = 'node';

					var option_3 = $.sibling(option_2);

					option_3.value = option_3.__value = 'avant';

					var option_4 = $.sibling(option_3);

					option_4.value = option_4.__value = 'go';

					var option_5 = $.sibling(option_4);

					option_5.value = option_5.__value = 'custom';
					$.reset(select);
					$.reset(div_14);
					$.reset(div_13);
					$.reset(div_10);

					var div_15 = $.sibling(div_10, 2);
					var button_6 = $.child(div_15);
					var button_7 = $.sibling(button_6, 2);

					$.reset(div_15);
					$.bind_value(input, () => $.get(gName), ($$value) => $.set(gName, $$value));
					$.bind_value(input_1, () => $.get(gRepo), ($$value) => $.set(gRepo, $$value));
					$.bind_value(input_2, () => $.get(gBranch), ($$value) => $.set(gBranch, $$value));
					$.bind_select_value(select, () => $.get(gRuntime), ($$value) => $.set(gRuntime, $$value));

					$.delegated('click', button_6, () => {
						$.set(showGitWizard, false);
					});

					$.delegated('click', button_7, () => {
						if ($.get(gName).trim() && $.get(gRepo).trim()) $.set(gitStep, 1); else notify('Enter application name and Git URL', true);
					});

					$.append($$anchor, fragment_2);
				};

				var consequent_2 = ($$anchor) => {
					var fragment_3 = root_4();
					var div_16 = $.first_child(fragment_3);
					var div_17 = $.child(div_16);
					var div_18 = $.child(div_17);
					var input_3 = $.sibling($.child(div_18));

					$.remove_input_defaults(input_3);
					$.reset(div_18);
					$.reset(div_17);

					var div_19 = $.sibling(div_17, 2);
					var div_20 = $.child(div_19);
					var input_4 = $.sibling($.child(div_20));

					$.remove_input_defaults(input_4);
					$.reset(div_20);
					$.reset(div_19);

					var div_21 = $.sibling(div_19, 2);
					var div_22 = $.child(div_21);
					var input_5 = $.sibling($.child(div_22));

					$.remove_input_defaults(input_5);
					$.reset(div_22);
					$.reset(div_21);
					$.reset(div_16);

					var div_23 = $.sibling(div_16, 2);
					var button_8 = $.child(div_23);
					var button_9 = $.sibling(button_8, 2);

					$.reset(div_23);
					$.bind_value(input_3, () => $.get(gInstances), ($$value) => $.set(gInstances, $$value));
					$.bind_value(input_4, () => $.get(gRam), ($$value) => $.set(gRam, $$value));
					$.bind_value(input_5, () => $.get(gDisk), ($$value) => $.set(gDisk, $$value));

					$.delegated('click', button_8, () => {
						$.set(gitStep, 0);
					});

					$.delegated('click', button_9, () => {
						$.set(gitStep, 2);
					});

					$.append($$anchor, fragment_3);
				};

				var consequent_3 = ($$anchor) => {
					var fragment_4 = root_5();
					var div_24 = $.first_child(fragment_4);
					var div_25 = $.child(div_24);
					var div_26 = $.child(div_25);
					var input_6 = $.sibling($.child(div_26));

					$.remove_input_defaults(input_6);
					$.reset(div_26);
					$.reset(div_25);

					var div_27 = $.sibling(div_25, 2);
					var div_28 = $.child(div_27);
					var input_7 = $.sibling($.child(div_28));

					$.remove_input_defaults(input_7);
					$.reset(div_28);
					$.reset(div_27);
					$.reset(div_24);

					var div_29 = $.sibling(div_24, 2);
					var select_1 = $.sibling($.child(div_29), 2);
					var option_6 = $.child(select_1);

					option_6.value = option_6.__value = 'letsencrypt';

					var option_7 = $.sibling(option_6);

					option_7.value = option_7.__value = 'self_signed';

					var option_8 = $.sibling(option_7);

					option_8.value = option_8.__value = 'none';
					$.reset(select_1);
					$.reset(div_29);

					var div_30 = $.sibling(div_29, 2);
					var button_10 = $.child(div_30);

					$.next(2);
					$.reset(div_30);
					$.bind_value(input_6, () => $.get(gDomain), ($$value) => $.set(gDomain, $$value));
					$.bind_value(input_7, () => $.get(gPort), ($$value) => $.set(gPort, $$value));
					$.bind_select_value(select_1, () => $.get(gTls), ($$value) => $.set(gTls, $$value));

					$.delegated('click', button_10, () => {
						$.set(gitStep, 1);
					});

					$.append($$anchor, fragment_4);
				};

				var alternate = ($$anchor) => {
					var fragment_5 = root_8();
					var node_4 = $.first_child(fragment_5);

					{
						var consequent_4 = ($$anchor) => {
							{
								let $0 = $.derived(() => $.get(gitJob).steps || []);

								LiveOperationStepper($$anchor, {
									get title() {
										return $.get(gitJob).title;
									},

									get status() {
										return $.get(gitJob).status;
									},

									get steps() {
										return $.get($0);
									}
								});
							}
						};

						$.if(node_4, ($$render) => {
							if ($.get(gitJob)) $$render(consequent_4);
						});
					}

					var node_5 = $.sibling(node_4, 2);

					{
						var consequent_5 = ($$anchor) => {
							var div_31 = root_6();
							var div_32 = $.sibling($.child(div_31), 2);
							var code = $.child(div_32);
							var text_6 = $.child(code, true);

							$.reset(code);

							var button_11 = $.sibling(code, 2);

							$.reset(div_32);
							$.reset(div_31);
							$.template_effect(() => $.set_text(text_6, $.get(gitResult).webhook_secret));
							$.delegated('click', button_11, () => copyText($.get(gitResult).webhook_secret, 'Webhook secret'));
							$.append($$anchor, div_31);
						};

						$.if(node_5, ($$render) => {
							if ($.get(gitResult)?.webhook_secret) $$render(consequent_5);
						});
					}

					var div_33 = $.sibling(node_5, 2);
					var node_6 = $.child(div_33);

					{
						var consequent_6 = ($$anchor) => {
							var button_12 = root_7();

							$.delegated('click', button_12, () => {
								$.set(showGitWizard, false);
								openDnsRecommendations($.get(gitResult).proxy_id);
							});

							$.append($$anchor, button_12);
						};

						$.if(node_6, ($$render) => {
							if ($.get(gitResult)?.proxy_id) $$render(consequent_6);
						});
					}

					var button_13 = $.sibling(node_6, 2);

					$.reset(div_33);

					$.delegated('click', button_13, () => {
						$.set(showGitWizard, false);
					});

					$.append($$anchor, fragment_5);
				};

				$.if(node_3, ($$render) => {
					if ($.get(gitStep) === 0) $$render(consequent_1); else if ($.get(gitStep) === 1) $$render(consequent_2, 1); else if ($.get(gitStep) === 2) $$render(consequent_3, 2); else $$render(alternate, -1);
				});
			}

			$.reset(div_7);
			$.reset(form);
			$.event('submit', form, submitGitDeploy);
			$.append($$anchor, fragment_1);
		},
		$$slots: { default: true }
	});

	var node_7 = $.sibling(node_1, 2);

	Dialog(node_7, {
		get open() {
			return $.get(showMigrate);
		},
		title: 'Migrate Classical App from Backup',
		description: 'Stream files (.tar.gz/.zip) and SQL database dump from temporary staging or S3.',
		onclose: () => {
			$.set(showMigrate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_1 = root_11();
			var div_34 = $.child(form_1);
			var div_35 = $.child(div_34);
			var select_2 = $.sibling($.child(div_35), 2);

			$.each(select_2, 21, () => $.get(projectServers), (srv) => srv.id, ($$anchor, srv) => {
				var option_9 = root_10();
				var text_7 = $.child(option_9);

				$.reset(option_9);

				var option_9_value = {};

				$.template_effect(() => {
					$.set_text(text_7, `${$.get(srv).name ?? ''} (${$.get(srv).primary_ip ?? ''})`);

					if (option_9_value !== (option_9_value = $.get(srv).id)) {
						option_9.value = (option_9.__value = $.get(srv).id) ?? '';
					}
				});

				$.append($$anchor, option_9);
			});

			$.reset(select_2);
			$.reset(div_35);

			var div_36 = $.sibling(div_35, 2);
			var input_8 = $.sibling($.child(div_36));

			$.remove_input_defaults(input_8);
			$.reset(div_36);

			var div_37 = $.sibling(div_36, 2);
			var input_9 = $.sibling($.child(div_37));

			$.remove_input_defaults(input_9);
			$.reset(div_37);

			var node_8 = $.sibling(div_37, 2);

			{
				var consequent_7 = ($$anchor) => {
					{
						let $0 = $.derived(() => $.get(migrateJob).steps || []);

						LiveOperationStepper($$anchor, {
							get title() {
								return $.get(migrateJob).title;
							},

							get status() {
								return $.get(migrateJob).status;
							},

							get steps() {
								return $.get($0);
							}
						});
					}
				};

				$.if(node_8, ($$render) => {
					if ($.get(migrateJob)) $$render(consequent_7);
				});
			}

			var div_38 = $.sibling(node_8, 2);
			var button_14 = $.child(div_38);

			$.next(2);
			$.reset(div_38);
			$.reset(div_34);
			$.reset(form_1);
			$.event('submit', form_1, submitBackupMigrate);
			$.bind_select_value(select_2, () => $.get(mServerId), ($$value) => $.set(mServerId, $$value));
			$.bind_value(input_8, () => $.get(mFilesUrl), ($$value) => $.set(mFilesUrl, $$value));
			$.bind_value(input_9, () => $.get(mDbUrl), ($$value) => $.set(mDbUrl, $$value));

			$.delegated('click', button_14, () => {
				$.set(showMigrate, false);
			});

			$.append($$anchor, form_1);
		},
		$$slots: { default: true }
	});

	var node_9 = $.sibling(node_7, 2);

	Dialog(node_9, {
		get open() {
			return $.get(showCreate);
		},
		title: 'Create Application',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form_2 = root_21();
			var div_39 = $.child(form_2);
			var div_40 = $.child(div_39);
			var input_10 = $.sibling($.child(div_40), 2);

			$.remove_input_defaults(input_10);
			$.reset(div_40);

			var div_41 = $.sibling(div_40, 2);
			var div_42 = $.child(div_41);
			var div_43 = $.child(div_42);
			var select_3 = $.sibling($.child(div_43), 2);
			var option_10 = $.child(select_3);

			option_10.value = option_10.__value = 'https';

			var option_11 = $.sibling(option_10);

			option_11.value = option_11.__value = 'http';

			var option_12 = $.sibling(option_11);

			option_12.value = option_12.__value = 'tcp';
			$.reset(select_3);
			$.reset(div_43);
			$.reset(div_42);

			var div_44 = $.sibling(div_42, 2);
			var div_45 = $.child(div_44);
			var select_4 = $.sibling($.child(div_45), 2);
			var option_13 = $.child(select_4);

			option_13.value = option_13.__value = 'public';

			var option_14 = $.sibling(option_13);

			option_14.value = option_14.__value = 'private';
			$.reset(select_4);
			$.reset(div_45);
			$.reset(div_44);

			var div_46 = $.sibling(div_44, 2);
			var node_10 = $.child(div_46);

			{
				var consequent_8 = ($$anchor) => {
					var div_47 = root_12();
					var input_11 = $.sibling($.child(div_47), 2);

					$.remove_input_defaults(input_11);
					$.reset(div_47);
					$.bind_value(input_11, () => $.get(pListenPort), ($$value) => $.set(pListenPort, $$value));
					$.append($$anchor, div_47);
				};

				var alternate_1 = ($$anchor) => {
					var div_48 = root_13();
					var input_12 = $.sibling($.child(div_48), 2);

					$.remove_input_defaults(input_12);
					$.reset(div_48);
					$.bind_value(input_12, () => $.get(pBackendPort), ($$value) => $.set(pBackendPort, $$value));
					$.append($$anchor, div_48);
				};

				$.if(node_10, ($$render) => {
					if ($.get(pProtocol) === 'tcp') $$render(consequent_8); else $$render(alternate_1, -1);
				});
			}

			$.reset(div_46);
			$.reset(div_41);

			var node_11 = $.sibling(div_41, 2);

			{
				var consequent_9 = ($$anchor) => {
					var div_49 = root_14();
					var input_13 = $.sibling($.child(div_49), 2);

					$.remove_input_defaults(input_13);
					$.reset(div_49);
					$.bind_value(input_13, () => $.get(pDomains), ($$value) => $.set(pDomains, $$value));
					$.append($$anchor, div_49);
				};

				$.if(node_11, ($$render) => {
					if ($.get(pProtocol) === 'http' || $.get(pProtocol) === 'https') $$render(consequent_9);
				});
			}

			var node_12 = $.sibling(node_11, 2);

			{
				var consequent_11 = ($$anchor) => {
					var div_50 = root_16();
					var div_51 = $.sibling($.child(div_50), 2);
					var label = $.child(div_51);
					let classes;
					var input_14 = $.child(label);

					$.remove_input_defaults(input_14);
					$.next(2);
					$.reset(label);

					var label_1 = $.sibling(label, 2);
					let classes_1;
					var input_15 = $.child(label_1);

					$.remove_input_defaults(input_15);
					$.next(2);
					$.reset(label_1);
					$.reset(div_51);

					var div_52 = $.sibling(div_51, 2);
					var label_2 = $.child(div_52);
					var input_16 = $.child(label_2);

					$.remove_input_defaults(input_16);
					$.next(2);
					$.reset(label_2);
					$.reset(div_52);

					var node_13 = $.sibling(div_52, 2);

					{
						var consequent_10 = ($$anchor) => {
							var fragment_8 = root_15();
							var div_53 = $.first_child(fragment_8);
							var textarea = $.sibling($.child(div_53), 2);

							$.remove_textarea_child(textarea);
							$.reset(div_53);

							var div_54 = $.sibling(div_53, 2);
							var textarea_1 = $.sibling($.child(div_54), 2);

							$.remove_textarea_child(textarea_1);
							$.reset(div_54);
							$.bind_value(textarea, () => $.get(pCertPem), ($$value) => $.set(pCertPem, $$value));
							$.bind_value(textarea_1, () => $.get(pKeyPem), ($$value) => $.set(pKeyPem, $$value));
							$.append($$anchor, fragment_8);
						};

						$.if(node_13, ($$render) => {
							if ($.get(pTlsMode) === 'custom_origin') $$render(consequent_10);
						});
					}

					$.reset(div_50);

					$.template_effect(() => {
						classes = $.set_class(label, 1, 'as-plan-radio', null, classes, { 'as-plan-radio-active': $.get(pTlsMode) === 'letsencrypt' });
						$.set_checked(input_14, $.get(pTlsMode) === 'letsencrypt');
						classes_1 = $.set_class(label_1, 1, 'as-plan-radio', null, classes_1, { 'as-plan-radio-active': $.get(pTlsMode) === 'self_signed' });
						$.set_checked(input_15, $.get(pTlsMode) === 'self_signed');
						$.set_checked(input_16, $.get(pTlsMode) === 'custom_origin');
					});

					$.delegated('change', input_14, () => {
						$.set(pTlsMode, 'letsencrypt');
					});

					$.delegated('change', input_15, () => {
						$.set(pTlsMode, 'self_signed');
					});

					$.delegated('change', input_16, () => {
						$.set(pTlsMode, 'custom_origin');
					});

					$.append($$anchor, div_50);
				};

				$.if(node_12, ($$render) => {
					if ($.get(pProtocol) === 'https') $$render(consequent_11);
				});
			}

			var div_55 = $.sibling(node_12, 2);
			var node_14 = $.sibling($.child(div_55), 2);

			{
				var consequent_12 = ($$anchor) => {
					var div_56 = root_18();

					$.each(div_56, 21, () => $.get(projectServers), (srv) => srv.id, ($$anchor, srv) => {
						var label_3 = root_17();
						var span_2 = $.child(label_3);
						var input_17 = $.child(span_2);

						$.remove_input_defaults(input_17);

						var span_3 = $.sibling(input_17, 2);
						var text_8 = $.child(span_3, true);

						$.reset(span_3);
						$.reset(span_2);

						var span_4 = $.sibling(span_2, 2);
						var text_9 = $.child(span_4, true);

						$.reset(span_4);
						$.reset(label_3);

						$.template_effect(
							($0) => {
								$.set_checked(input_17, $0);
								$.set_text(text_8, $.get(srv).name);
								$.set_text(text_9, $.get(srv).primary_ip);
							},
							[() => $.get(pSelectedServers).includes($.get(srv).id)]
						);

						$.delegated('change', input_17, () => toggleServer($.get(srv).id));
						$.append($$anchor, label_3);
					});

					$.reset(div_56);
					$.append($$anchor, div_56);
				};

				var alternate_2 = ($$anchor) => {
					var fragment_9 = root_19();
					var input_18 = $.sibling($.first_child(fragment_9), 2);

					$.remove_input_defaults(input_18);
					$.bind_value(input_18, () => $.get(pManualIp), ($$value) => $.set(pManualIp, $$value));
					$.append($$anchor, fragment_9);
				};

				$.if(node_14, ($$render) => {
					if ($.get(projectServers).length > 0) $$render(consequent_12); else $$render(alternate_2, -1);
				});
			}

			$.reset(div_55);

			var node_15 = $.sibling(div_55, 2);

			{
				var consequent_13 = ($$anchor) => {
					var div_57 = root_20();
					var input_19 = $.sibling($.child(div_57), 2);

					$.remove_input_defaults(input_19);
					$.reset(div_57);
					$.bind_value(input_19, () => $.get(pBackendPort), ($$value) => $.set(pBackendPort, $$value));
					$.append($$anchor, div_57);
				};

				$.if(node_15, ($$render) => {
					if ($.get(pProtocol) === 'tcp') $$render(consequent_13);
				});
			}

			var div_58 = $.sibling(node_15, 2);
			var button_15 = $.child(div_58);

			$.next(2);
			$.reset(div_58);
			$.reset(div_39);
			$.reset(form_2);
			$.event('submit', form_2, createProxy);
			$.bind_value(input_10, () => $.get(pName), ($$value) => $.set(pName, $$value));
			$.bind_select_value(select_3, () => $.get(pProtocol), ($$value) => $.set(pProtocol, $$value));
			$.bind_select_value(select_4, () => $.get(pVis), ($$value) => $.set(pVis, $$value));

			$.delegated('click', button_15, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form_2);
		},
		$$slots: { default: true }
	});

	var node_16 = $.sibling(node_9, 2);

	{
		let $0 = $.derived(() => Boolean($.get(dnsRecs)));

		let $1 = $.derived(() => $.get(dnsRecs)
			? `Recommended DNS Records — ${$.get(dnsRecs).name}`
			: 'Recommended DNS Records');

		let $2 = $.derived(() => $.get(dnsRecs)?.managed_by_airsailer_dns
			? 'This domain is managed automatically by Airsailer DNS.'
			: 'Create these DNS records at your external DNS provider so traffic and Let’s Encrypt validation reach your application.');

		Dialog(node_16, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},

			get description() {
				return $.get($2);
			},

			onclose: () => {
				$.set(dnsRecs, null);
			},

			children: ($$anchor, $$slotProps) => {
				var fragment_10 = $.comment();
				var node_17 = $.first_child(fragment_10);

				{
					var consequent_14 = ($$anchor) => {
						var div_59 = root_24();
						var div_60 = $.child(div_59);
						var table_1 = $.child(div_60);
						var tbody_1 = $.sibling($.child(table_1));

						$.each(
							tbody_1,
							21,
							() => $.get(dnsRecs).records || [],
							$.index,
							($$anchor, rec) => {
								var tr_2 = root_22();
								var td_6 = $.child(tr_2);
								var span_5 = $.child(td_6);
								var text_10 = $.child(span_5, true);

								$.reset(span_5);
								$.reset(td_6);

								var td_7 = $.sibling(td_6);
								var text_11 = $.child(td_7, true);

								$.reset(td_7);

								var td_8 = $.sibling(td_7);
								var text_12 = $.child(td_8, true);

								$.reset(td_8);

								var td_9 = $.sibling(td_8);
								var text_13 = $.child(td_9, true);

								$.reset(td_9);

								var td_10 = $.sibling(td_9);
								var button_16 = $.child(td_10);

								$.reset(td_10);
								$.reset(tr_2);

								$.template_effect(() => {
									$.set_text(text_10, $.get(rec).rtype);
									$.set_text(text_11, $.get(rec).domain);
									$.set_text(text_12, $.get(rec).value);
									$.set_text(text_13, $.get(rec).ttl);
								});

								$.delegated('click', button_16, () => copyText($.get(rec).value, `${$.get(rec).rtype} record`));
								$.append($$anchor, tr_2);
							},
							($$anchor) => {
								var tr_3 = root_23();

								$.append($$anchor, tr_3);
							}
						);

						$.reset(tbody_1);
						$.reset(table_1);
						$.reset(div_60);

						var div_61 = $.sibling(div_60, 2);
						var button_17 = $.child(div_61);

						$.reset(div_61);
						$.reset(div_59);

						$.delegated('click', button_17, () => {
							$.set(dnsRecs, null);
						});

						$.append($$anchor, div_59);
					};

					$.if(node_17, ($$render) => {
						if ($.get(dnsRecs)) $$render(consequent_14);
					});
				}

				$.append($$anchor, fragment_10);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => $.set_text(text, `Active Applications (${$.get(projectProxies).length ?? ''})`));

	$.delegated('click', button, async () => {
		await ensureServersLoaded();
		$.set(migrateJob, null);
		$.set(mServerId, $.get(projectServers)[0]?.id || '', true);
		$.set(mFilesUrl, '');
		$.set(mDbUrl, '');
		$.set(showMigrate, true);
	});

	$.delegated('click', button_1, openGitWizard);
	$.delegated('click', button_2, openCreate);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown', 'change']);
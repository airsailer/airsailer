import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab, copyText } from "/components/store.js";
import { on_menu_toggle, menu_keydown, choose_item } from "/components/ui/Place.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<button class="menu-item" type="button" role="menuitem">Recommended DNS Records</button>`);
var root_1 = $.from_html(`<tr><td style="font-weight: 500"> </td><td><span class="badge badge-outline"> </span></td><td><span class="badge badge-secondary"> </span></td><td class="as-mono"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td><button class="button button-ghost button-icon button-sm" type="button">⋮</button> <div popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end"><!> <button class="menu-item menu-item-destructive" type="button" role="menuitem">Delete Application</button></div></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="6" class="as-muted">No applications in this project yet.</td></tr>`);
var root_3 = $.from_html(`<div class="field"><label class="label" for="px_lp">Listen Port</label> <input class="input" id="px_lp" type="number" min="1" max="65535" required=""/></div>`);
var root_4 = $.from_html(`<div class="field"><label class="label" for="px_bp">App Port</label> <input class="input" id="px_bp" type="number" min="1" max="65535" required=""/></div>`);
var root_5 = $.from_html(`<div class="field"><label class="label" for="px_dom">Domains (comma-separated)</label> <input class="input as-mono" id="px_dom" placeholder="app.example.com" required=""/></div>`);
var root_6 = $.from_html(`<div class="field" style="margin-top: 0.5rem"><label class="label" for="px_cpem">Fullchain PEM</label> <textarea class="textarea as-mono" id="px_cpem" rows="3" required=""></textarea></div> <div class="field"><label class="label" for="px_kpem">Private Key PEM</label> <textarea class="textarea as-mono" id="px_kpem" rows="3" required=""></textarea></div>`, 1);
var root_7 = $.from_html(`<div class="field"><div class="label">TLS Certificate</div> <div class="as-plan-radios" role="radiogroup" aria-label="TLS Certificate"><label><input type="radio" name="as_tls_mode" value="letsencrypt"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Let's Encrypt</div> <div class="as-muted" style="font-size: var(--text-xs)">Automatic ACME TLS &amp; renewal</div></div></label> <label><input type="radio" name="as_tls_mode" value="self_signed"/> <div><div style="font-weight: 600; font-size: var(--text-sm)">Self-Signed</div> <div class="as-muted" style="font-size: var(--text-xs)">Instant internal/staging TLS</div></div></label></div> <div style="margin-top: 0.35rem"><label class="cluster" style="--cluster-gap: 0.4rem; align-items: center; font-size: var(--text-xs); cursor: pointer"><input type="radio" name="as_tls_mode" value="custom_origin"/> <span>Use Custom / Cloudflare Origin PEM Certificate</span></label></div> <!></div>`);
var root_8 = $.from_html(`<label class="as-server-pick-row"><span class="cluster" style="--cluster-gap: 0.5rem; align-items: center"><input type="checkbox"/> <span style="font-weight: 500"> </span></span> <span class="as-muted as-mono" style="font-size: var(--text-xs)"> </span></label>`);
var root_9 = $.from_html(`<div class="as-server-picker"></div>`);
var root_10 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs)">No Cloud Servers in this project yet. You can enter a private upstream IP below.</div> <input class="input as-mono" placeholder="10.100.1.2"/>`, 1);
var root_11 = $.from_html(`<div class="field"><label class="label" for="px_tbp">Target Server Port</label> <input class="input" id="px_tbp" type="number" min="1" max="65535" required=""/></div>`);
var root_12 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="px_n">Application Name</label> <input class="input" id="px_n" placeholder="web-edge" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="px_k">Kind</label> <select class="select" id="px_k"><option>HTTPS</option><option>HTTP</option><option>TCP</option></select></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="px_v">Visibility</label> <select class="select" id="px_v"><option>Public</option><option>Private</option></select></div></div> <div class="col col-1-3"><!></div></div> <!> <!> <div class="field"><div class="label">Upstream Cloud Servers</div> <!></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Application</button></div></div></form>`);
var root_13 = $.from_html(`<tr><td><span class="badge badge-outline"> </span></td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono" style="font-size: var(--text-xs)"> </td><td class="as-mono"> </td><td><button class="button button-outline button-sm" type="button">Copy</button></td></tr>`);
var root_14 = $.from_html(`<tr><td colspan="5" class="as-muted">No public IPv4 or IPv6 ingress addresses detected yet.</td></tr>`);
var root_15 = $.from_html(`<div class="stack" style="--stack-gap: 0.75rem"><div class="table-wrap"><table class="table"><thead><tr><th>Type</th><th>Host / Domain</th><th>Value</th><th>TTL</th><th></th></tr></thead><tbody></tbody></table></div> <div class="dialog-footer"><button class="button" type="button">Done</button></div></div>`);
var root_16 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">Applications</h1> <p class="as-page-desc">Transparent HTTP, HTTPS (Let's Encrypt / Self-Signed), and TCP ingress wired directly to your Cloud Servers.</p></div> <div><button class="button button-sm" type="button">+ New Application</button></div></header> <div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Protocol</th><th>Visibility</th><th>Port</th><th>Domains</th><th style="width: 4rem">Actions</th></tr></thead><tbody></tbody></table></div></div></div> <!> <!>`, 1);

export default function AppsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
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

		if (!store.data.computing.length) {
			loadTab('computing');
		}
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

	var fragment = root_16();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);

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
			var button_1 = $.child(td_5);
			var div_6 = $.sibling(button_1, 2);
			var node = $.child(div_6);

			{
				var consequent = ($$anchor) => {
					var button_2 = root();

					$.delegated('click', button_2, (e) => {
						choose_item(e);
						openDnsRecommendations($.get(p).id);
					});

					$.append($$anchor, button_2);
				};

				$.if(node, ($$render) => {
					if ($.get(p).kind === 'http') $$render(consequent);
				});
			}

			var button_3 = $.sibling(node, 2);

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
					$.set_attribute(button_1, 'popovertarget', `app-menu-${$.get(p).id}`);
					$.set_attribute(button_1, 'aria-label', `Actions for ${$.get(p).name}`);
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

			$.delegated('click', button_3, (e) => {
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
			return $.get(showCreate);
		},
		title: 'Create Application',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_12();
			var div_7 = $.child(form);
			var div_8 = $.child(div_7);
			var input = $.sibling($.child(div_8), 2);

			$.remove_input_defaults(input);
			$.reset(div_8);

			var div_9 = $.sibling(div_8, 2);
			var div_10 = $.child(div_9);
			var div_11 = $.child(div_10);
			var select = $.sibling($.child(div_11), 2);
			var option = $.child(select);

			option.value = option.__value = 'https';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'http';

			var option_2 = $.sibling(option_1);

			option_2.value = option_2.__value = 'tcp';
			$.reset(select);
			$.reset(div_11);
			$.reset(div_10);

			var div_12 = $.sibling(div_10, 2);
			var div_13 = $.child(div_12);
			var select_1 = $.sibling($.child(div_13), 2);
			var option_3 = $.child(select_1);

			option_3.value = option_3.__value = 'public';

			var option_4 = $.sibling(option_3);

			option_4.value = option_4.__value = 'private';
			$.reset(select_1);
			$.reset(div_13);
			$.reset(div_12);

			var div_14 = $.sibling(div_12, 2);
			var node_2 = $.child(div_14);

			{
				var consequent_1 = ($$anchor) => {
					var div_15 = root_3();
					var input_1 = $.sibling($.child(div_15), 2);

					$.remove_input_defaults(input_1);
					$.reset(div_15);
					$.bind_value(input_1, () => $.get(pListenPort), ($$value) => $.set(pListenPort, $$value));
					$.append($$anchor, div_15);
				};

				var alternate = ($$anchor) => {
					var div_16 = root_4();
					var input_2 = $.sibling($.child(div_16), 2);

					$.remove_input_defaults(input_2);
					$.reset(div_16);
					$.bind_value(input_2, () => $.get(pBackendPort), ($$value) => $.set(pBackendPort, $$value));
					$.append($$anchor, div_16);
				};

				$.if(node_2, ($$render) => {
					if ($.get(pProtocol) === 'tcp') $$render(consequent_1); else $$render(alternate, -1);
				});
			}

			$.reset(div_14);
			$.reset(div_9);

			var node_3 = $.sibling(div_9, 2);

			{
				var consequent_2 = ($$anchor) => {
					var div_17 = root_5();
					var input_3 = $.sibling($.child(div_17), 2);

					$.remove_input_defaults(input_3);
					$.reset(div_17);
					$.bind_value(input_3, () => $.get(pDomains), ($$value) => $.set(pDomains, $$value));
					$.append($$anchor, div_17);
				};

				$.if(node_3, ($$render) => {
					if ($.get(pProtocol) === 'http' || $.get(pProtocol) === 'https') $$render(consequent_2);
				});
			}

			var node_4 = $.sibling(node_3, 2);

			{
				var consequent_4 = ($$anchor) => {
					var div_18 = root_7();
					var div_19 = $.sibling($.child(div_18), 2);
					var label = $.child(div_19);
					let classes;
					var input_4 = $.child(label);

					$.remove_input_defaults(input_4);
					$.next(2);
					$.reset(label);

					var label_1 = $.sibling(label, 2);
					let classes_1;
					var input_5 = $.child(label_1);

					$.remove_input_defaults(input_5);
					$.next(2);
					$.reset(label_1);
					$.reset(div_19);

					var div_20 = $.sibling(div_19, 2);
					var label_2 = $.child(div_20);
					var input_6 = $.child(label_2);

					$.remove_input_defaults(input_6);
					$.next(2);
					$.reset(label_2);
					$.reset(div_20);

					var node_5 = $.sibling(div_20, 2);

					{
						var consequent_3 = ($$anchor) => {
							var fragment_1 = root_6();
							var div_21 = $.first_child(fragment_1);
							var textarea = $.sibling($.child(div_21), 2);

							$.remove_textarea_child(textarea);
							$.reset(div_21);

							var div_22 = $.sibling(div_21, 2);
							var textarea_1 = $.sibling($.child(div_22), 2);

							$.remove_textarea_child(textarea_1);
							$.reset(div_22);
							$.bind_value(textarea, () => $.get(pCertPem), ($$value) => $.set(pCertPem, $$value));
							$.bind_value(textarea_1, () => $.get(pKeyPem), ($$value) => $.set(pKeyPem, $$value));
							$.append($$anchor, fragment_1);
						};

						$.if(node_5, ($$render) => {
							if ($.get(pTlsMode) === 'custom_origin') $$render(consequent_3);
						});
					}

					$.reset(div_18);

					$.template_effect(() => {
						classes = $.set_class(label, 1, 'as-plan-radio', null, classes, { 'as-plan-radio-active': $.get(pTlsMode) === 'letsencrypt' });
						$.set_checked(input_4, $.get(pTlsMode) === 'letsencrypt');
						classes_1 = $.set_class(label_1, 1, 'as-plan-radio', null, classes_1, { 'as-plan-radio-active': $.get(pTlsMode) === 'self_signed' });
						$.set_checked(input_5, $.get(pTlsMode) === 'self_signed');
						$.set_checked(input_6, $.get(pTlsMode) === 'custom_origin');
					});

					$.delegated('change', input_4, () => {
						$.set(pTlsMode, 'letsencrypt');
					});

					$.delegated('change', input_5, () => {
						$.set(pTlsMode, 'self_signed');
					});

					$.delegated('change', input_6, () => {
						$.set(pTlsMode, 'custom_origin');
					});

					$.append($$anchor, div_18);
				};

				$.if(node_4, ($$render) => {
					if ($.get(pProtocol) === 'https') $$render(consequent_4);
				});
			}

			var div_23 = $.sibling(node_4, 2);
			var node_6 = $.sibling($.child(div_23), 2);

			{
				var consequent_5 = ($$anchor) => {
					var div_24 = root_9();

					$.each(div_24, 21, () => $.get(projectServers), (srv) => srv.id, ($$anchor, srv) => {
						var label_3 = root_8();
						var span_2 = $.child(label_3);
						var input_7 = $.child(span_2);

						$.remove_input_defaults(input_7);

						var span_3 = $.sibling(input_7, 2);
						var text_6 = $.child(span_3, true);

						$.reset(span_3);
						$.reset(span_2);

						var span_4 = $.sibling(span_2, 2);
						var text_7 = $.child(span_4, true);

						$.reset(span_4);
						$.reset(label_3);

						$.template_effect(
							($0) => {
								$.set_checked(input_7, $0);
								$.set_text(text_6, $.get(srv).name);
								$.set_text(text_7, $.get(srv).primary_ip);
							},
							[() => $.get(pSelectedServers).includes($.get(srv).id)]
						);

						$.delegated('change', input_7, () => toggleServer($.get(srv).id));
						$.append($$anchor, label_3);
					});

					$.reset(div_24);
					$.append($$anchor, div_24);
				};

				var alternate_1 = ($$anchor) => {
					var fragment_2 = root_10();
					var input_8 = $.sibling($.first_child(fragment_2), 2);

					$.remove_input_defaults(input_8);
					$.bind_value(input_8, () => $.get(pManualIp), ($$value) => $.set(pManualIp, $$value));
					$.append($$anchor, fragment_2);
				};

				$.if(node_6, ($$render) => {
					if ($.get(projectServers).length > 0) $$render(consequent_5); else $$render(alternate_1, -1);
				});
			}

			$.reset(div_23);

			var node_7 = $.sibling(div_23, 2);

			{
				var consequent_6 = ($$anchor) => {
					var div_25 = root_11();
					var input_9 = $.sibling($.child(div_25), 2);

					$.remove_input_defaults(input_9);
					$.reset(div_25);
					$.bind_value(input_9, () => $.get(pBackendPort), ($$value) => $.set(pBackendPort, $$value));
					$.append($$anchor, div_25);
				};

				$.if(node_7, ($$render) => {
					if ($.get(pProtocol) === 'tcp') $$render(consequent_6);
				});
			}

			var div_26 = $.sibling(node_7, 2);
			var button_4 = $.child(div_26);

			$.next(2);
			$.reset(div_26);
			$.reset(div_7);
			$.reset(form);
			$.event('submit', form, createProxy);
			$.bind_value(input, () => $.get(pName), ($$value) => $.set(pName, $$value));
			$.bind_select_value(select, () => $.get(pProtocol), ($$value) => $.set(pProtocol, $$value));
			$.bind_select_value(select_1, () => $.get(pVis), ($$value) => $.set(pVis, $$value));

			$.delegated('click', button_4, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	var node_8 = $.sibling(node_1, 2);

	{
		let $0 = $.derived(() => Boolean($.get(dnsRecs)));

		let $1 = $.derived(() => $.get(dnsRecs)
			? `Recommended DNS Records — ${$.get(dnsRecs).name}`
			: 'Recommended DNS Records');

		let $2 = $.derived(() => $.get(dnsRecs)?.managed_by_airsailer_dns
			? 'This domain is managed automatically by Airsailer DNS.'
			: 'Create these DNS records at your external DNS provider so traffic and Let’s Encrypt validation reach your application.');

		Dialog(node_8, {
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
				var fragment_3 = $.comment();
				var node_9 = $.first_child(fragment_3);

				{
					var consequent_7 = ($$anchor) => {
						var div_27 = root_15();
						var div_28 = $.child(div_27);
						var table_1 = $.child(div_28);
						var tbody_1 = $.sibling($.child(table_1));

						$.each(
							tbody_1,
							21,
							() => $.get(dnsRecs).records || [],
							$.index,
							($$anchor, rec) => {
								var tr_2 = root_13();
								var td_6 = $.child(tr_2);
								var span_5 = $.child(td_6);
								var text_8 = $.child(span_5, true);

								$.reset(span_5);
								$.reset(td_6);

								var td_7 = $.sibling(td_6);
								var text_9 = $.child(td_7, true);

								$.reset(td_7);

								var td_8 = $.sibling(td_7);
								var text_10 = $.child(td_8, true);

								$.reset(td_8);

								var td_9 = $.sibling(td_8);
								var text_11 = $.child(td_9, true);

								$.reset(td_9);

								var td_10 = $.sibling(td_9);
								var button_5 = $.child(td_10);

								$.reset(td_10);
								$.reset(tr_2);

								$.template_effect(() => {
									$.set_text(text_8, $.get(rec).rtype);
									$.set_text(text_9, $.get(rec).domain);
									$.set_text(text_10, $.get(rec).value);
									$.set_text(text_11, $.get(rec).ttl);
								});

								$.delegated('click', button_5, () => copyText($.get(rec).value, `${$.get(rec).rtype} record`));
								$.append($$anchor, tr_2);
							},
							($$anchor) => {
								var tr_3 = root_14();

								$.append($$anchor, tr_3);
							}
						);

						$.reset(tbody_1);
						$.reset(table_1);
						$.reset(div_28);

						var div_29 = $.sibling(div_28, 2);
						var button_6 = $.child(div_29);

						$.reset(div_29);
						$.reset(div_27);

						$.delegated('click', button_6, () => {
							$.set(dnsRecs, null);
						});

						$.append($$anchor, div_27);
					};

					$.if(node_9, ($$render) => {
						if ($.get(dnsRecs)) $$render(consequent_7);
					});
				}

				$.append($$anchor, fragment_3);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => $.set_text(text, `Active Applications (${$.get(projectProxies).length ?? ''})`));
	$.delegated('click', button, openCreate);
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown', 'change']);
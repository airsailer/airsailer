import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab } from "/components/store.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_html(`<div class="alert alert-destructive" role="alert"><div class="alert-title"> </div> <div class="alert-description"> </div></div>`);
var root_1 = $.from_html(`<tr><td class="as-mono" style="font-weight: 500"> </td><td><span class="badge badge-outline"> </span></td><td class="as-mono"> </td><td><button class="button button-destructive button-sm" type="button">Delete</button></td></tr>`);
var root_2 = $.from_html(`<tr><td colspan="4" class="as-muted">No certificates in this project yet.</td></tr>`);
var root_3 = $.from_html(`<div class="field"><label class="label" for="ct_p">Certificate PEM</label><textarea class="textarea as-mono" id="ct_p" rows="4" required=""></textarea></div> <div class="field"><label class="label" for="ct_k">Private Key PEM</label><textarea class="textarea as-mono" id="ct_k" rows="4" required=""></textarea></div>`, 1);
var root_4 = $.from_html(`<form><div class="field-group"><div class="field"><label class="label" for="ct_d">Domain</label><input class="input as-mono" id="ct_d" placeholder="app.example.com" required=""/></div> <div class="field"><label class="label" for="ct_m">Mode</label> <select class="select" id="ct_m"><option>ECDSA Self-Signed</option><option>Import Origin Certificate</option></select></div> <!> <div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Certificate</button></div></div></form>`);
var root_5 = $.from_html(`<header class="as-page-header"><div><h1 class="as-page-title">TLS Certificates</h1> <p class="as-page-desc">Private keys are encrypted at rest with AES-256-GCM bound to project AAD.</p></div> <div><button class="button button-sm" type="button">+ New Certificate</button></div></header> <!> <div class="card"><div class="card-header"><div class="card-title"> </div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Domain</th><th>Mode</th><th>Expires</th><th>Action</th></tr></thead><tbody></tbody></table></div></div></div> <!>`, 1);

export default function CertsView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let domain = $.state('');
	let mode = $.state('self_signed');
	let certPem = $.state('');
	let keyPem = $.state('');

	let projectCerts = $.derived(() => store.activeProject
		? store.data.certificates.filter((c) => c.project_id === store.activeProject)
		: store.data.certificates);

	function fmtCertDomains(c) {
		try {
			const arr = JSON.parse(c.domains_json || '[]');

			if (Array.isArray(arr) && arr.length) return arr.join(', ');
		} catch {}

		return c.id;
	}

	async function createCert(e) {
		e.preventDefault();

		const payload = {
			project_id: store.activeProject,
			domain: $.get(domain).trim(),
			mode: $.get(mode)
		};

		if ($.get(mode) === 'cloudflare_origin') {
			payload.fullchain_pem = $.get(certPem);
			payload.privkey_pem = $.get(keyPem);
		}

		try {
			await api('POST', '/api/v1/certificates', payload);
			$.set(showCreate, false);
			$.set(domain, '');
			$.set(certPem, '');
			$.set(keyPem, '');
			notify('Certificate created');
			await loadTab('certificates');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deleteCert(c) {
		const label = fmtCertDomains(c);

		openConfirm(`Delete certificate for '${label}'?`, 'Certificates referenced by active proxies cannot be deleted until detached.', 'Delete Certificate', async () => {
			try {
				await api('DELETE', `/api/v1/certificates/${encodeURIComponent(c.id)}`);
				notify(`Certificate '${label}' deleted`);
				await loadTab('certificates');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	var fragment = root_5();
	var header = $.first_child(fragment);
	var div = $.sibling($.child(header), 2);
	var button = $.child(div);

	$.reset(div);
	$.reset(header);

	var node = $.sibling(header, 2);

	{
		var consequent = ($$anchor) => {
			var div_1 = root();
			var div_2 = $.child(div_1);
			var text = $.child(div_2);

			$.reset(div_2);

			var div_3 = $.sibling(div_2, 2);
			var text_1 = $.child(div_3, true);

			$.reset(div_3);
			$.reset(div_1);

			$.template_effect(
				($0) => {
					$.set_text(text, `${store.data.expiring.length ?? ''} Certificate(s) Expiring Soon`);
					$.set_text(text_1, $0);
				},
				[
					() => store.data.expiring.map((c) => fmtCertDomains(c)).join(', ')
				]
			);

			$.append($$anchor, div_1);
		};

		$.if(node, ($$render) => {
			if (store.data.expiring.length > 0) $$render(consequent);
		});
	}

	var div_4 = $.sibling(node, 2);
	var div_5 = $.child(div_4);
	var div_6 = $.child(div_5);
	var text_2 = $.child(div_6);

	$.reset(div_6);
	$.reset(div_5);

	var div_7 = $.sibling(div_5, 2);
	var div_8 = $.child(div_7);
	var table = $.child(div_8);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => $.get(projectCerts),
		(c) => c.id,
		($$anchor, c) => {
			var tr = root_1();
			var td = $.child(tr);
			var text_3 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span = $.child(td_1);
			var text_4 = $.child(span, true);

			$.reset(span);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_5 = $.child(td_2, true);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var button_1 = $.child(td_3);

			$.reset(td_3);
			$.reset(tr);

			$.template_effect(
				($0, $1) => {
					$.set_text(text_3, $0);
					$.set_text(text_4, $.get(c).mode);
					$.set_text(text_5, $1);
				},
				[
					() => fmtCertDomains($.get(c)),
					() => $.get(c).expires_at
						? new Date($.get(c).expires_at).toISOString().slice(0, 10)
						: '—'
				]
			);

			$.delegated('click', button_1, () => deleteCert($.get(c)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_2();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_8);
	$.reset(div_7);
	$.reset(div_4);

	var node_1 = $.sibling(div_4, 2);

	Dialog(node_1, {
		get open() {
			return $.get(showCreate);
		},
		title: 'New TLS Certificate',
		onclose: () => {
			$.set(showCreate, false);
		},

		children: ($$anchor, $$slotProps) => {
			var form = root_4();
			var div_9 = $.child(form);
			var div_10 = $.child(div_9);
			var input = $.sibling($.child(div_10));

			$.remove_input_defaults(input);
			$.reset(div_10);

			var div_11 = $.sibling(div_10, 2);
			var select = $.sibling($.child(div_11), 2);
			var option = $.child(select);

			option.value = option.__value = 'self_signed';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'cloudflare_origin';
			$.reset(select);
			$.reset(div_11);

			var node_2 = $.sibling(div_11, 2);

			{
				var consequent_1 = ($$anchor) => {
					var fragment_1 = root_3();
					var div_12 = $.first_child(fragment_1);
					var textarea = $.sibling($.child(div_12));

					$.remove_textarea_child(textarea);
					$.reset(div_12);

					var div_13 = $.sibling(div_12, 2);
					var textarea_1 = $.sibling($.child(div_13));

					$.remove_textarea_child(textarea_1);
					$.reset(div_13);
					$.bind_value(textarea, () => $.get(certPem), ($$value) => $.set(certPem, $$value));
					$.bind_value(textarea_1, () => $.get(keyPem), ($$value) => $.set(keyPem, $$value));
					$.append($$anchor, fragment_1);
				};

				$.if(node_2, ($$render) => {
					if ($.get(mode) === 'cloudflare_origin') $$render(consequent_1);
				});
			}

			var div_14 = $.sibling(node_2, 2);
			var button_2 = $.child(div_14);

			$.next(2);
			$.reset(div_14);
			$.reset(div_9);
			$.reset(form);
			$.event('submit', form, createCert);
			$.bind_value(input, () => $.get(domain), ($$value) => $.set(domain, $$value));
			$.bind_select_value(select, () => $.get(mode), ($$value) => $.set(mode, $$value));

			$.delegated('click', button_2, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, form);
		},
		$$slots: { default: true }
	});

	$.template_effect(() => $.set_text(text_2, `Project Certificates (${$.get(projectCerts).length ?? ''})`));

	$.delegated('click', button, () => {
		$.set(showCreate, true);
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
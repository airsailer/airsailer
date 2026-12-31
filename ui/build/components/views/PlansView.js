import * as $ from 'svelte/internal/client';
import { store, api, notify, openConfirm, loadTab, fmtRam, fmtUsd } from "/components/store.js";

var root = $.from_html(`<tr><td class="as-mono" style="font-weight: 500"> </td><td><span> </span></td><td> </td><td><span class="badge badge-outline"> </span></td><td> </td><td> </td><td class="as-mono"> </td><td><span> </span></td><td><div class="cluster" style="--cluster-gap: 0.375rem"><button class="button button-outline button-sm" type="button">Edit</button> <button class="button button-destructive button-sm" type="button">Delete</button></div></td></tr>`);
var root_1 = $.from_html(`<tr><td colspan="9" class="as-muted">No server plans configured.</td></tr>`);
var root_2 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div> <div class="card-description">Set price to 0.00 if pricing is optional for this plan.</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="pl_name">Plan Name</label> <input class="input as-mono" id="pl_name" placeholder="cs.small" required=""/></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="pl_tier">Storage Tier</label> <select class="select" id="pl_tier"><option>Fast SSD / NVMe</option><option>Budget HDD</option></select></div></div> <div class="col col-1-2"><div class="field"><label class="label" for="pl_share">Internal CPU Share %</label> <select class="select" id="pl_share"><option>25% (Shared)</option><option>50% (Shared)</option><option>100% (Exclusive)</option></select></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-3"><div class="field"><label class="label" for="pl_vcpus">vCPUs</label> <input class="input" id="pl_vcpus" type="number" min="1" max="256" required=""/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="pl_ram">RAM (MB)</label> <input class="input" id="pl_ram" type="number" min="64" step="64" required=""/></div></div> <div class="col col-1-3"><div class="field"><label class="label" for="pl_disk">Disk (GB)</label> <input class="input" id="pl_disk" type="number" min="1" required=""/></div></div></div> <div class="section" style="--gap: 0.75rem"><div class="col col-1-2"><div class="field"><label class="label" for="pl_price">Monthly Price (USD, optional)</label> <input class="input as-mono" id="pl_price" type="number" step="0.01" min="0"/></div></div> <div class="col col-1-2" style="display: flex; align-items: end; padding-bottom: 0.5rem"><label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer"><input type="checkbox" class="checkbox"/> <span>Enabled</span></label></div></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit"> </button></div></div></form></div></div></div>`);
var root_3 = $.from_html(`<div class="stack" style="--stack-gap: 1rem"><div class="card"><div class="card-header"><div class="card-title">Pricing Visibility</div> <div class="card-description">Optional billing display — disable for private/self-hosted installations or enable to display monthly prices to customers.</div> <div class="card-action"><button class="button button-outline button-sm" type="button"> </button></div></div> <div class="card-content"><span> </span></div></div> <div class="card"><div class="card-header"><div class="card-title">Pre-Configured Server Plans</div> <div class="card-description">Fixed hardware packages (e.g. cs.small, cs.medium, cs.large) across Fast SSD/NVMe and Budget HDD tiers. Internal CPU share % is visible only to admins.</div> <div class="card-action"><button class="button button-sm" type="button">+ New Plan</button></div></div> <div class="card-content"><div class="table-wrap"><table class="table"><thead><tr><th>Plan Name</th><th>Tier</th><th>vCPUs</th><th>Internal CPU Share</th><th>RAM</th><th>Disk</th><th>Price / mo</th><th>Status</th><th>Actions</th></tr></thead><tbody></tbody></table></div></div></div> <div class="card"><div class="card-header"><div class="card-title">Flexible Resource Pricing (100% Exclusive Resources)</div> <div class="card-description">Unit prices applied when users configure independent exclusive CPUs, RAM, and Fast SSD or Cheap HDD storage. Set 0.00 for non-billed installs.</div></div> <div class="card-content"><form><div class="section" style="--gap: 0.75rem"><div class="col col-1-4"><div class="field"><label class="label" for="fp_cpu">Per Exclusive CPU ($/mo)</label> <input class="input as-mono" id="fp_cpu" type="number" step="0.01" min="0" required=""/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="fp_ram">Per GB RAM ($/mo)</label> <input class="input as-mono" id="fp_ram" type="number" step="0.01" min="0" required=""/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="fp_ssd">Per GB Fast SSD ($/mo)</label> <input class="input as-mono" id="fp_ssd" type="number" step="0.01" min="0" required=""/></div></div> <div class="col col-1-4"><div class="field"><label class="label" for="fp_hdd">Per GB Cheap HDD ($/mo)</label> <input class="input as-mono" id="fp_hdd" type="number" step="0.01" min="0" required=""/></div></div></div> <div style="margin-top: 0.75rem"><button class="button button-sm" type="submit">Save Flexible Pricing</button></div></form></div></div></div> <!>`, 1);

export default function PlansView($$anchor, $$props) {
	$.push($$props, true);

	let showCreate = $.state(false);
	let editingId = $.state('');

	// Create / Edit plan form state
	let pName = $.state('');

	let pTier = $.state('ssd');
	let pVcpus = $.state(1);
	let pShare = $.state(25);
	let pRam = $.state(2048);
	let pDisk = $.state(50);
	let pPriceUsd = $.state('10.00');
	let pEnabled = $.state(true);

	// Flexible pricing form state
	let fCpu = $.state($.proxy(((store.data.flexPricing?.cpu_cents_mo ?? 800) / 100).toFixed(2)));

	let fRam = $.state($.proxy(((store.data.flexPricing?.ram_gb_cents_mo ?? 400) / 100).toFixed(2)));
	let fSsd = $.state($.proxy(((store.data.flexPricing?.ssd_gb_cents_mo ?? 20) / 100).toFixed(2)));
	let fHdd = $.state($.proxy(((store.data.flexPricing?.hdd_gb_cents_mo ?? 5) / 100).toFixed(2)));

	$.user_effect(() => {
		if (store.data.flexPricing) {
			$.set(fCpu, ((store.data.flexPricing.cpu_cents_mo ?? 800) / 100).toFixed(2), true);
			$.set(fRam, ((store.data.flexPricing.ram_gb_cents_mo ?? 400) / 100).toFixed(2), true);
			$.set(fSsd, ((store.data.flexPricing.ssd_gb_cents_mo ?? 20) / 100).toFixed(2), true);
			$.set(fHdd, ((store.data.flexPricing.hdd_gb_cents_mo ?? 5) / 100).toFixed(2), true);
		}
	});

	function openNewPlan() {
		$.set(editingId, '');
		$.set(pName, '');
		$.set(pTier, 'ssd');
		$.set(pVcpus, 1);
		$.set(pShare, 25);
		$.set(pRam, 2048);
		$.set(pDisk, 50);
		$.set(pPriceUsd, '0.00');
		$.set(pEnabled, true);
		$.set(showCreate, true);
	}

	function openEditPlan(p) {
		$.set(editingId, p.id, true);
		$.set(pName, p.name, true);
		$.set(pTier, p.storage_tier, true);
		$.set(pVcpus, p.vcpus, true);
		$.set(pShare, p.cpu_share_pct ?? 100, true);
		$.set(pRam, p.ram_mb, true);
		$.set(pDisk, p.disk_gb, true);
		$.set(pPriceUsd, ((p.price_cents_mo ?? 0) / 100).toFixed(2), true);
		$.set(pEnabled, Boolean(p.enabled), true);
		$.set(showCreate, true);
	}

	async function savePlan(e) {
		e.preventDefault();

		const cents = Math.max(0, Math.round((parseFloat($.get(pPriceUsd)) || 0) * 100));

		const payload = {
			name: $.get(pName).trim(),
			storage_tier: $.get(pTier),
			vcpus: Number($.get(pVcpus)),
			cpu_share_pct: Number($.get(pShare)),
			ram_mb: Number($.get(pRam)),
			disk_gb: Number($.get(pDisk)),
			price_cents_mo: cents,
			enabled: Boolean($.get(pEnabled))
		};

		try {
			if ($.get(editingId)) {
				await api('PUT', '/api/v1/plans/' + encodeURIComponent($.get(editingId)), payload);
				notify(`Plan '${payload.name}' updated`);
			} else {
				await api('POST', '/api/v1/plans', payload);
				notify(`Plan '${payload.name}' created`);
			}

			$.set(showCreate, false);
			await loadTab('plans');
		} catch(err) {
			notify(err.message, true);
		}
	}

	function deletePlan(p) {
		openConfirm(`Delete plan '${p.name}'?`, 'Existing servers created from this plan are not affected, but tenants will no longer be able to select it.', 'Delete Plan', async () => {
			try {
				await api('DELETE', '/api/v1/plans/' + encodeURIComponent(p.id));
				notify(`Plan '${p.name}' deleted`);
				await loadTab('plans');
			} catch(err) {
				notify(err.message, true);
			}
		});
	}

	async function saveFlexiblePricing(e) {
		e.preventDefault();

		try {
			await api('PUT', '/api/v1/pricing/flexible', {
				cpu_cents_mo: Math.max(0, Math.round((parseFloat($.get(fCpu)) || 0) * 100)),
				ram_gb_cents_mo: Math.max(0, Math.round((parseFloat($.get(fRam)) || 0) * 100)),
				ssd_gb_cents_mo: Math.max(0, Math.round((parseFloat($.get(fSsd)) || 0) * 100)),
				hdd_gb_cents_mo: Math.max(0, Math.round((parseFloat($.get(fHdd)) || 0) * 100))
			});

			notify('Flexible resource pricing saved');
			await loadTab('plans');
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function toggleShowPricing() {
		const next = !store.features.show_pricing;

		try {
			await api('PUT', '/api/v1/admin/pricing/settings', { show_pricing: next });
			store.features.show_pricing = next;

			notify(next
				? 'Pricing is now visible to tenants'
				: 'Pricing hidden (private/self-hosted mode)');
		} catch(err) {
			notify(err.message, true);
		}
	}

	var fragment = root_3();
	var div = $.first_child(fragment);
	var div_1 = $.child(div);
	var div_2 = $.child(div_1);
	var div_3 = $.sibling($.child(div_2), 4);
	var button = $.child(div_3);
	var text = $.child(button, true);

	$.reset(button);
	$.reset(div_3);
	$.reset(div_2);

	var div_4 = $.sibling(div_2, 2);
	var span = $.child(div_4);
	var text_1 = $.child(span, true);

	$.reset(span);
	$.reset(div_4);
	$.reset(div_1);

	var div_5 = $.sibling(div_1, 2);
	var div_6 = $.child(div_5);
	var div_7 = $.sibling($.child(div_6), 4);
	var button_1 = $.child(div_7);

	$.reset(div_7);
	$.reset(div_6);

	var div_8 = $.sibling(div_6, 2);
	var div_9 = $.child(div_8);
	var table = $.child(div_9);
	var tbody = $.sibling($.child(table));

	$.each(
		tbody,
		21,
		() => store.data.plans,
		(p) => p.id,
		($$anchor, p) => {
			var tr = root();
			var td = $.child(tr);
			var text_2 = $.child(td, true);

			$.reset(td);

			var td_1 = $.sibling(td);
			var span_1 = $.child(td_1);
			var text_3 = $.child(span_1, true);

			$.reset(span_1);
			$.reset(td_1);

			var td_2 = $.sibling(td_1);
			var text_4 = $.child(td_2, true);

			$.reset(td_2);

			var td_3 = $.sibling(td_2);
			var span_2 = $.child(td_3);
			var text_5 = $.child(span_2);

			$.reset(span_2);
			$.reset(td_3);

			var td_4 = $.sibling(td_3);
			var text_6 = $.child(td_4, true);

			$.reset(td_4);

			var td_5 = $.sibling(td_4);
			var text_7 = $.child(td_5);

			$.reset(td_5);

			var td_6 = $.sibling(td_5);
			var text_8 = $.child(td_6, true);

			$.reset(td_6);

			var td_7 = $.sibling(td_6);
			var span_3 = $.child(td_7);
			var text_9 = $.child(span_3, true);

			$.reset(span_3);
			$.reset(td_7);

			var td_8 = $.sibling(td_7);
			var div_10 = $.child(td_8);
			var button_2 = $.child(div_10);
			var button_3 = $.sibling(button_2, 2);

			$.reset(div_10);
			$.reset(td_8);
			$.reset(tr);

			$.template_effect(
				($0, $1, $2) => {
					$.set_text(text_2, $.get(p).name);
					$.set_class(span_1, 1, `badge ${$.get(p).storage_tier === 'ssd' ? 'badge-secondary' : 'badge-outline'}`);
					$.set_text(text_3, $0);
					$.set_text(text_4, $.get(p).vcpus);
					$.set_text(text_5, `${$.get(p).cpu_share_pct ?? 100 ?? ''}%`);
					$.set_text(text_6, $1);
					$.set_text(text_7, `${$.get(p).disk_gb ?? ''} GB`);
					$.set_text(text_8, $2);
					$.set_class(span_3, 1, `badge ${$.get(p).enabled ? 'badge-secondary' : 'badge-destructive'}`);
					$.set_text(text_9, $.get(p).enabled ? 'Enabled' : 'Disabled');
				},
				[
					() => $.get(p).storage_tier.toUpperCase(),
					() => fmtRam($.get(p).ram_mb),
					() => $.get(p).price_cents_mo > 0 ? fmtUsd($.get(p).price_cents_mo) : 'Optional ($0)'
				]
			);

			$.delegated('click', button_2, () => openEditPlan($.get(p)));
			$.delegated('click', button_3, () => deletePlan($.get(p)));
			$.append($$anchor, tr);
		},
		($$anchor) => {
			var tr_1 = root_1();

			$.append($$anchor, tr_1);
		}
	);

	$.reset(tbody);
	$.reset(table);
	$.reset(div_9);
	$.reset(div_8);
	$.reset(div_5);

	var div_11 = $.sibling(div_5, 2);
	var div_12 = $.sibling($.child(div_11), 2);
	var form = $.child(div_12);
	var div_13 = $.child(form);
	var div_14 = $.child(div_13);
	var div_15 = $.child(div_14);
	var input = $.sibling($.child(div_15), 2);

	$.remove_input_defaults(input);
	$.reset(div_15);
	$.reset(div_14);

	var div_16 = $.sibling(div_14, 2);
	var div_17 = $.child(div_16);
	var input_1 = $.sibling($.child(div_17), 2);

	$.remove_input_defaults(input_1);
	$.reset(div_17);
	$.reset(div_16);

	var div_18 = $.sibling(div_16, 2);
	var div_19 = $.child(div_18);
	var input_2 = $.sibling($.child(div_19), 2);

	$.remove_input_defaults(input_2);
	$.reset(div_19);
	$.reset(div_18);

	var div_20 = $.sibling(div_18, 2);
	var div_21 = $.child(div_20);
	var input_3 = $.sibling($.child(div_21), 2);

	$.remove_input_defaults(input_3);
	$.reset(div_21);
	$.reset(div_20);
	$.reset(div_13);
	$.next(2);
	$.reset(form);
	$.reset(div_12);
	$.reset(div_11);
	$.reset(div);

	var node = $.sibling(div, 2);

	{
		var consequent = ($$anchor) => {
			var div_22 = root_2();
			var div_23 = $.child(div_22);
			var div_24 = $.child(div_23);
			var div_25 = $.child(div_24);
			var text_10 = $.child(div_25, true);

			$.reset(div_25);
			$.next(2);
			$.reset(div_24);

			var div_26 = $.sibling(div_24, 2);
			var form_1 = $.child(div_26);
			var div_27 = $.child(form_1);
			var div_28 = $.child(div_27);
			var input_4 = $.sibling($.child(div_28), 2);

			$.remove_input_defaults(input_4);
			$.reset(div_28);

			var div_29 = $.sibling(div_28, 2);
			var div_30 = $.child(div_29);
			var div_31 = $.child(div_30);
			var select = $.sibling($.child(div_31), 2);
			var option = $.child(select);

			option.value = option.__value = 'ssd';

			var option_1 = $.sibling(option);

			option_1.value = option_1.__value = 'hdd';
			$.reset(select);
			$.reset(div_31);
			$.reset(div_30);

			var div_32 = $.sibling(div_30, 2);
			var div_33 = $.child(div_32);
			var select_1 = $.sibling($.child(div_33), 2);
			var option_2 = $.child(select_1);

			option_2.value = option_2.__value = 25;

			var option_3 = $.sibling(option_2);

			option_3.value = option_3.__value = 50;

			var option_4 = $.sibling(option_3);

			option_4.value = option_4.__value = 100;
			$.reset(select_1);
			$.reset(div_33);
			$.reset(div_32);
			$.reset(div_29);

			var div_34 = $.sibling(div_29, 2);
			var div_35 = $.child(div_34);
			var div_36 = $.child(div_35);
			var input_5 = $.sibling($.child(div_36), 2);

			$.remove_input_defaults(input_5);
			$.reset(div_36);
			$.reset(div_35);

			var div_37 = $.sibling(div_35, 2);
			var div_38 = $.child(div_37);
			var input_6 = $.sibling($.child(div_38), 2);

			$.remove_input_defaults(input_6);
			$.reset(div_38);
			$.reset(div_37);

			var div_39 = $.sibling(div_37, 2);
			var div_40 = $.child(div_39);
			var input_7 = $.sibling($.child(div_40), 2);

			$.remove_input_defaults(input_7);
			$.reset(div_40);
			$.reset(div_39);
			$.reset(div_34);

			var div_41 = $.sibling(div_34, 2);
			var div_42 = $.child(div_41);
			var div_43 = $.child(div_42);
			var input_8 = $.sibling($.child(div_43), 2);

			$.remove_input_defaults(input_8);
			$.reset(div_43);
			$.reset(div_42);

			var div_44 = $.sibling(div_42, 2);
			var label = $.child(div_44);
			var input_9 = $.child(label);

			$.remove_input_defaults(input_9);
			$.next(2);
			$.reset(label);
			$.reset(div_44);
			$.reset(div_41);

			var div_45 = $.sibling(div_41, 2);
			var button_4 = $.child(div_45);
			var button_5 = $.sibling(button_4, 2);
			var text_11 = $.child(button_5, true);

			$.reset(button_5);
			$.reset(div_45);
			$.reset(div_27);
			$.reset(form_1);
			$.reset(div_26);
			$.reset(div_23);
			$.reset(div_22);

			$.template_effect(() => {
				$.set_attribute(div_22, 'aria-label', $.get(editingId) ? 'Edit Server Plan' : 'New Server Plan');
				$.set_text(text_10, $.get(editingId) ? 'Edit Server Plan' : 'New Server Plan');
				$.set_text(text_11, $.get(editingId) ? 'Save Changes' : 'Create Plan');
			});

			$.event('submit', form_1, savePlan);
			$.bind_value(input_4, () => $.get(pName), ($$value) => $.set(pName, $$value));
			$.bind_select_value(select, () => $.get(pTier), ($$value) => $.set(pTier, $$value));
			$.bind_select_value(select_1, () => $.get(pShare), ($$value) => $.set(pShare, $$value));
			$.bind_value(input_5, () => $.get(pVcpus), ($$value) => $.set(pVcpus, $$value));
			$.bind_value(input_6, () => $.get(pRam), ($$value) => $.set(pRam, $$value));
			$.bind_value(input_7, () => $.get(pDisk), ($$value) => $.set(pDisk, $$value));
			$.bind_value(input_8, () => $.get(pPriceUsd), ($$value) => $.set(pPriceUsd, $$value));
			$.bind_checked(input_9, () => $.get(pEnabled), ($$value) => $.set(pEnabled, $$value));

			$.delegated('click', button_4, () => {
				$.set(showCreate, false);
			});

			$.append($$anchor, div_22);
		};

		$.if(node, ($$render) => {
			if ($.get(showCreate)) $$render(consequent);
		});
	}

	$.template_effect(() => {
		$.set_text(text, store.features.show_pricing ? 'Hide Pricing' : 'Show Pricing');
		$.set_class(span, 1, `badge ${store.features.show_pricing ? 'badge-secondary' : 'badge-outline'}`);

		$.set_text(text_1, store.features.show_pricing
			? 'Prices Visible to Tenants'
			: 'Prices Hidden (Self-Hosted Mode)');
	});

	$.delegated('click', button, toggleShowPricing);
	$.delegated('click', button_1, openNewPlan);
	$.event('submit', form, saveFlexiblePricing);
	$.bind_value(input, () => $.get(fCpu), ($$value) => $.set(fCpu, $$value));
	$.bind_value(input_1, () => $.get(fRam), ($$value) => $.set(fRam, $$value));
	$.bind_value(input_2, () => $.get(fSsd), ($$value) => $.set(fSsd, $$value));
	$.bind_value(input_3, () => $.get(fHdd), ($$value) => $.set(fHdd, $$value));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click']);
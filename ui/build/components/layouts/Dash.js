import * as $ from 'svelte/internal/client';
import { onMount } from 'svelte';
import { route } from "/_alumna/runtime.js";

import {
	store,
	api,
	ensureBoot,
	loadTab,
	notify,
	clearToast,
	closeConfirm,
	tabForPath
} from "/components/store.js";

import { on_menu_toggle, menu_keydown } from "/components/ui/Place.js";

var root = $.from_html(`<span class="badge badge-destructive" style="position: absolute; top: 0; right: 0; font-size: 0.65rem; padding: 0 0.3rem"> </span>`);
var root_1 = $.from_html(`<button class="button button-ghost button-sm" type="button">Mark all read</button>`);
var root_2 = $.from_html(`<div><div style="font-size: var(--text-xs); font-weight: 600"> </div> <div class="as-muted" style="font-size: var(--text-xs)"> </div></div>`);
var root_3 = $.from_html(`<div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>`);
var root_4 = $.from_html(`<div class="alert" role="alert"><div class="alert-title">Bootstrap Mode — No Tether Device Enrolled</div> <div class="alert-description">Direct Web UI login is temporarily allowed for super_admin only. Enroll your workstation under <a class="button button-link button-sm" href="/admin/tether">Access &amp; System → Tether</a> to automatically lock all admin and staff logins to airsailer-tether mTLS.</div></div>`);
var root_5 = $.from_html(`<div role="status"><div class="cluster" style="justify-content: space-between; align-items: center"><span> </span> <button class="button button-ghost button-sm" type="button">✕</button></div></div>`);
var root_6 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div> <div class="card-description"> </div></div> <div class="card-content"><div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button button-destructive" type="button"> </button></div></div></div></div>`);
var root_7 = $.from_html(`<div class="shell"><button class="shell-backdrop" type="button" tabindex="-1" aria-label="Close menu"></button> <!> <div class="shell-main"><header class="topbar"><button class="button button-ghost button-icon shell-fold" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg> <span class="sr-only"> </span></button> <button class="button button-ghost button-icon shell-menu" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg> <span class="sr-only">Open menu</span></button> <hr class="separator separator-vertical" style="height: 1rem"/> <nav aria-label="breadcrumb" style="flex: 1"><ol class="breadcrumb"><li> </li> <li class="breadcrumb-sep" aria-hidden="true">/</li> <li aria-current="page"> </li></ol></nav> <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center"><button class="button button-ghost button-icon" type="button" popovertarget="as-notif-pop" aria-label="Notifications" style="position: relative"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg> <!></button> <div id="as-notif-pop" popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end" style="min-width: 19rem; max-height: 22rem; overflow-y: auto; padding: 0.5rem"><div class="cluster" style="justify-content: space-between; padding: 0.25rem 0.375rem"><strong style="font-size: var(--text-sm)">Notifications</strong> <!></div> <hr class="menu-sep"/> <!></div> <button class="button button-ghost button-icon" type="button" aria-label="Refresh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"></path><polyline points="21 3 21 8 16 8"></polyline></svg></button></div></header> <div class="shell-body"><div class="stack" style="--stack-gap: 1rem"><!> <!> <!></div></div></div></div> <!>`, 1);

export default function Dash($$anchor, $$props) {
	$.push($$props, true);

	const TAB_TITLES = {
		nodes: 'Nodes & Telemetry',
		templates: 'OS Templates',
		plans: 'Plans & Pricing',
		admin_dns: 'DNS Service (Admin)',
		admin_ops: 'Email & Support (Admin)',
		computing: 'Cloud Servers',
		dns: 'Managed DNS',
		applications: 'Applications',
		databases: 'Databases',
		cache: 'Cache & Events',
		storage: 'Object Storage',
		certificates: 'Certificates',
		support: 'Support',
		tether: 'Tether Devices',
		orgs: 'Organizations',
		users: 'Users',
		audit: 'Audit Log',
		profile: 'Profile & Security'
	};

	let currentTab = $.derived(() => tabForPath(route.path));
	let activeProjObj = $.derived(() => store.projects.find((p) => p.id === store.activeProject) || store.projects[0] || null);
	let unreadCount = $.derived(() => store.data.notifications.filter((n) => !n.read).length);

	onMount(() => {
		ensureBoot();
	});

	$.user_effect(() => {
		const t = tabForPath(route.path);

		store.tab = t;
		loadTab(t);
	});

	async function markAllNotificationsRead() {
		try {
			await api('POST', '/api/v1/notifications/read-all');
			store.data.notifications = store.data.notifications.map((n) => ({ ...n, read: true }));
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function runConfirm() {
		const fn = store.confirm?.onConfirm;

		closeConfirm();

		if (typeof fn === 'function') await fn();
	}

	var fragment = root_7();
	var div = $.first_child(fragment);
	var button = $.child(div);
	var node = $.sibling(button, 2);

	$.snippet(node, () => $$props.sidebar ?? $.noop);

	var div_1 = $.sibling(node, 2);
	var header = $.child(div_1);
	var button_1 = $.child(header);
	var span = $.sibling($.child(button_1), 2);
	var text = $.child(span, true);

	$.reset(span);
	$.reset(button_1);

	var button_2 = $.sibling(button_1, 2);
	var nav = $.sibling(button_2, 4);
	var ol = $.child(nav);
	var li = $.child(ol);
	var text_1 = $.child(li, true);

	$.reset(li);

	var li_1 = $.sibling(li, 4);
	var text_2 = $.child(li_1, true);

	$.reset(li_1);
	$.reset(ol);
	$.reset(nav);

	var div_2 = $.sibling(nav, 2);
	var button_3 = $.child(div_2);
	var node_1 = $.sibling($.child(button_3), 2);

	{
		var consequent = ($$anchor) => {
			var span_1 = root();
			var text_3 = $.child(span_1, true);

			$.reset(span_1);
			$.template_effect(() => $.set_text(text_3, $.get(unreadCount)));
			$.append($$anchor, span_1);
		};

		$.if(node_1, ($$render) => {
			if ($.get(unreadCount) > 0) $$render(consequent);
		});
	}

	$.reset(button_3);

	var div_3 = $.sibling(button_3, 2);
	var div_4 = $.child(div_3);
	var node_2 = $.sibling($.child(div_4), 2);

	{
		var consequent_1 = ($$anchor) => {
			var button_4 = root_1();

			$.delegated('click', button_4, markAllNotificationsRead);
			$.append($$anchor, button_4);
		};

		$.if(node_2, ($$render) => {
			if ($.get(unreadCount) > 0) $$render(consequent_1);
		});
	}

	$.reset(div_4);

	var node_3 = $.sibling(div_4, 4);

	$.each(
		node_3,
		17,
		() => store.data.notifications,
		(n) => n.id,
		($$anchor, n) => {
			var div_5 = root_2();
			var div_6 = $.child(div_5);
			var text_4 = $.child(div_6, true);

			$.reset(div_6);

			var div_7 = $.sibling(div_6, 2);
			var text_5 = $.child(div_7, true);

			$.reset(div_7);
			$.reset(div_5);

			$.template_effect(() => {
				$.set_style(div_5, `padding: 0.375rem; border-radius: var(--radius-sm); opacity: ${$.get(n).read ? 0.65 : 1}`);
				$.set_text(text_4, $.get(n).title);
				$.set_text(text_5, $.get(n).body);
			});

			$.append($$anchor, div_5);
		},
		($$anchor) => {
			var div_8 = root_3();

			$.append($$anchor, div_8);
		}
	);

	$.reset(div_3);

	var button_5 = $.sibling(div_3, 2);

	$.reset(div_2);
	$.reset(header);

	var div_9 = $.sibling(header, 2);
	var div_10 = $.child(div_9);
	var node_4 = $.child(div_10);

	{
		var consequent_2 = ($$anchor) => {
			var div_11 = root_4();

			$.append($$anchor, div_11);
		};

		$.if(node_4, ($$render) => {
			if (store.me?.tether_bootstrap_warning) $$render(consequent_2);
		});
	}

	var node_5 = $.sibling(node_4, 2);

	{
		var consequent_3 = ($$anchor) => {
			var div_12 = root_5();
			var div_13 = $.child(div_12);
			var span_2 = $.child(div_13);
			var text_6 = $.child(span_2, true);

			$.reset(span_2);

			var button_6 = $.sibling(span_2, 2);

			$.reset(div_13);
			$.reset(div_12);

			$.template_effect(() => {
				$.set_class(div_12, 1, `alert ${store.toast.isErr ? 'alert-destructive' : ''}`);
				$.set_text(text_6, store.toast.msg);
			});

			$.delegated('click', button_6, function (...$$args) {
				clearToast?.apply(this, $$args);
			});

			$.append($$anchor, div_12);
		};

		$.if(node_5, ($$render) => {
			if (store.toast) $$render(consequent_3);
		});
	}

	var node_6 = $.sibling(node_5, 2);

	$.snippet(node_6, () => $$props.content ?? $.noop);
	$.reset(div_10);
	$.reset(div_9);
	$.reset(div_1);
	$.reset(div);

	var node_7 = $.sibling(div, 2);

	{
		var consequent_4 = ($$anchor) => {
			var div_14 = root_6();
			var div_15 = $.child(div_14);
			var div_16 = $.child(div_15);
			var div_17 = $.child(div_16);
			var text_7 = $.child(div_17, true);

			$.reset(div_17);

			var div_18 = $.sibling(div_17, 2);
			var text_8 = $.child(div_18, true);

			$.reset(div_18);
			$.reset(div_16);

			var div_19 = $.sibling(div_16, 2);
			var div_20 = $.child(div_19);
			var button_7 = $.child(div_20);
			var button_8 = $.sibling(button_7, 2);
			var text_9 = $.child(button_8, true);

			$.reset(button_8);
			$.reset(div_20);
			$.reset(div_19);
			$.reset(div_15);
			$.reset(div_14);

			$.template_effect(() => {
				$.set_attribute(div_14, 'aria-label', store.confirm.title);
				$.set_text(text_7, store.confirm.title);
				$.set_text(text_8, store.confirm.desc);
				$.set_text(text_9, store.confirm.confirmLabel || 'Confirm');
			});

			$.delegated('click', button_7, function (...$$args) {
				closeConfirm?.apply(this, $$args);
			});

			$.delegated('click', button_8, runConfirm);
			$.append($$anchor, div_14);
		};

		$.if(node_7, ($$render) => {
			if (store.confirm) $$render(consequent_4);
		});
	}

	$.template_effect(() => {
		$.set_attribute(div, 'data-open', store.sidebarOpen ? 'true' : undefined);
		$.set_attribute(div, 'data-collapsed', store.sidebarCollapsed ? 'true' : undefined);
		$.set_attribute(button_1, 'aria-pressed', store.sidebarCollapsed);
		$.set_text(text, store.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
		$.set_attribute(button_2, 'aria-expanded', store.sidebarOpen);
		$.set_text(text_1, $.get(activeProjObj)?.name || 'Airsailer');
		$.set_text(text_2, TAB_TITLES[$.get(currentTab)] || $.get(currentTab));
	});

	$.delegated('click', button, () => {
		store.sidebarOpen = false;
	});

	$.delegated('click', button_1, () => {
		store.sidebarCollapsed = !store.sidebarCollapsed;
	});

	$.delegated('click', button_2, () => {
		store.sidebarOpen = !store.sidebarOpen;
	});

	$.event('toggle', div_3, function (...$$args) {
		on_menu_toggle?.apply(this, $$args);
	});

	$.delegated('keydown', div_3, function (...$$args) {
		menu_keydown?.apply(this, $$args);
	});

	$.delegated('click', button_5, () => loadTab($.get(currentTab)));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown']);
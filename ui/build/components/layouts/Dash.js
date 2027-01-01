import * as $ from 'svelte/internal/client';
import { onMount, untrack } from 'svelte';
import { route } from "/_alumna/runtime.js";

import {
	store,
	api,
	ensureBoot,
	loadTab,
	notify,
	clearToast,
	closeConfirm,
	tabForPath,
	toggleSidebarCollapsed,
	toggleTheme,
	exitActAs,
	isAdmin
} from "/components/store.js";

import { goto } from "/_alumna/runtime.js";
import { on_menu_toggle, menu_keydown } from "/components/ui/Place.js";
import Dialog from "/components/ui/Dialog.js";

var root = $.from_svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>`);
var root_1 = $.from_svg(`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>`);
var root_2 = $.from_html(`<span class="badge badge-destructive" style="position: absolute; top: 0; right: 0; font-size: 0.65rem; padding: 0 0.3rem"> </span>`);
var root_3 = $.from_html(`<button class="button button-ghost button-sm" type="button">Mark all read</button>`);
var root_4 = $.from_html(`<button type="button" class="menu-item" style="width: 100%; justify-content: space-between; margin-bottom: 0.25rem"><span>Unread Support Tickets</span> <span class="badge badge-destructive"> </span></button> <hr class="menu-sep"/>`, 1);
var root_5 = $.from_html(`<button type="button"><div class="cluster" style="justify-content: space-between; gap: 0.375rem"><div style="font-size: var(--text-xs); font-weight: 600"> </div> <span class="badge badge-outline" style="font-size: 0.62rem"> </span></div> <div class="as-muted" style="font-size: var(--text-xs)"> </div></button>`);
var root_6 = $.from_html(`<div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>`);
var root_7 = $.from_html(`<div class="alert" role="status"><div class="cluster" style="justify-content: space-between; align-items: center; gap: 0.75rem; flex-wrap: wrap"><div><div class="alert-title"> </div> <div class="alert-description">Cloud resources and projects are scoped to this customer. All actions are audited under your staff account.</div></div> <button class="button button-outline button-sm" type="button">Exit Account View</button></div></div>`);
var root_8 = $.from_html(`<div class="alert" role="alert"><div class="alert-title">Bootstrap Mode — No Tether Device Enrolled</div> <div class="alert-description">Direct Web UI login is temporarily allowed for super_admin only. Enroll your workstation under <a class="button button-link button-sm" href="/admin/tether">Users &amp; Access → Tether</a> to automatically lock all admin and staff logins to airsailer-tether mTLS.</div></div>`);
var root_9 = $.from_html(`<div class="toast"><span> </span> <button class="button button-ghost button-sm" type="button" aria-label="Dismiss">✕</button></div>`);
var root_10 = $.from_html(`<div class="dialog-footer"><button class="button button-outline" type="button">Cancel</button> <button class="button button-destructive" type="button"> </button></div>`);
var root_11 = $.from_html(`<div class="shell"><button class="shell-backdrop" type="button" tabindex="-1" aria-label="Close menu"></button> <!> <div class="shell-main"><header class="topbar"><button class="button button-ghost button-icon shell-fold" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg> <span class="sr-only"> </span></button> <button class="button button-ghost button-icon shell-menu" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg> <span class="sr-only">Open menu</span></button> <hr class="separator separator-vertical" style="height: 1rem"/> <nav aria-label="breadcrumb" style="flex: 1; min-width: 0; overflow: hidden"><ol class="breadcrumb"><li> </li> <li class="breadcrumb-sep" aria-hidden="true">/</li> <li aria-current="page"> </li></ol></nav> <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center; flex-wrap: nowrap; flex-shrink: 0"><button class="button button-ghost button-icon" type="button"><!></button> <button class="button button-ghost button-icon" type="button" popovertarget="as-notif-pop" aria-label="Notifications" style="position: relative"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg> <!></button> <div id="as-notif-pop" popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end" style="width: min(19rem, calc(100vw - 1rem)); min-width: 0; max-height: 22rem; overflow-y: auto; padding: 0.5rem"><div class="cluster" style="justify-content: space-between; padding: 0.25rem 0.375rem"><strong style="font-size: var(--text-sm)">Alerts &amp; Notifications</strong> <!></div> <hr class="menu-sep"/> <!> <!></div> <button class="button button-ghost button-icon" type="button" aria-label="Refresh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"></path><polyline points="21 3 21 8 16 8"></polyline></svg></button></div></header> <div class="shell-body"><div class="stack" style="--stack-gap: 1rem"><!> <!> <!></div></div></div></div> <!> <!>`, 1);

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
		roles: 'Staff Roles',
		audit: 'Audit Log',
		profile: 'Profile & Security'
	};

	const PATH_TITLES = {
		'/admin/ips': 'Public IP Pools',
		'/admin/backups': 'Backup Service',
		'/admin/email': 'Email (SMTP)',
		'/admin/support': 'Support Desk',
		'/admin/ops': 'Platform Services'
	};

	let currentTab = $.derived(() => tabForPath(route.path));
	let currentTitle = $.derived(() => PATH_TITLES[route.path] || TAB_TITLES[$.get(currentTab)] || $.get(currentTab));
	let activeProjObj = $.derived(() => store.projects.find((p) => p.id === store.activeProject) || store.projects[0] || null);
	let unreadNotifCount = $.derived(() => store.data.notifications.filter((n) => !n.read).length);
	let unreadSupportCount = $.derived(() => Number(store.me?.unread_support || 0));
	let unreadCount = $.derived(() => $.get(unreadNotifCount) + $.get(unreadSupportCount));

	onMount(() => {
		ensureBoot();
	});

	$.user_effect(() => {
		const t = tabForPath(route.path);
		const paramId = route.params?.id || '';

		if (typeof document !== 'undefined') {
			document.title = `${PATH_TITLES[route.path] || TAB_TITLES[t] || t} — Airsailer`;
		}

		untrack(() => {
			store.tab = t;
			loadTab(t, false, paramId);
		});
	});

	async function openNotification(n) {
		if (!n.read) {
			store.data.notifications = store.data.notifications.map((x) => x.id === n.id ? { ...x, read: true } : x);
			api('POST', `/api/v1/notifications/${encodeURIComponent(n.id)}/read`).catch(() => {});
		}

		if (n.kind === 'support') {
			document.getElementById('as-notif-pop')?.hidePopover?.();
			goto('/support');
		}
	}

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

	var fragment = root_11();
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
	var node_1 = $.child(button_3);

	{
		var consequent = ($$anchor) => {
			var svg = root();

			$.append($$anchor, svg);
		};

		var alternate = ($$anchor) => {
			var svg_1 = root_1();

			$.append($$anchor, svg_1);
		};

		$.if(node_1, ($$render) => {
			if (store.theme === 'dark') $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.reset(button_3);

	var button_4 = $.sibling(button_3, 2);
	var node_2 = $.sibling($.child(button_4), 2);

	{
		var consequent_1 = ($$anchor) => {
			var span_1 = root_2();
			var text_3 = $.child(span_1, true);

			$.reset(span_1);
			$.template_effect(() => $.set_text(text_3, $.get(unreadCount)));
			$.append($$anchor, span_1);
		};

		$.if(node_2, ($$render) => {
			if ($.get(unreadCount) > 0) $$render(consequent_1);
		});
	}

	$.reset(button_4);

	var div_3 = $.sibling(button_4, 2);
	var div_4 = $.child(div_3);
	var node_3 = $.sibling($.child(div_4), 2);

	{
		var consequent_2 = ($$anchor) => {
			var button_5 = root_3();

			$.delegated('click', button_5, markAllNotificationsRead);
			$.append($$anchor, button_5);
		};

		$.if(node_3, ($$render) => {
			if ($.get(unreadNotifCount) > 0) $$render(consequent_2);
		});
	}

	$.reset(div_4);

	var node_4 = $.sibling(div_4, 4);

	{
		var consequent_3 = ($$anchor) => {
			var fragment_1 = root_4();
			var button_6 = $.first_child(fragment_1);
			var span_2 = $.sibling($.child(button_6), 2);
			var text_4 = $.child(span_2, true);

			$.reset(span_2);
			$.reset(button_6);
			$.next(2);
			$.template_effect(() => $.set_text(text_4, $.get(unreadSupportCount)));

			$.delegated('click', button_6, () => {
				document.getElementById('as-notif-pop')?.hidePopover?.();
				goto('/support');
			});

			$.append($$anchor, fragment_1);
		};

		$.if(node_4, ($$render) => {
			if ($.get(unreadSupportCount) > 0) $$render(consequent_3);
		});
	}

	var node_5 = $.sibling(node_4, 2);

	$.each(
		node_5,
		17,
		() => store.data.notifications,
		(n) => n.id,
		($$anchor, n) => {
			var button_7 = root_5();
			var div_5 = $.child(button_7);
			var div_6 = $.child(div_5);
			var text_5 = $.child(div_6, true);

			$.reset(div_6);

			var span_3 = $.sibling(div_6, 2);
			var text_6 = $.child(span_3, true);

			$.reset(span_3);
			$.reset(div_5);

			var div_7 = $.sibling(div_5, 2);
			var text_7 = $.child(div_7, true);

			$.reset(div_7);
			$.reset(button_7);

			$.template_effect(() => {
				$.set_style(button_7, `display: block; width: 100%; text-align: left; background: none; border: 0; cursor: pointer; padding: 0.375rem; border-radius: var(--radius-sm); opacity: ${$.get(n).read ? 0.65 : 1}`);
				$.set_text(text_5, $.get(n).title);
				$.set_text(text_6, $.get(n).kind);
				$.set_text(text_7, $.get(n).body);
			});

			$.delegated('click', button_7, () => openNotification($.get(n)));
			$.append($$anchor, button_7);
		},
		($$anchor) => {
			var div_8 = root_6();

			$.append($$anchor, div_8);
		}
	);

	$.reset(div_3);

	var button_8 = $.sibling(div_3, 2);

	$.reset(div_2);
	$.reset(header);

	var div_9 = $.sibling(header, 2);
	var div_10 = $.child(div_9);
	var node_6 = $.child(div_10);

	{
		var consequent_4 = ($$anchor) => {
			var div_11 = root_7();
			var div_12 = $.child(div_11);
			var div_13 = $.child(div_12);
			var div_14 = $.child(div_13);
			var text_8 = $.child(div_14);

			$.reset(div_14);
			$.next(2);
			$.reset(div_13);

			var button_9 = $.sibling(div_13, 2);

			$.reset(div_12);
			$.reset(div_11);
			$.template_effect(() => $.set_text(text_8, `Viewing Customer Account: ${store.me.acting_as_email ?? ''}`));

			$.delegated('click', button_9, async () => {
				try {
					await exitActAs();
					goto(isAdmin() ? '/admin/users' : '/support');
				} catch(err) {
					notify(err.message, true);
				}
			});

			$.append($$anchor, div_11);
		};

		$.if(node_6, ($$render) => {
			if (store.me?.acting_as_user_id) $$render(consequent_4);
		});
	}

	var node_7 = $.sibling(node_6, 2);

	{
		var consequent_5 = ($$anchor) => {
			var div_15 = root_8();

			$.append($$anchor, div_15);
		};

		$.if(node_7, ($$render) => {
			if (store.me?.tether_bootstrap_warning) $$render(consequent_5);
		});
	}

	var node_8 = $.sibling(node_7, 2);

	$.snippet(node_8, () => $$props.content ?? $.noop);
	$.reset(div_10);
	$.reset(div_9);
	$.reset(div_1);
	$.reset(div);

	var node_9 = $.sibling(div, 2);

	{
		var consequent_6 = ($$anchor) => {
			var div_16 = root_9();
			var span_4 = $.child(div_16);
			var text_9 = $.child(span_4, true);

			$.reset(span_4);

			var button_10 = $.sibling(span_4, 2);

			$.reset(div_16);

			$.template_effect(() => {
				$.set_attribute(div_16, 'role', store.toast.isErr ? 'alert' : 'status');

				$.set_style(div_16, store.toast.isErr
					? 'border: 1px solid var(--destructive); color: var(--destructive)'
					: '');

				$.set_text(text_9, store.toast.msg);
			});

			$.delegated('click', button_10, function (...$$args) {
				clearToast?.apply(this, $$args);
			});

			$.append($$anchor, div_16);
		};

		$.if(node_9, ($$render) => {
			if (store.toast) $$render(consequent_6);
		});
	}

	var node_10 = $.sibling(node_9, 2);

	{
		let $0 = $.derived(() => Boolean(store.confirm));
		let $1 = $.derived(() => store.confirm?.title || '');
		let $2 = $.derived(() => store.confirm?.desc || '');

		Dialog(node_10, {
			get open() {
				return $.get($0);
			},

			get title() {
				return $.get($1);
			},

			get description() {
				return $.get($2);
			},
			maxWidth: '28rem',
			get onclose() {
				return closeConfirm;
			},

			children: ($$anchor, $$slotProps) => {
				var div_17 = root_10();
				var button_11 = $.child(div_17);
				var button_12 = $.sibling(button_11, 2);
				var text_10 = $.child(button_12, true);

				$.reset(button_12);
				$.reset(div_17);
				$.template_effect(() => $.set_text(text_10, store.confirm?.confirmLabel || 'Confirm'));

				$.delegated('click', button_11, function (...$$args) {
					closeConfirm?.apply(this, $$args);
				});

				$.delegated('click', button_12, runConfirm);
				$.append($$anchor, div_17);
			},
			$$slots: { default: true }
		});
	}

	$.template_effect(() => {
		$.set_attribute(div, 'data-open', store.sidebarOpen ? 'true' : undefined);
		$.set_attribute(div, 'data-collapsed', store.sidebarCollapsed ? 'true' : undefined);
		$.set_attribute(button_1, 'aria-pressed', store.sidebarCollapsed);
		$.set_text(text, store.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
		$.set_attribute(button_2, 'aria-expanded', store.sidebarOpen);
		$.set_text(text_1, $.get(activeProjObj)?.name || 'Airsailer');
		$.set_text(text_2, $.get(currentTitle));
		$.set_attribute(button_3, 'aria-label', store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
		$.set_attribute(button_3, 'title', store.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
	});

	$.delegated('click', button, () => {
		store.sidebarOpen = false;
	});

	$.delegated('click', button_1, function (...$$args) {
		toggleSidebarCollapsed?.apply(this, $$args);
	});

	$.delegated('click', button_2, () => {
		store.sidebarOpen = !store.sidebarOpen;
	});

	$.delegated('click', button_3, function (...$$args) {
		toggleTheme?.apply(this, $$args);
	});

	$.event('toggle', div_3, function (...$$args) {
		on_menu_toggle?.apply(this, $$args);
	});

	$.delegated('keydown', div_3, function (...$$args) {
		menu_keydown?.apply(this, $$args);
	});

	$.delegated('click', button_8, () => loadTab($.get(currentTab), true, route.params?.id || ''));
	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown']);
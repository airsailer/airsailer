import * as $ from 'svelte/internal/client';
import { onMount } from 'svelte';

import {
	store,
	api,
	boot,
	loadTab,
	logout,
	setToken,
	toggleTheme,
	isAdmin,
	isStaff,
	notify,
	clearToast,
	closeConfirm,
	initials
} from "/components/store.js";

import {
	on_menu_toggle,
	menu_keydown,
	choose_item,
	tip_enter,
	tip_leave,
	hide_on_escape
} from "/components/ui/Place.js";

import NodesView from "/components/views/NodesView.js";
import TemplatesView from "/components/views/TemplatesView.js";
import PlansView from "/components/views/PlansView.js";
import AdminDnsView from "/components/views/AdminDnsView.js";
import AdminOpsView from "/components/views/AdminOpsView.js";
import ServersView from "/components/views/ServersView.js";
import DnsView from "/components/views/DnsView.js";
import AppsView from "/components/views/AppsView.js";
import ServicesView from "/components/views/ServicesView.js";
import CertsView from "/components/views/CertsView.js";
import SupportView from "/components/views/SupportView.js";
import TetherView from "/components/views/TetherView.js";
import OrgsView from "/components/views/OrgsView.js";
import UsersView from "/components/views/UsersView.js";
import AuditView from "/components/views/AuditView.js";
import ProfileView from "/components/views/ProfileView.js";

const chevrons = ($$anchor) => {
	var svg = root();

	$.append($$anchor, svg);
};

var root = $.from_svg(`<svg class="sidebar-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 15 5 5 5-5"></path><path d="m7 9 5-5 5 5"></path></svg>`);
var root_1 = $.from_html(`<button class="sidebar-link" type="button"><!> <span> </span></button>`);
var root_2 = $.from_html(`<div class="login" data-surface="page"><div class="login-inner"><div class="card"><div class="card-content as-muted">Loading Airsailer…</div></div></div></div>`);
var root_3 = $.from_html(`<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Sign in failed</div> <div class="alert-description"> </div></div>`);
var root_4 = $.from_html(`<div class="login" data-surface="page"><div class="login-inner"><div class="card"><div class="card-header"><div class="cluster" style="--cluster-gap: 0.625rem"><span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"></path><path d="M5 17 12 4l7 13H5Z"></path></svg></span> <div class="stack" style="--stack-gap: 0.125rem"><div class="card-title">Airsailer</div> <div class="card-description">Cloud Control Plane</div></div></div></div> <div class="card-content"><!> <form><div class="field-group"><div class="field"><label class="label" for="em">Email</label> <input class="input" id="em" type="email" placeholder="you@example.com" autocomplete="username" required=""/></div> <div class="field"><label class="label" for="pw">Password</label> <input class="input" id="pw" type="password" placeholder="••••••••••••" autocomplete="current-password" required=""/></div> <label class="cluster" style="--cluster-gap: 0.5rem; cursor: pointer; font-size: var(--text-sm)"><input type="checkbox" class="checkbox" id="rem"/> <span>Remember me for 30 days</span></label> <div class="field"><button class="button" type="submit"> </button></div></div></form></div></div></div></div>`);
var root_5 = $.from_html(`<div class="alert alert-destructive" role="alert" style="margin-bottom: 1rem"><div class="alert-title">Verification failed</div> <div class="alert-description"> </div></div>`);
var root_6 = $.from_html(`<div class="login" data-surface="page"><div class="login-inner"><div class="card"><div class="card-header"><div class="card-title">Two-Factor Verification</div> <div class="card-description">Enter the 6-digit TOTP code from your authenticator app</div></div> <div class="card-content"><!> <form><div class="field-group"><div class="field"><label class="label" for="tc">Authentication Code</label> <input class="input as-mono" id="tc" placeholder="123456" maxlength="6" inputmode="numeric" autocomplete="one-time-code" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem"><button class="button" type="submit"> </button> <button class="button button-outline" type="button">Back to Login</button></div></div></form></div></div></div></div>`);
var root_7 = $.from_html(`<div style="padding: 0.375rem"><input class="input" type="search" placeholder="Filter projects / orgs…"/></div>`);
var root_8 = $.from_html(`<button class="menu-item" type="button" role="menuitem"> </button>`);
var root_9 = $.from_html(`<div class="menu-label">Workspaces</div> <button class="menu-item" type="button" role="menuitem"> </button> <!>`, 1);
var root_10 = $.from_html(`<button class="menu-item" type="button" role="menuitem">← All Workspaces</button> <hr class="menu-sep"/>`, 1);
var root_11 = $.from_html(`<div class="cluster" style="--cluster-gap: 0.25rem; align-items: center; padding-right: 0.25rem"><button class="menu-item" style="flex: 1" type="button" role="menuitem"><span style="flex: 1; text-align: left"> </span></button> <button class="button button-ghost button-icon button-sm" type="button" title="Rename project">✎</button></div>`);
var root_12 = $.from_html(`<div class="menu-label">Personal Projects</div> <!>`, 1);
var root_13 = $.from_html(`<div class="as-muted" style="padding: 0.25rem 0.5rem; font-size: var(--text-xs)">No projects yet</div>`);
var root_14 = $.from_html(`<div class="menu-label"> </div> <!>`, 1);
var root_15 = $.from_html(`<!> <!> <!>`, 1);
var root_16 = $.from_html(`<div class="sidebar-group"><div class="sidebar-label">Platform Admin</div> <nav class="sidebar-menu" aria-label="Platform Admin"><!> <!> <!> <!> <!></nav></div>`);
var root_17 = $.from_html(`<span class="badge badge-destructive" style="position: absolute; top: 0; right: 0; font-size: 0.65rem; padding: 0 0.3rem"> </span>`);
var root_18 = $.from_html(`<button class="button button-ghost button-sm" type="button">Mark all read</button>`);
var root_19 = $.from_html(`<div><div style="font-size: var(--text-xs); font-weight: 600"> </div> <div class="as-muted" style="font-size: var(--text-xs)"> </div></div>`);
var root_20 = $.from_html(`<div class="as-muted" style="padding: 0.5rem; font-size: var(--text-xs)">No notifications.</div>`);
var root_21 = $.from_html(`<div class="alert" role="alert"><div class="alert-title">Bootstrap Mode — No Tether Device Enrolled</div> <div class="alert-description">Direct Web UI login is temporarily allowed for super_admin only. Enroll your workstation under <button class="button button-link button-sm" type="button">Access &amp; System → Tether</button> to automatically lock all admin and staff logins to airsailer-tether mTLS.</div></div>`);
var root_22 = $.from_html(`<div role="status"><div class="cluster" style="justify-content: space-between; align-items: center"><span> </span> <button class="button button-ghost button-sm" type="button">✕</button></div></div>`);
var root_23 = $.from_html(`<div class="shell"><button class="shell-backdrop" type="button" tabindex="-1" aria-label="Close menu"></button> <aside class="sidebar" id="as-sidebar"><div class="sidebar-header"><button class="sidebar-link" type="button" popovertarget="as-workspace-menu" aria-haspopup="menu" aria-expanded="false"><span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"></path><path d="M5 17 12 4l7 13H5Z"></path></svg></span> <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left"><span style="font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">Airsailer</span> <span style="font-size: var(--text-xs); color: var(--muted-foreground); overflow: hidden; text-overflow: ellipsis; white-space: nowrap"> </span></span> <!></button> <div id="as-workspace-menu" popover="" class="menu" role="menu" tabindex="-1" data-side="end" data-align="start" style="min-width: 17rem; max-height: 26rem; overflow-y: auto"><!> <!> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem">+ New Project</button> <button class="menu-item" type="button" role="menuitem">+ New Organization</button></div></div> <div class="sidebar-content"><!> <div class="sidebar-group"><div class="sidebar-label">Infrastructure</div> <nav class="sidebar-menu" aria-label="Infrastructure"><!> <!></nav></div> <div class="sidebar-group"><div class="sidebar-label">Platform</div> <nav class="sidebar-menu" aria-label="Platform"><!> <!> <!> <!> <!></nav></div> <div class="sidebar-group"><div class="sidebar-label">Access & System</div> <nav class="sidebar-menu" aria-label="Access and System"><!> <!> <!></nav></div></div> <div class="sidebar-footer"><button class="sidebar-link" type="button" popovertarget="as-user-menu" aria-haspopup="menu" aria-expanded="false"><span class="avatar"> </span> <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left"><span style="font-size: var(--text-sm); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap"> </span> <span style="font-size: var(--text-xs); color: var(--muted-foreground)"> </span></span> <!></button> <div id="as-user-menu" popover="" class="menu" role="menu" tabindex="-1" data-side="end" data-align="end" style="min-width: 15rem"><div class="cluster" style="--cluster-gap: 0.5rem; padding: 0.375rem 0.5rem"><span class="avatar"> </span> <span class="stack" style="--stack-gap: 0; min-width: 0"><span style="font-size: var(--text-sm); font-weight: 500"> </span> <span style="font-size: var(--text-xs); color: var(--muted-foreground)"> </span></span></div> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem">Profile & Security</button> <button class="menu-item" type="button" role="menuitem"> </button> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem" data-variant="destructive">Sign Out</button></div></div></aside> <div class="shell-main"><header class="topbar"><button class="button button-ghost button-icon shell-fold" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M9 3v18"></path></svg> <span class="sr-only"> </span></button> <button class="button button-ghost button-icon shell-menu" type="button" aria-controls="as-sidebar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg> <span class="sr-only">Open menu</span></button> <hr class="separator separator-vertical" style="height: 1rem"/> <nav aria-label="breadcrumb" style="flex: 1"><ol class="breadcrumb"><li> </li> <li class="breadcrumb-sep" aria-hidden="true">/</li> <li aria-current="page"> </li></ol></nav> <div class="cluster" style="--cluster-gap: 0.375rem; align-items: center"><button class="button button-ghost button-icon" type="button" popovertarget="as-notif-pop" aria-label="Notifications" style="position: relative"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg> <!></button> <div id="as-notif-pop" popover="" class="menu" role="menu" tabindex="-1" data-side="bottom" data-align="end" style="min-width: 19rem; max-height: 22rem; overflow-y: auto; padding: 0.5rem"><div class="cluster" style="justify-content: space-between; padding: 0.25rem 0.375rem"><strong style="font-size: var(--text-sm)">Notifications</strong> <!></div> <hr class="menu-sep"/> <!></div> <button class="button button-ghost button-icon" type="button" aria-label="Refresh"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"></path><polyline points="21 3 21 8 16 8"></polyline></svg></button></div></header> <div class="shell-body"><div class="stack" style="--stack-gap: 1rem"><!> <!> <!></div></div></div> <div id="as-rail-tip" popover="manual" class="tooltip" data-side="end" data-align="middle"> </div></div>`);
var root_24 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true"><div class="card as-modal-card"><div class="card-header"><div class="card-title"> </div> <div class="card-description"> </div></div> <div class="card-content"><div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button button-destructive" type="button"> </button></div></div></div></div>`);
var root_25 = $.from_html(`<option> </option>`);
var root_26 = $.from_html(`<div class="field"><label class="label" for="np_acc">Workspace</label> <select class="select" id="np_acc"><option>Personal Account</option><!></select></div>`);
var root_27 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Project"><div class="card as-modal-card"><div class="card-header"><div class="card-title">New Project</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="np_n">Project Name</label><input class="input" id="np_n" placeholder="production" required=""/></div> <!> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Project</button></div></div></form></div></div></div>`);
var root_28 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Rename Project"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Rename Project</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="rp_n">New Project Name</label><input class="input" id="rp_n" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Name</button></div></div></form></div></div></div>`);
var root_29 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Organization"><div class="card as-modal-card"><div class="card-header"><div class="card-title">New Organization</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="no_n">Organization Name</label><input class="input" id="no_n" placeholder="Acme Cloud" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Organization</button></div></div></form></div></div></div>`);
var root_30 = $.from_html(`<!> <!> <!> <!> <!>`, 1);

export default function App($$anchor, $$props) {
	$.push($$props, true);

	const // Login & TOTP local state
	// Collapsed sidebar tooltip ref
	// Workspace / Project Switcher Popover state
	// '' = overview, 'personal' or org.id = filtered
	// Active project & adaptive org/project grouping
	navBtn = ($$anchor, id = $.noop, label = $.noop, iconSvg = $.noop) => {
		var button = root_1();
		var node = $.child(button);

		$.html(node, iconSvg);

		var span = $.sibling(node, 2);
		var text = $.child(span, true);

		$.reset(span);
		$.reset(button);

		$.template_effect(() => {
			$.set_attribute(button, 'data-active', store.tab === id() ? '' : undefined);
			$.set_attribute(button, 'aria-label', store.sidebarCollapsed ? label() : undefined);
			$.set_attribute(button, 'data-tip', label());
			$.set_text(text, label());
		});

		$.delegated('click', button, () => {
			hide_rail();
			loadTab(id());
		});

		$.event('mouseenter', button, (e) => rail_enter(e, label()));
		$.event('mouseleave', button, (e) => rail_leave(e));
		$.event('focus', button, (e) => rail_enter(e, label(), 0));
		$.event('blur', button, (e) => rail_leave(e, 0));
		$.delegated('keydown', button, (e) => hide_on_escape(e, $.get(rail_tip)));
		$.append($$anchor, button);
	};

	let loginEmail = $.state('');
	let loginPassword = $.state('');
	let loginRemember = $.state(false);
	let loginBusy = $.state(false);
	let totpInput = $.state('');
	let totpBusy = $.state(false);
	let rail_tip = $.state(null);
	let rail_label = $.state('');
	let wsSearch = $.state('');
	let wsOrgDrill = $.state('');
	let showNewProj = $.state(false);
	let newProjName = $.state('');
	let newProjAcc = $.state('');
	let renameProjTarget = $.state(null);
	let renameProjVal = $.state('');
	let showNewOrg = $.state(false);
	let newOrgName = $.state('');

	onMount(() => {
		boot();
	});

	function rail_enter(event, label, wait) {
		if (!$.get(rail_tip) || !store.sidebarCollapsed) return;
		if (window.matchMedia('(max-width: 40rem)').matches) return;

		$.set(rail_label, label, true);
		tip_enter(event, $.get(rail_tip), wait);
	}

	function rail_leave(event, wait) {
		if (!$.get(rail_tip)) return;

		tip_leave(event, $.get(rail_tip), wait);
	}

	function hide_rail() {
		$.get(rail_tip)?.hidePopover?.();
	}

	async function doLogin(e) {
		e.preventDefault();
		$.set(loginBusy, true);
		store.loginError = '';

		try {
			const r = await api('POST', '/api/v1/auth/login', {
				email: $.get(loginEmail).trim(),
				password: $.get(loginPassword),
				remember_me: Boolean($.get(loginRemember))
			});

			setToken(r.token, $.get(loginRemember));
			$.set(loginPassword, '');

			if (r.totp_required) {
				store.screen = 'totp';

				return;
			}

			await boot();
		} catch(err) {
			store.loginError = err.message || 'Sign in failed';
		} finally {
			$.set(loginBusy, false);
		}
	}

	async function doTotpVerify(e) {
		e.preventDefault();
		$.set(totpBusy, true);
		store.totpError = '';

		try {
			const r = await api('POST', '/api/v1/auth/totp/verify', { code: $.get(totpInput).trim() });

			if (r.token) setToken(r.token, store.rememberMe);

			$.set(totpInput, '');
			await boot();
		} catch(err) {
			store.totpError = err.message || 'Invalid code';
		} finally {
			$.set(totpBusy, false);
		}
	}

	// Active project & adaptive org/project grouping
	let activeProjObj = $.derived(() => store.projects.find((p) => p.id === store.activeProject) || store.projects[0] || null);

	let orgAccountIds = $.derived(() => new Set(store.orgs.map((o) => o.account_id || o.id)));
	let personalProjects = $.derived(() => store.projects.filter((p) => !$.get(orgAccountIds).has(p.account_id)));
	let totalWsItems = $.derived(() => store.projects.length + store.orgs.length);
	let useOrgDrilldown = $.derived(() => $.get(totalWsItems) > 12);
	let showWsSearch = $.derived(() => store.projects.length > 10 || store.orgs.length > 10);

	function filterBySearch(list, getName) {
		const q = $.get(wsSearch).trim().toLowerCase();

		if (!q) return list;

		return list.filter((x) => String(getName(x) || '').toLowerCase().includes(q));
	}

	function pickProject(event, pid) {
		store.activeProject = pid;
		choose_item(event);
		loadTab(store.tab);
	}

	function openRenameProject(event, proj) {
		event.stopPropagation();
		$.set(renameProjTarget, proj, true);
		$.set(renameProjVal, proj.name, true);
		document.getElementById('as-workspace-menu')?.hidePopover?.();
	}

	async function submitRenameProject(e) {
		e.preventDefault();

		if (!$.get(renameProjTarget)) return;

		try {
			await api('PATCH', `/api/v1/projects/${encodeURIComponent($.get(renameProjTarget).id)}`, { name: $.get(renameProjVal).trim() });
			$.set(renameProjTarget, null);
			notify('Project renamed');
			await boot();
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function submitNewProject(e) {
		e.preventDefault();

		const payload = { name: $.get(newProjName).trim() };

		if ($.get(newProjAcc)) payload.account_id = $.get(newProjAcc);

		try {
			const r = await api('POST', '/api/v1/projects', payload);

			$.set(showNewProj, false);
			$.set(newProjName, '');
			$.set(newProjAcc, '');
			store.activeProject = r.id;
			notify(`Project '${r.name}' created`);
			await boot();
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function submitNewOrg(e) {
		e.preventDefault();

		try {
			const r = await api('POST', '/api/v1/orgs', { name: $.get(newOrgName).trim() });

			$.set(showNewOrg, false);
			$.set(newOrgName, '');
			notify(`Organization '${r.name}' created`);
			await boot();
		} catch(err) {
			notify(err.message, true);
		}
	}

	async function markAllNotificationsRead() {
		try {
			await api('POST', '/api/v1/notifications/read-all');
			store.data.notifications = store.data.notifications.map((n) => ({ ...n, read_at: Date.now() }));
		} catch(err) {
			notify(err.message, true);
		}
	}

	let unreadCount = $.derived(() => store.data.notifications.filter((n) => !n.read_at).length);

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

	async function runConfirm() {
		const fn = store.confirm?.onConfirm;

		closeConfirm();

		if (typeof fn === 'function') await fn();
	}

	var fragment = root_30();
	var node_1 = $.first_child(fragment);

	{
		var consequent = ($$anchor) => {
			var div = root_2();

			$.append($$anchor, div);
		};

		var consequent_2 = ($$anchor) => {
			var div_1 = root_4();
			var div_2 = $.child(div_1);
			var div_3 = $.child(div_2);
			var div_4 = $.sibling($.child(div_3), 2);
			var node_2 = $.child(div_4);

			{
				var consequent_1 = ($$anchor) => {
					var div_5 = root_3();
					var div_6 = $.sibling($.child(div_5), 2);
					var text_1 = $.child(div_6, true);

					$.reset(div_6);
					$.reset(div_5);
					$.template_effect(() => $.set_text(text_1, store.loginError));
					$.append($$anchor, div_5);
				};

				$.if(node_2, ($$render) => {
					if (store.loginError) $$render(consequent_1);
				});
			}

			var form = $.sibling(node_2, 2);
			var div_7 = $.child(form);
			var div_8 = $.child(div_7);
			var input = $.sibling($.child(div_8), 2);

			$.remove_input_defaults(input);
			$.reset(div_8);

			var div_9 = $.sibling(div_8, 2);
			var input_1 = $.sibling($.child(div_9), 2);

			$.remove_input_defaults(input_1);
			$.reset(div_9);

			var label_1 = $.sibling(div_9, 2);
			var input_2 = $.child(label_1);

			$.remove_input_defaults(input_2);
			$.next(2);
			$.reset(label_1);

			var div_10 = $.sibling(label_1, 2);
			var button_1 = $.child(div_10);
			var text_2 = $.child(button_1, true);

			$.reset(button_1);
			$.reset(div_10);
			$.reset(div_7);
			$.reset(form);
			$.reset(div_4);
			$.reset(div_3);
			$.reset(div_2);
			$.reset(div_1);

			$.template_effect(() => {
				button_1.disabled = $.get(loginBusy);
				$.set_text(text_2, $.get(loginBusy) ? 'Signing in…' : 'Sign In');
			});

			$.event('submit', form, doLogin);
			$.bind_value(input, () => $.get(loginEmail), ($$value) => $.set(loginEmail, $$value));
			$.bind_value(input_1, () => $.get(loginPassword), ($$value) => $.set(loginPassword, $$value));
			$.bind_checked(input_2, () => $.get(loginRemember), ($$value) => $.set(loginRemember, $$value));
			$.append($$anchor, div_1);
		};

		var consequent_4 = ($$anchor) => {
			var div_11 = root_6();
			var div_12 = $.child(div_11);
			var div_13 = $.child(div_12);
			var div_14 = $.sibling($.child(div_13), 2);
			var node_3 = $.child(div_14);

			{
				var consequent_3 = ($$anchor) => {
					var div_15 = root_5();
					var div_16 = $.sibling($.child(div_15), 2);
					var text_3 = $.child(div_16, true);

					$.reset(div_16);
					$.reset(div_15);
					$.template_effect(() => $.set_text(text_3, store.totpError));
					$.append($$anchor, div_15);
				};

				$.if(node_3, ($$render) => {
					if (store.totpError) $$render(consequent_3);
				});
			}

			var form_1 = $.sibling(node_3, 2);
			var div_17 = $.child(form_1);
			var div_18 = $.child(div_17);
			var input_3 = $.sibling($.child(div_18), 2);

			$.remove_input_defaults(input_3);
			$.reset(div_18);

			var div_19 = $.sibling(div_18, 2);
			var button_2 = $.child(div_19);
			var text_4 = $.child(button_2, true);

			$.reset(button_2);

			var button_3 = $.sibling(button_2, 2);

			$.reset(div_19);
			$.reset(div_17);
			$.reset(form_1);
			$.reset(div_14);
			$.reset(div_13);
			$.reset(div_12);
			$.reset(div_11);

			$.template_effect(() => {
				button_2.disabled = $.get(totpBusy);
				$.set_text(text_4, $.get(totpBusy) ? 'Verifying…' : 'Verify');
			});

			$.event('submit', form_1, doTotpVerify);
			$.bind_value(input_3, () => $.get(totpInput), ($$value) => $.set(totpInput, $$value));

			$.delegated('click', button_3, function (...$$args) {
				logout?.apply(this, $$args);
			});

			$.append($$anchor, div_11);
		};

		var alternate_1 = ($$anchor) => {
			var div_20 = root_23();
			var button_4 = $.child(div_20);
			var aside = $.sibling(button_4, 2);
			var div_21 = $.child(aside);
			var button_5 = $.child(div_21);
			var span_1 = $.sibling($.child(button_5), 2);
			var span_2 = $.sibling($.child(span_1), 2);
			var text_5 = $.child(span_2, true);

			$.reset(span_2);
			$.reset(span_1);

			var node_4 = $.sibling(span_1, 2);

			chevrons(node_4);
			$.reset(button_5);

			var div_22 = $.sibling(button_5, 2);
			var node_5 = $.child(div_22);

			{
				var consequent_5 = ($$anchor) => {
					var div_23 = root_7();
					var input_4 = $.child(div_23);

					$.remove_input_defaults(input_4);
					$.reset(div_23);
					$.bind_value(input_4, () => $.get(wsSearch), ($$value) => $.set(wsSearch, $$value));
					$.append($$anchor, div_23);
				};

				$.if(node_5, ($$render) => {
					if ($.get(showWsSearch)) $$render(consequent_5);
				});
			}

			var node_6 = $.sibling(node_5, 2);

			{
				var consequent_6 = ($$anchor) => {
					var fragment_1 = root_9();
					var button_6 = $.sibling($.first_child(fragment_1), 2);
					var text_6 = $.child(button_6);

					$.reset(button_6);

					var node_7 = $.sibling(button_6, 2);

					$.each(node_7, 17, () => filterBySearch(store.orgs, (o) => o.name), (org) => org.id, ($$anchor, org) => {
						var button_7 = root_8();
						var text_7 = $.child(button_7);

						$.reset(button_7);

						$.template_effect(($0) => $.set_text(text_7, `${$.get(org).name ?? ''} (${$0 ?? ''})`), [
							() => store.projects.filter((p) => p.account_id === ($.get(org).account_id || $.get(org).id)).length
						]);

						$.delegated('click', button_7, () => {
							$.set(wsOrgDrill, $.get(org).account_id || $.get(org).id, true);
						});

						$.append($$anchor, button_7);
					});

					$.template_effect(() => $.set_text(text_6, `Personal (${$.get(personalProjects).length ?? ''})`));

					$.delegated('click', button_6, () => {
						$.set(wsOrgDrill, 'personal');
					});

					$.append($$anchor, fragment_1);
				};

				var alternate = ($$anchor) => {
					var fragment_2 = root_15();
					var node_8 = $.first_child(fragment_2);

					{
						var consequent_7 = ($$anchor) => {
							var fragment_3 = root_10();
							var button_8 = $.first_child(fragment_3);

							$.next(2);

							$.delegated('click', button_8, () => {
								$.set(wsOrgDrill, '');
							});

							$.append($$anchor, fragment_3);
						};

						$.if(node_8, ($$render) => {
							if ($.get(useOrgDrilldown) && $.get(wsOrgDrill)) $$render(consequent_7);
						});
					}

					var node_9 = $.sibling(node_8, 2);

					{
						var consequent_8 = ($$anchor) => {
							var fragment_4 = root_12();
							var node_10 = $.sibling($.first_child(fragment_4), 2);

							$.each(node_10, 17, () => filterBySearch($.get(personalProjects), (p) => p.name), (p) => p.id, ($$anchor, p) => {
								var div_24 = root_11();
								var button_9 = $.child(div_24);
								var span_3 = $.child(button_9);
								var text_8 = $.child(span_3);

								$.reset(span_3);
								$.reset(button_9);

								var button_10 = $.sibling(button_9, 2);

								$.reset(div_24);

								$.template_effect(() => {
									$.set_text(text_8, `${$.get(p).name ?? ''}${$.get(p).id === store.activeProject ? ' ✓' : ''}`);
									$.set_attribute(button_10, 'aria-label', `Rename ${$.get(p).name}`);
								});

								$.delegated('click', button_9, (e) => pickProject(e, $.get(p).id));
								$.delegated('click', button_10, (e) => openRenameProject(e, $.get(p)));
								$.append($$anchor, div_24);
							});

							$.append($$anchor, fragment_4);
						};

						$.if(node_9, ($$render) => {
							if (!$.get(wsOrgDrill) || $.get(wsOrgDrill) === 'personal') $$render(consequent_8);
						});
					}

					var node_11 = $.sibling(node_9, 2);

					$.each(node_11, 17, () => store.orgs, (org) => org.id, ($$anchor, org) => {
						const accId = $.derived(() => $.get(org).account_id || $.get(org).id);
						var fragment_5 = $.comment();
						var node_12 = $.first_child(fragment_5);

						{
							var consequent_9 = ($$anchor) => {
								const orgProjs = $.derived(() => filterBySearch(store.projects.filter((p) => p.account_id === $.get(accId)), (p) => p.name));
								var fragment_6 = root_14();
								var div_25 = $.first_child(fragment_6);
								var text_9 = $.child(div_25, true);

								$.reset(div_25);

								var node_13 = $.sibling(div_25, 2);

								$.each(
									node_13,
									17,
									() => $.get(orgProjs),
									(p) => p.id,
									($$anchor, p) => {
										var div_26 = root_11();
										var button_11 = $.child(div_26);
										var span_4 = $.child(button_11);
										var text_10 = $.child(span_4);

										$.reset(span_4);
										$.reset(button_11);

										var button_12 = $.sibling(button_11, 2);

										$.reset(div_26);

										$.template_effect(() => {
											$.set_text(text_10, `${$.get(p).name ?? ''}${$.get(p).id === store.activeProject ? ' ✓' : ''}`);
											$.set_attribute(button_12, 'aria-label', `Rename ${$.get(p).name}`);
										});

										$.delegated('click', button_11, (e) => pickProject(e, $.get(p).id));
										$.delegated('click', button_12, (e) => openRenameProject(e, $.get(p)));
										$.append($$anchor, div_26);
									},
									($$anchor) => {
										var div_27 = root_13();

										$.append($$anchor, div_27);
									}
								);

								$.template_effect(() => $.set_text(text_9, $.get(org).name));
								$.append($$anchor, fragment_6);
							};

							$.if(node_12, ($$render) => {
								if (!$.get(wsOrgDrill) || $.get(wsOrgDrill) === $.get(accId)) $$render(consequent_9);
							});
						}

						$.append($$anchor, fragment_5);
					});

					$.append($$anchor, fragment_2);
				};

				$.if(node_6, ($$render) => {
					if ($.get(useOrgDrilldown) && !$.get(wsOrgDrill)) $$render(consequent_6); else $$render(alternate, -1);
				});
			}

			var button_13 = $.sibling(node_6, 4);
			var button_14 = $.sibling(button_13, 2);

			$.reset(div_22);
			$.reset(div_21);

			var div_28 = $.sibling(div_21, 2);
			var node_14 = $.child(div_28);

			{
				var consequent_10 = ($$anchor) => {
					var div_29 = root_16();
					var nav = $.sibling($.child(div_29), 2);
					var node_15 = $.child(nav);

					navBtn(node_15, () => 'nodes', () => 'Nodes & Telemetry', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/></svg>');

					var node_16 = $.sibling(node_15, 2);

					navBtn(node_16, () => 'templates', () => 'OS Templates', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>');

					var node_17 = $.sibling(node_16, 2);

					navBtn(node_17, () => 'plans', () => 'Plans & Pricing', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>');

					var node_18 = $.sibling(node_17, 2);

					navBtn(node_18, () => 'admin_dns', () => 'DNS Service', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>');

					var node_19 = $.sibling(node_18, 2);

					navBtn(node_19, () => 'admin_ops', () => 'Email & Support', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>');
					$.reset(nav);
					$.reset(div_29);
					$.append($$anchor, div_29);
				};

				var d = $.derived(() => isAdmin());

				$.if(node_14, ($$render) => {
					if ($.get(d)) $$render(consequent_10);
				});
			}

			var div_30 = $.sibling(node_14, 2);
			var nav_1 = $.sibling($.child(div_30), 2);
			var node_20 = $.child(nav_1);

			navBtn(node_20, () => 'computing', () => 'Cloud Servers', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>');

			var node_21 = $.sibling(node_20, 2);

			{
				var consequent_11 = ($$anchor) => {
					navBtn($$anchor, () => 'dns', () => 'DNS', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>');
				};

				var d_1 = $.derived(() => store.features.dns_enabled || isAdmin());

				$.if(node_21, ($$render) => {
					if ($.get(d_1)) $$render(consequent_11);
				});
			}

			$.reset(nav_1);
			$.reset(div_30);

			var div_31 = $.sibling(div_30, 2);
			var nav_2 = $.sibling($.child(div_31), 2);
			var node_22 = $.child(nav_2);

			navBtn(node_22, () => 'applications', () => 'Applications', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>');

			var node_23 = $.sibling(node_22, 2);

			navBtn(node_23, () => 'databases', () => 'Databases', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>');

			var node_24 = $.sibling(node_23, 2);

			navBtn(node_24, () => 'cache', () => 'Cache & Events', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>');

			var node_25 = $.sibling(node_24, 2);

			navBtn(node_25, () => 'storage', () => 'Object Storage', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>');

			var node_26 = $.sibling(node_25, 2);

			navBtn(node_26, () => 'certificates', () => 'Certificates', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>');
			$.reset(nav_2);
			$.reset(div_31);

			var div_32 = $.sibling(div_31, 2);
			var nav_3 = $.sibling($.child(div_32), 2);
			var node_27 = $.child(nav_3);

			{
				var consequent_12 = ($$anchor) => {
					navBtn($$anchor, () => 'support', () => 'Support', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>');
				};

				var d_2 = $.derived(() => store.features.support_enabled || isStaff());

				$.if(node_27, ($$render) => {
					if ($.get(d_2)) $$render(consequent_12);
				});
			}

			var node_28 = $.sibling(node_27, 2);

			navBtn(node_28, () => 'orgs', () => 'Organizations', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>');

			var node_29 = $.sibling(node_28, 2);

			{
				var consequent_13 = ($$anchor) => {
					var fragment_9 = root_15();
					var node_30 = $.first_child(fragment_9);

					navBtn(node_30, () => 'tether', () => 'Tether', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>');

					var node_31 = $.sibling(node_30, 2);

					navBtn(node_31, () => 'users', () => 'Users', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>');

					var node_32 = $.sibling(node_31, 2);

					navBtn(node_32, () => 'audit', () => 'Audit Log', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>');
					$.append($$anchor, fragment_9);
				};

				var d_3 = $.derived(() => isAdmin());

				$.if(node_29, ($$render) => {
					if ($.get(d_3)) $$render(consequent_13);
				});
			}

			$.reset(nav_3);
			$.reset(div_32);
			$.reset(div_28);

			var div_33 = $.sibling(div_28, 2);
			var button_15 = $.child(div_33);
			var span_5 = $.child(button_15);
			var text_11 = $.child(span_5, true);

			$.reset(span_5);

			var span_6 = $.sibling(span_5, 2);
			var span_7 = $.child(span_6);
			var text_12 = $.child(span_7, true);

			$.reset(span_7);

			var span_8 = $.sibling(span_7, 2);
			var text_13 = $.child(span_8, true);

			$.reset(span_8);
			$.reset(span_6);

			var node_33 = $.sibling(span_6, 2);

			chevrons(node_33);
			$.reset(button_15);

			var div_34 = $.sibling(button_15, 2);
			var div_35 = $.child(div_34);
			var span_9 = $.child(div_35);
			var text_14 = $.child(span_9, true);

			$.reset(span_9);

			var span_10 = $.sibling(span_9, 2);
			var span_11 = $.child(span_10);
			var text_15 = $.child(span_11, true);

			$.reset(span_11);

			var span_12 = $.sibling(span_11, 2);
			var text_16 = $.child(span_12);

			$.reset(span_12);
			$.reset(span_10);
			$.reset(div_35);

			var button_16 = $.sibling(div_35, 4);
			var button_17 = $.sibling(button_16, 2);
			var text_17 = $.child(button_17);

			$.reset(button_17);

			var button_18 = $.sibling(button_17, 4);

			$.reset(div_34);
			$.reset(div_33);
			$.reset(aside);

			var div_36 = $.sibling(aside, 2);
			var header = $.child(div_36);
			var button_19 = $.child(header);
			var span_13 = $.sibling($.child(button_19), 2);
			var text_18 = $.child(span_13, true);

			$.reset(span_13);
			$.reset(button_19);

			var button_20 = $.sibling(button_19, 2);
			var nav_4 = $.sibling(button_20, 4);
			var ol = $.child(nav_4);
			var li = $.child(ol);
			var text_19 = $.child(li, true);

			$.reset(li);

			var li_1 = $.sibling(li, 4);
			var text_20 = $.child(li_1, true);

			$.reset(li_1);
			$.reset(ol);
			$.reset(nav_4);

			var div_37 = $.sibling(nav_4, 2);
			var button_21 = $.child(div_37);
			var node_34 = $.sibling($.child(button_21), 2);

			{
				var consequent_14 = ($$anchor) => {
					var span_14 = root_17();
					var text_21 = $.child(span_14, true);

					$.reset(span_14);
					$.template_effect(() => $.set_text(text_21, $.get(unreadCount)));
					$.append($$anchor, span_14);
				};

				$.if(node_34, ($$render) => {
					if ($.get(unreadCount) > 0) $$render(consequent_14);
				});
			}

			$.reset(button_21);

			var div_38 = $.sibling(button_21, 2);
			var div_39 = $.child(div_38);
			var node_35 = $.sibling($.child(div_39), 2);

			{
				var consequent_15 = ($$anchor) => {
					var button_22 = root_18();

					$.delegated('click', button_22, markAllNotificationsRead);
					$.append($$anchor, button_22);
				};

				$.if(node_35, ($$render) => {
					if ($.get(unreadCount) > 0) $$render(consequent_15);
				});
			}

			$.reset(div_39);

			var node_36 = $.sibling(div_39, 4);

			$.each(
				node_36,
				17,
				() => store.data.notifications,
				(n) => n.id,
				($$anchor, n) => {
					var div_40 = root_19();
					var div_41 = $.child(div_40);
					var text_22 = $.child(div_41, true);

					$.reset(div_41);

					var div_42 = $.sibling(div_41, 2);
					var text_23 = $.child(div_42, true);

					$.reset(div_42);
					$.reset(div_40);

					$.template_effect(() => {
						$.set_style(div_40, `padding: 0.375rem; border-radius: var(--radius-sm); opacity: ${$.get(n).read_at ? 0.65 : 1}`);
						$.set_text(text_22, $.get(n).title);
						$.set_text(text_23, $.get(n).body);
					});

					$.append($$anchor, div_40);
				},
				($$anchor) => {
					var div_43 = root_20();

					$.append($$anchor, div_43);
				}
			);

			$.reset(div_38);

			var button_23 = $.sibling(div_38, 2);

			$.reset(div_37);
			$.reset(header);

			var div_44 = $.sibling(header, 2);
			var div_45 = $.child(div_44);
			var node_37 = $.child(div_45);

			{
				var consequent_16 = ($$anchor) => {
					var div_46 = root_21();
					var div_47 = $.sibling($.child(div_46), 2);
					var button_24 = $.sibling($.child(div_47));

					$.next();
					$.reset(div_47);
					$.reset(div_46);
					$.delegated('click', button_24, () => loadTab('tether'));
					$.append($$anchor, div_46);
				};

				$.if(node_37, ($$render) => {
					if (store.me?.tether_bootstrap_warning) $$render(consequent_16);
				});
			}

			var node_38 = $.sibling(node_37, 2);

			{
				var consequent_17 = ($$anchor) => {
					var div_48 = root_22();
					var div_49 = $.child(div_48);
					var span_15 = $.child(div_49);
					var text_24 = $.child(span_15, true);

					$.reset(span_15);

					var button_25 = $.sibling(span_15, 2);

					$.reset(div_49);
					$.reset(div_48);

					$.template_effect(() => {
						$.set_class(div_48, 1, `alert ${store.toast.isErr ? 'alert-destructive' : ''}`);
						$.set_text(text_24, store.toast.msg);
					});

					$.delegated('click', button_25, function (...$$args) {
						clearToast?.apply(this, $$args);
					});

					$.append($$anchor, div_48);
				};

				$.if(node_38, ($$render) => {
					if (store.toast) $$render(consequent_17);
				});
			}

			var node_39 = $.sibling(node_38, 2);

			{
				var consequent_18 = ($$anchor) => {
					NodesView($$anchor, {});
				};

				var consequent_19 = ($$anchor) => {
					TemplatesView($$anchor, {});
				};

				var consequent_20 = ($$anchor) => {
					PlansView($$anchor, {});
				};

				var consequent_21 = ($$anchor) => {
					AdminDnsView($$anchor, {});
				};

				var consequent_22 = ($$anchor) => {
					AdminOpsView($$anchor, {});
				};

				var consequent_23 = ($$anchor) => {
					ServersView($$anchor, {});
				};

				var consequent_24 = ($$anchor) => {
					DnsView($$anchor, {});
				};

				var consequent_25 = ($$anchor) => {
					AppsView($$anchor, {});
				};

				var consequent_26 = ($$anchor) => {
					ServicesView($$anchor, {
						get kind() {
							return store.tab;
						}
					});
				};

				var consequent_27 = ($$anchor) => {
					CertsView($$anchor, {});
				};

				var consequent_28 = ($$anchor) => {
					SupportView($$anchor, {});
				};

				var consequent_29 = ($$anchor) => {
					TetherView($$anchor, {});
				};

				var consequent_30 = ($$anchor) => {
					OrgsView($$anchor, {});
				};

				var consequent_31 = ($$anchor) => {
					UsersView($$anchor, {});
				};

				var consequent_32 = ($$anchor) => {
					AuditView($$anchor, {});
				};

				var consequent_33 = ($$anchor) => {
					ProfileView($$anchor, {});
				};

				$.if(node_39, ($$render) => {
					if (store.tab === 'nodes') $$render(consequent_18); else if (store.tab === 'templates') $$render(consequent_19, 1); else if (store.tab === 'plans') $$render(consequent_20, 2); else if (store.tab === 'admin_dns') $$render(consequent_21, 3); else if (store.tab === 'admin_ops') $$render(consequent_22, 4); else if (store.tab === 'computing') $$render(consequent_23, 5); else if (store.tab === 'dns') $$render(consequent_24, 6); else if (store.tab === 'applications') $$render(consequent_25, 7); else if (store.tab === 'databases' || store.tab === 'cache' || store.tab === 'storage') $$render(consequent_26, 8); else if (store.tab === 'certificates') $$render(consequent_27, 9); else if (store.tab === 'support') $$render(consequent_28, 10); else if (store.tab === 'tether') $$render(consequent_29, 11); else if (store.tab === 'orgs') $$render(consequent_30, 12); else if (store.tab === 'users') $$render(consequent_31, 13); else if (store.tab === 'audit') $$render(consequent_32, 14); else if (store.tab === 'profile') $$render(consequent_33, 15);
				});
			}

			$.reset(div_45);
			$.reset(div_44);
			$.reset(div_36);

			var div_50 = $.sibling(div_36, 2);
			var text_25 = $.child(div_50, true);

			$.reset(div_50);
			$.bind_this(div_50, ($$value) => $.set(rail_tip, $$value), () => $.get(rail_tip));
			$.reset(div_20);

			$.template_effect(
				($0, $1) => {
					$.set_attribute(div_20, 'data-open', store.sidebarOpen ? 'true' : undefined);
					$.set_attribute(div_20, 'data-collapsed', store.sidebarCollapsed ? 'true' : undefined);
					$.set_attribute(button_5, 'aria-label', store.sidebarCollapsed ? $.get(activeProjObj)?.name || 'Airsailer' : undefined);
					$.set_attribute(button_5, 'data-tip', $.get(activeProjObj)?.name || 'Airsailer');
					$.set_text(text_5, $.get(activeProjObj)?.name || 'Default');
					$.set_attribute(button_15, 'aria-label', store.sidebarCollapsed ? store.me?.email || 'Account' : undefined);
					$.set_attribute(button_15, 'data-tip', store.me?.email || 'Account');
					$.set_text(text_11, $0);
					$.set_text(text_12, store.me?.email || '');
					$.set_text(text_13, store.me?.role || 'user');
					$.set_text(text_14, $1);
					$.set_text(text_15, store.me?.email);
					$.set_text(text_16, `${store.me?.role ?? ''}${store.me?.totp_enabled ? ' · 2FA On' : ''}`);
					$.set_text(text_17, `Switch to ${store.theme === 'dark' ? 'Light' : 'Dark'} Theme`);
					$.set_attribute(button_19, 'aria-pressed', store.sidebarCollapsed);
					$.set_text(text_18, store.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
					$.set_attribute(button_20, 'aria-expanded', store.sidebarOpen);
					$.set_text(text_19, $.get(activeProjObj)?.name || 'Airsailer');
					$.set_text(text_20, TAB_TITLES[store.tab] || store.tab);
					$.set_text(text_25, $.get(rail_label));
				},
				[
					() => initials(store.me?.email),
					() => initials(store.me?.email)
				]
			);

			$.delegated('click', button_4, () => {
				store.sidebarOpen = false;
			});

			$.delegated('click', button_5, hide_rail);
			$.event('mouseenter', button_5, (e) => rail_enter(e, $.get(activeProjObj)?.name || 'Airsailer'));
			$.event('mouseleave', button_5, (e) => rail_leave(e));
			$.event('focus', button_5, (e) => rail_enter(e, $.get(activeProjObj)?.name || 'Airsailer', 0));
			$.event('blur', button_5, (e) => rail_leave(e, 0));
			$.delegated('keydown', button_5, (e) => hide_on_escape(e, $.get(rail_tip)));

			$.event('toggle', div_22, function (...$$args) {
				on_menu_toggle?.apply(this, $$args);
			});

			$.delegated('keydown', div_22, function (...$$args) {
				menu_keydown?.apply(this, $$args);
			});

			$.delegated('click', button_13, (e) => {
				choose_item(e);
				$.set(showNewProj, true);
			});

			$.delegated('click', button_14, (e) => {
				choose_item(e);
				$.set(showNewOrg, true);
			});

			$.delegated('click', button_15, hide_rail);
			$.event('mouseenter', button_15, (e) => rail_enter(e, store.me?.email || 'Account'));
			$.event('mouseleave', button_15, (e) => rail_leave(e));
			$.event('focus', button_15, (e) => rail_enter(e, store.me?.email || 'Account', 0));
			$.event('blur', button_15, (e) => rail_leave(e, 0));
			$.delegated('keydown', button_15, (e) => hide_on_escape(e, $.get(rail_tip)));

			$.event('toggle', div_34, function (...$$args) {
				on_menu_toggle?.apply(this, $$args);
			});

			$.delegated('keydown', div_34, function (...$$args) {
				menu_keydown?.apply(this, $$args);
			});

			$.delegated('click', button_16, (e) => {
				choose_item(e);
				loadTab('profile');
			});

			$.delegated('click', button_17, (e) => {
				choose_item(e);
				toggleTheme();
			});

			$.delegated('click', button_18, (e) => {
				choose_item(e);
				logout();
			});

			$.delegated('click', button_19, () => {
				store.sidebarCollapsed = !store.sidebarCollapsed;
			});

			$.delegated('click', button_20, () => {
				store.sidebarOpen = !store.sidebarOpen;
			});

			$.event('toggle', div_38, function (...$$args) {
				on_menu_toggle?.apply(this, $$args);
			});

			$.delegated('keydown', div_38, function (...$$args) {
				menu_keydown?.apply(this, $$args);
			});

			$.delegated('click', button_23, () => loadTab(store.tab));
			$.append($$anchor, div_20);
		};

		$.if(node_1, ($$render) => {
			if (store.screen === 'boot') $$render(consequent); else if (store.screen === 'login') $$render(consequent_2, 1); else if (store.screen === 'totp') $$render(consequent_4, 2); else $$render(alternate_1, -1);
		});
	}

	var node_40 = $.sibling(node_1, 2);

	{
		var consequent_34 = ($$anchor) => {
			var div_51 = root_24();
			var div_52 = $.child(div_51);
			var div_53 = $.child(div_52);
			var div_54 = $.child(div_53);
			var text_26 = $.child(div_54, true);

			$.reset(div_54);

			var div_55 = $.sibling(div_54, 2);
			var text_27 = $.child(div_55, true);

			$.reset(div_55);
			$.reset(div_53);

			var div_56 = $.sibling(div_53, 2);
			var div_57 = $.child(div_56);
			var button_26 = $.child(div_57);
			var button_27 = $.sibling(button_26, 2);
			var text_28 = $.child(button_27, true);

			$.reset(button_27);
			$.reset(div_57);
			$.reset(div_56);
			$.reset(div_52);
			$.reset(div_51);

			$.template_effect(() => {
				$.set_attribute(div_51, 'aria-label', store.confirm.title);
				$.set_text(text_26, store.confirm.title);
				$.set_text(text_27, store.confirm.desc);
				$.set_text(text_28, store.confirm.confirmLabel || 'Confirm');
			});

			$.delegated('click', button_26, function (...$$args) {
				closeConfirm?.apply(this, $$args);
			});

			$.delegated('click', button_27, runConfirm);
			$.append($$anchor, div_51);
		};

		$.if(node_40, ($$render) => {
			if (store.confirm) $$render(consequent_34);
		});
	}

	var node_41 = $.sibling(node_40, 2);

	{
		var consequent_36 = ($$anchor) => {
			var div_58 = root_27();
			var div_59 = $.child(div_58);
			var div_60 = $.sibling($.child(div_59), 2);
			var form_2 = $.child(div_60);
			var div_61 = $.child(form_2);
			var div_62 = $.child(div_61);
			var input_5 = $.sibling($.child(div_62));

			$.remove_input_defaults(input_5);
			$.reset(div_62);

			var node_42 = $.sibling(div_62, 2);

			{
				var consequent_35 = ($$anchor) => {
					var div_63 = root_26();
					var select = $.sibling($.child(div_63), 2);
					var option = $.child(select);

					option.value = option.__value = '';

					var node_43 = $.sibling(option);

					$.each(node_43, 17, () => store.orgs, (o) => o.id, ($$anchor, o) => {
						var option_1 = root_25();
						var text_29 = $.child(option_1, true);

						$.reset(option_1);

						var option_1_value = {};

						$.template_effect(() => {
							$.set_text(text_29, $.get(o).name);

							if (option_1_value !== (option_1_value = $.get(o).account_id || $.get(o).id)) {
								option_1.value = (option_1.__value = $.get(o).account_id || $.get(o).id) ?? '';
							}
						});

						$.append($$anchor, option_1);
					});

					$.reset(select);
					$.reset(div_63);
					$.bind_select_value(select, () => $.get(newProjAcc), ($$value) => $.set(newProjAcc, $$value));
					$.append($$anchor, div_63);
				};

				$.if(node_42, ($$render) => {
					if (store.orgs.length > 0) $$render(consequent_35);
				});
			}

			var div_64 = $.sibling(node_42, 2);
			var button_28 = $.child(div_64);

			$.next(2);
			$.reset(div_64);
			$.reset(div_61);
			$.reset(form_2);
			$.reset(div_60);
			$.reset(div_59);
			$.reset(div_58);
			$.event('submit', form_2, submitNewProject);
			$.bind_value(input_5, () => $.get(newProjName), ($$value) => $.set(newProjName, $$value));

			$.delegated('click', button_28, () => {
				$.set(showNewProj, false);
			});

			$.append($$anchor, div_58);
		};

		$.if(node_41, ($$render) => {
			if ($.get(showNewProj)) $$render(consequent_36);
		});
	}

	var node_44 = $.sibling(node_41, 2);

	{
		var consequent_37 = ($$anchor) => {
			var div_65 = root_28();
			var div_66 = $.child(div_65);
			var div_67 = $.sibling($.child(div_66), 2);
			var form_3 = $.child(div_67);
			var div_68 = $.child(form_3);
			var div_69 = $.child(div_68);
			var input_6 = $.sibling($.child(div_69));

			$.remove_input_defaults(input_6);
			$.reset(div_69);

			var div_70 = $.sibling(div_69, 2);
			var button_29 = $.child(div_70);

			$.next(2);
			$.reset(div_70);
			$.reset(div_68);
			$.reset(form_3);
			$.reset(div_67);
			$.reset(div_66);
			$.reset(div_65);
			$.event('submit', form_3, submitRenameProject);
			$.bind_value(input_6, () => $.get(renameProjVal), ($$value) => $.set(renameProjVal, $$value));

			$.delegated('click', button_29, () => {
				$.set(renameProjTarget, null);
			});

			$.append($$anchor, div_65);
		};

		$.if(node_44, ($$render) => {
			if ($.get(renameProjTarget)) $$render(consequent_37);
		});
	}

	var node_45 = $.sibling(node_44, 2);

	{
		var consequent_38 = ($$anchor) => {
			var div_71 = root_29();
			var div_72 = $.child(div_71);
			var div_73 = $.sibling($.child(div_72), 2);
			var form_4 = $.child(div_73);
			var div_74 = $.child(form_4);
			var div_75 = $.child(div_74);
			var input_7 = $.sibling($.child(div_75));

			$.remove_input_defaults(input_7);
			$.reset(div_75);

			var div_76 = $.sibling(div_75, 2);
			var button_30 = $.child(div_76);

			$.next(2);
			$.reset(div_76);
			$.reset(div_74);
			$.reset(form_4);
			$.reset(div_73);
			$.reset(div_72);
			$.reset(div_71);
			$.event('submit', form_4, submitNewOrg);
			$.bind_value(input_7, () => $.get(newOrgName), ($$value) => $.set(newOrgName, $$value));

			$.delegated('click', button_30, () => {
				$.set(showNewOrg, false);
			});

			$.append($$anchor, div_71);
		};

		$.if(node_45, ($$render) => {
			if ($.get(showNewOrg)) $$render(consequent_38);
		});
	}

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown']);
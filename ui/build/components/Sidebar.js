import * as $ from 'svelte/internal/client';
import { route } from "/_alumna/runtime.js";

import {
	store,
	api,
	boot,
	loadTab,
	logout,
	toggleTheme,
	isAdmin,
	isStaff,
	notify,
	initials,
	tabForPath
} from "/components/store.js";

import {
	on_menu_toggle,
	menu_keydown,
	choose_item,
	tip_enter,
	tip_leave,
	hide_on_escape
} from "/components/ui/Place.js";

const chevrons = ($$anchor) => {
	var svg = root();

	$.append($$anchor, svg);
};

var root = $.from_svg(`<svg class="sidebar-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m7 15 5 5 5-5"></path><path d="m7 9 5-5 5 5"></path></svg>`);
var root_1 = $.from_html(`<a class="sidebar-link"><!> <span> </span></a>`);
var root_2 = $.from_html(`<div style="padding: 0.375rem"><input class="input" type="search" placeholder="Filter projects / orgs…"/></div>`);
var root_3 = $.from_html(`<button class="menu-item" type="button" role="menuitem"> </button>`);
var root_4 = $.from_html(`<div class="menu-label">Workspaces</div> <button class="menu-item" type="button" role="menuitem"> </button> <!>`, 1);
var root_5 = $.from_html(`<button class="menu-item" type="button" role="menuitem">← All Workspaces</button> <hr class="menu-sep"/>`, 1);
var root_6 = $.from_html(`<div class="cluster" style="--cluster-gap: 0.25rem; align-items: center; padding-right: 0.25rem"><button class="menu-item" style="flex: 1" type="button" role="menuitem"><span style="flex: 1; text-align: left"> </span></button> <button class="button button-ghost button-icon button-sm" type="button" title="Rename project">✎</button></div>`);
var root_7 = $.from_html(`<div class="menu-label">Personal Projects</div> <!>`, 1);
var root_8 = $.from_html(`<div class="as-muted" style="padding: 0.25rem 0.5rem; font-size: var(--text-xs)">No projects yet</div>`);
var root_9 = $.from_html(`<div class="menu-label"> </div> <!>`, 1);
var root_10 = $.from_html(`<!> <!> <!>`, 1);
var root_11 = $.from_html(`<div class="sidebar-group"><div class="sidebar-label">Platform Admin</div> <nav class="sidebar-menu" aria-label="Platform Admin"><!> <!> <!> <!> <!></nav></div>`);
var root_12 = $.from_html(`<option> </option>`);
var root_13 = $.from_html(`<div class="field"><label class="label" for="np_acc">Workspace</label> <select class="select" id="np_acc"><option>Personal Account</option><!></select></div>`);
var root_14 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Project"><div class="card as-modal-card"><div class="card-header"><div class="card-title">New Project</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="np_n">Project Name</label><input class="input" id="np_n" placeholder="production" required=""/></div> <!> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Project</button></div></div></form></div></div></div>`);
var root_15 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="Rename Project"><div class="card as-modal-card"><div class="card-header"><div class="card-title">Rename Project</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="rp_n">New Project Name</label><input class="input" id="rp_n" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Save Name</button></div></div></form></div></div></div>`);
var root_16 = $.from_html(`<div class="as-modal-backdrop" role="dialog" aria-modal="true" aria-label="New Organization"><div class="card as-modal-card"><div class="card-header"><div class="card-title">New Organization</div></div> <div class="card-content"><form><div class="field-group"><div class="field"><label class="label" for="no_n">Organization Name</label><input class="input" id="no_n" placeholder="Acme Cloud" required=""/></div> <div class="cluster" style="--cluster-gap: 0.5rem; justify-content: flex-end"><button class="button button-outline" type="button">Cancel</button> <button class="button" type="submit">Create Organization</button></div></div></form></div></div></div>`);
var root_17 = $.from_html(`<aside class="sidebar" id="as-sidebar"><div class="sidebar-header"><button class="sidebar-link" type="button" popovertarget="as-workspace-menu" aria-haspopup="menu" aria-expanded="false"><span class="login-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20"></path><path d="M5 17 12 4l7 13H5Z"></path></svg></span> <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left"><span style="font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">Airsailer</span> <span style="font-size: var(--text-xs); color: var(--muted-foreground); overflow: hidden; text-overflow: ellipsis; white-space: nowrap"> </span></span> <!></button> <div id="as-workspace-menu" popover="" class="menu" role="menu" tabindex="-1" data-side="end" data-align="start" style="min-width: 17rem; max-height: 26rem; overflow-y: auto"><!> <!> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem">+ New Project</button> <button class="menu-item" type="button" role="menuitem">+ New Organization</button></div></div> <div class="sidebar-content"><!> <div class="sidebar-group"><div class="sidebar-label">Infrastructure</div> <nav class="sidebar-menu" aria-label="Infrastructure"><!> <!></nav></div> <div class="sidebar-group"><div class="sidebar-label">Platform</div> <nav class="sidebar-menu" aria-label="Platform"><!> <!> <!> <!> <!></nav></div> <div class="sidebar-group"><div class="sidebar-label">Access & System</div> <nav class="sidebar-menu" aria-label="Access and System"><!> <!> <!></nav></div></div> <div class="sidebar-footer"><button class="sidebar-link" type="button" popovertarget="as-user-menu" aria-haspopup="menu" aria-expanded="false"><span class="avatar"> </span> <span class="stack" style="--stack-gap: 0; min-width: 0; flex: 1; text-align: left"><span style="font-size: var(--text-sm); font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap"> </span> <span style="font-size: var(--text-xs); color: var(--muted-foreground)"> </span></span> <!></button> <div id="as-user-menu" popover="" class="menu" role="menu" tabindex="-1" data-side="end" data-align="end" style="min-width: 15rem"><div class="cluster" style="--cluster-gap: 0.5rem; padding: 0.375rem 0.5rem"><span class="avatar"> </span> <span class="stack" style="--stack-gap: 0; min-width: 0"><span style="font-size: var(--text-sm); font-weight: 500"> </span> <span style="font-size: var(--text-xs); color: var(--muted-foreground)"> </span></span></div> <hr class="menu-sep"/> <a class="menu-item" href="/profile" role="menuitem">Profile &amp; Security</a> <button class="menu-item" type="button" role="menuitem"> </button> <hr class="menu-sep"/> <button class="menu-item" type="button" role="menuitem" data-variant="destructive">Sign Out</button></div></div></aside> <div id="as-rail-tip" popover="manual" class="tooltip" data-side="end" data-align="middle"> </div> <!> <!> <!>`, 1);

export default function Sidebar($$anchor, $$props) {
	$.push($$props, true);

	const // Workspace / Project Switcher Popover state
	navLink = ($$anchor, href = $.noop, label = $.noop, iconSvg = $.noop) => {
		var a = root_1();
		var node = $.child(a);

		$.html(node, iconSvg);

		var span = $.sibling(node, 2);
		var text = $.child(span, true);

		$.reset(span);
		$.reset(a);

		$.template_effect(() => {
			$.set_attribute(a, 'href', href());
			$.set_attribute(a, 'data-active', route.path === href() ? '' : undefined);
			$.set_attribute(a, 'aria-current', route.path === href() ? 'page' : undefined);
			$.set_attribute(a, 'aria-label', store.sidebarCollapsed ? label() : undefined);
			$.set_attribute(a, 'data-tip', label());
			$.set_text(text, label());
		});

		$.delegated('click', a, () => {
			hide_rail();
			store.sidebarOpen = false;
		});

		$.event('mouseenter', a, (e) => rail_enter(e, label()));
		$.event('mouseleave', a, (e) => rail_leave(e));
		$.event('focus', a, (e) => rail_enter(e, label(), 0));
		$.event('blur', a, (e) => rail_leave(e, 0));
		$.delegated('keydown', a, (e) => hide_on_escape(e, $.get(rail_tip)));
		$.append($$anchor, a);
	};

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

	let activeProjObj = $.derived(() => store.projects.find((p) => p.id === store.activeProject) || store.projects[0] || null);
	let personalProjects = $.derived(() => store.projects.filter((p) => !store.orgs.some((o) => (o.account_id || o.id) === p.account_id)));
	let totalWsItems = $.derived(() => store.projects.length + store.orgs.length);
	let showWsSearch = $.derived(() => $.get(totalWsItems) >= 8);
	let useOrgDrilldown = $.derived(() => store.orgs.length >= 2 && $.get(totalWsItems) >= 10);

	function filterBySearch(list, getName) {
		const q = $.get(wsSearch).trim().toLowerCase();

		if (!q) return list;

		return list.filter((x) => String(getName(x) || '').toLowerCase().includes(q));
	}

	async function pickProject(e, pid) {
		choose_item(e);
		store.activeProject = pid;
		await loadTab(tabForPath(route.path));
	}

	function openRenameProject(e, proj) {
		choose_item(e);
		$.set(renameProjTarget, proj, true);
		$.set(renameProjVal, proj.name, true);
	}

	async function submitRenameProject(e) {
		e.preventDefault();

		if (!$.get(renameProjTarget)) return;

		try {
			const updated = await api('PATCH', `/api/v1/projects/${encodeURIComponent($.get(renameProjTarget).id)}`, { name: $.get(renameProjVal).trim() });

			store.projects = store.projects.map((p) => p.id === updated.id ? updated : p);
			$.set(renameProjTarget, null);
			notify(`Project renamed to '${updated.name}'`);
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

	var fragment = root_17();
	var aside = $.first_child(fragment);
	var div = $.child(aside);
	var button = $.child(div);
	var span_1 = $.sibling($.child(button), 2);
	var span_2 = $.sibling($.child(span_1), 2);
	var text_1 = $.child(span_2, true);

	$.reset(span_2);
	$.reset(span_1);

	var node_1 = $.sibling(span_1, 2);

	chevrons(node_1);
	$.reset(button);

	var div_1 = $.sibling(button, 2);
	var node_2 = $.child(div_1);

	{
		var consequent = ($$anchor) => {
			var div_2 = root_2();
			var input = $.child(div_2);

			$.remove_input_defaults(input);
			$.reset(div_2);
			$.bind_value(input, () => $.get(wsSearch), ($$value) => $.set(wsSearch, $$value));
			$.append($$anchor, div_2);
		};

		$.if(node_2, ($$render) => {
			if ($.get(showWsSearch)) $$render(consequent);
		});
	}

	var node_3 = $.sibling(node_2, 2);

	{
		var consequent_1 = ($$anchor) => {
			var fragment_1 = root_4();
			var button_1 = $.sibling($.first_child(fragment_1), 2);
			var text_2 = $.child(button_1);

			$.reset(button_1);

			var node_4 = $.sibling(button_1, 2);

			$.each(node_4, 17, () => filterBySearch(store.orgs, (o) => o.name), (org) => org.id, ($$anchor, org) => {
				var button_2 = root_3();
				var text_3 = $.child(button_2);

				$.reset(button_2);

				$.template_effect(($0) => $.set_text(text_3, `${$.get(org).name ?? ''} (${$0 ?? ''})`), [
					() => store.projects.filter((p) => p.account_id === ($.get(org).account_id || $.get(org).id)).length
				]);

				$.delegated('click', button_2, () => {
					$.set(wsOrgDrill, $.get(org).account_id || $.get(org).id, true);
				});

				$.append($$anchor, button_2);
			});

			$.template_effect(() => $.set_text(text_2, `Personal (${$.get(personalProjects).length ?? ''})`));

			$.delegated('click', button_1, () => {
				$.set(wsOrgDrill, 'personal');
			});

			$.append($$anchor, fragment_1);
		};

		var alternate = ($$anchor) => {
			var fragment_2 = root_10();
			var node_5 = $.first_child(fragment_2);

			{
				var consequent_2 = ($$anchor) => {
					var fragment_3 = root_5();
					var button_3 = $.first_child(fragment_3);

					$.next(2);

					$.delegated('click', button_3, () => {
						$.set(wsOrgDrill, '');
					});

					$.append($$anchor, fragment_3);
				};

				$.if(node_5, ($$render) => {
					if ($.get(useOrgDrilldown) && $.get(wsOrgDrill)) $$render(consequent_2);
				});
			}

			var node_6 = $.sibling(node_5, 2);

			{
				var consequent_3 = ($$anchor) => {
					var fragment_4 = root_7();
					var node_7 = $.sibling($.first_child(fragment_4), 2);

					$.each(node_7, 17, () => filterBySearch($.get(personalProjects), (p) => p.name), (p) => p.id, ($$anchor, p) => {
						var div_3 = root_6();
						var button_4 = $.child(div_3);
						var span_3 = $.child(button_4);
						var text_4 = $.child(span_3);

						$.reset(span_3);
						$.reset(button_4);

						var button_5 = $.sibling(button_4, 2);

						$.reset(div_3);

						$.template_effect(() => {
							$.set_text(text_4, `${$.get(p).name ?? ''}${$.get(p).id === store.activeProject ? ' ✓' : ''}`);
							$.set_attribute(button_5, 'aria-label', `Rename ${$.get(p).name}`);
						});

						$.delegated('click', button_4, (e) => pickProject(e, $.get(p).id));
						$.delegated('click', button_5, (e) => openRenameProject(e, $.get(p)));
						$.append($$anchor, div_3);
					});

					$.append($$anchor, fragment_4);
				};

				$.if(node_6, ($$render) => {
					if (!$.get(wsOrgDrill) || $.get(wsOrgDrill) === 'personal') $$render(consequent_3);
				});
			}

			var node_8 = $.sibling(node_6, 2);

			$.each(node_8, 17, () => store.orgs, (org) => org.id, ($$anchor, org) => {
				const accId = $.derived(() => $.get(org).account_id || $.get(org).id);
				var fragment_5 = $.comment();
				var node_9 = $.first_child(fragment_5);

				{
					var consequent_4 = ($$anchor) => {
						const orgProjs = $.derived(() => filterBySearch(store.projects.filter((p) => p.account_id === $.get(accId)), (p) => p.name));
						var fragment_6 = root_9();
						var div_4 = $.first_child(fragment_6);
						var text_5 = $.child(div_4, true);

						$.reset(div_4);

						var node_10 = $.sibling(div_4, 2);

						$.each(
							node_10,
							17,
							() => $.get(orgProjs),
							(p) => p.id,
							($$anchor, p) => {
								var div_5 = root_6();
								var button_6 = $.child(div_5);
								var span_4 = $.child(button_6);
								var text_6 = $.child(span_4);

								$.reset(span_4);
								$.reset(button_6);

								var button_7 = $.sibling(button_6, 2);

								$.reset(div_5);

								$.template_effect(() => {
									$.set_text(text_6, `${$.get(p).name ?? ''}${$.get(p).id === store.activeProject ? ' ✓' : ''}`);
									$.set_attribute(button_7, 'aria-label', `Rename ${$.get(p).name}`);
								});

								$.delegated('click', button_6, (e) => pickProject(e, $.get(p).id));
								$.delegated('click', button_7, (e) => openRenameProject(e, $.get(p)));
								$.append($$anchor, div_5);
							},
							($$anchor) => {
								var div_6 = root_8();

								$.append($$anchor, div_6);
							}
						);

						$.template_effect(() => $.set_text(text_5, $.get(org).name));
						$.append($$anchor, fragment_6);
					};

					$.if(node_9, ($$render) => {
						if (!$.get(wsOrgDrill) || $.get(wsOrgDrill) === $.get(accId)) $$render(consequent_4);
					});
				}

				$.append($$anchor, fragment_5);
			});

			$.append($$anchor, fragment_2);
		};

		$.if(node_3, ($$render) => {
			if ($.get(useOrgDrilldown) && !$.get(wsOrgDrill)) $$render(consequent_1); else $$render(alternate, -1);
		});
	}

	var button_8 = $.sibling(node_3, 4);
	var button_9 = $.sibling(button_8, 2);

	$.reset(div_1);
	$.reset(div);

	var div_7 = $.sibling(div, 2);
	var node_11 = $.child(div_7);

	{
		var consequent_5 = ($$anchor) => {
			var div_8 = root_11();
			var nav = $.sibling($.child(div_8), 2);
			var node_12 = $.child(nav);

			navLink(node_12, () => '/nodes', () => 'Nodes & Telemetry', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="7" rx="1"/><rect x="2" y="14" width="20" height="7" rx="1"/></svg>');

			var node_13 = $.sibling(node_12, 2);

			navLink(node_13, () => '/admin/templates', () => 'OS Templates', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>');

			var node_14 = $.sibling(node_13, 2);

			navLink(node_14, () => '/admin/plans', () => 'Plans & Pricing', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>');

			var node_15 = $.sibling(node_14, 2);

			navLink(node_15, () => '/admin/dns', () => 'DNS Service', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>');

			var node_16 = $.sibling(node_15, 2);

			navLink(node_16, () => '/admin/ops', () => 'Email & Support', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>');
			$.reset(nav);
			$.reset(div_8);
			$.append($$anchor, div_8);
		};

		var d = $.derived(() => isAdmin());

		$.if(node_11, ($$render) => {
			if ($.get(d)) $$render(consequent_5);
		});
	}

	var div_9 = $.sibling(node_11, 2);
	var nav_1 = $.sibling($.child(div_9), 2);
	var node_17 = $.child(nav_1);

	navLink(node_17, () => '/servers', () => 'Cloud Servers', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>');

	var node_18 = $.sibling(node_17, 2);

	{
		var consequent_6 = ($$anchor) => {
			navLink($$anchor, () => '/dns', () => 'DNS', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8"/></svg>');
		};

		var d_1 = $.derived(() => store.features.dns_enabled || isAdmin());

		$.if(node_18, ($$render) => {
			if ($.get(d_1)) $$render(consequent_6);
		});
	}

	$.reset(nav_1);
	$.reset(div_9);

	var div_10 = $.sibling(div_9, 2);
	var nav_2 = $.sibling($.child(div_10), 2);
	var node_19 = $.child(nav_2);

	navLink(node_19, () => '/apps', () => 'Applications', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/></svg>');

	var node_20 = $.sibling(node_19, 2);

	navLink(node_20, () => '/databases', () => 'Databases', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/></svg>');

	var node_21 = $.sibling(node_20, 2);

	navLink(node_21, () => '/cache', () => 'Cache & Events', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>');

	var node_22 = $.sibling(node_21, 2);

	navLink(node_22, () => '/storage', () => 'Object Storage', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/></svg>');

	var node_23 = $.sibling(node_22, 2);

	navLink(node_23, () => '/certificates', () => 'Certificates', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>');
	$.reset(nav_2);
	$.reset(div_10);

	var div_11 = $.sibling(div_10, 2);
	var nav_3 = $.sibling($.child(div_11), 2);
	var node_24 = $.child(nav_3);

	{
		var consequent_7 = ($$anchor) => {
			navLink($$anchor, () => '/support', () => 'Support', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>');
		};

		var d_2 = $.derived(() => store.features.support_enabled || isStaff());

		$.if(node_24, ($$render) => {
			if ($.get(d_2)) $$render(consequent_7);
		});
	}

	var node_25 = $.sibling(node_24, 2);

	navLink(node_25, () => '/orgs', () => 'Organizations', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>');

	var node_26 = $.sibling(node_25, 2);

	{
		var consequent_8 = ($$anchor) => {
			var fragment_9 = root_10();
			var node_27 = $.first_child(fragment_9);

			navLink(node_27, () => '/admin/tether', () => 'Tether', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>');

			var node_28 = $.sibling(node_27, 2);

			navLink(node_28, () => '/admin/users', () => 'Users', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="3"/><path d="M5 20c1.5-4 4.5-6 7-6s5.5 2 7 6"/></svg>');

			var node_29 = $.sibling(node_28, 2);

			navLink(node_29, () => '/admin/audit', () => 'Audit Log', () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>');
			$.append($$anchor, fragment_9);
		};

		var d_3 = $.derived(() => isAdmin());

		$.if(node_26, ($$render) => {
			if ($.get(d_3)) $$render(consequent_8);
		});
	}

	$.reset(nav_3);
	$.reset(div_11);
	$.reset(div_7);

	var div_12 = $.sibling(div_7, 2);
	var button_10 = $.child(div_12);
	var span_5 = $.child(button_10);
	var text_7 = $.child(span_5, true);

	$.reset(span_5);

	var span_6 = $.sibling(span_5, 2);
	var span_7 = $.child(span_6);
	var text_8 = $.child(span_7, true);

	$.reset(span_7);

	var span_8 = $.sibling(span_7, 2);
	var text_9 = $.child(span_8, true);

	$.reset(span_8);
	$.reset(span_6);

	var node_30 = $.sibling(span_6, 2);

	chevrons(node_30);
	$.reset(button_10);

	var div_13 = $.sibling(button_10, 2);
	var div_14 = $.child(div_13);
	var span_9 = $.child(div_14);
	var text_10 = $.child(span_9, true);

	$.reset(span_9);

	var span_10 = $.sibling(span_9, 2);
	var span_11 = $.child(span_10);
	var text_11 = $.child(span_11, true);

	$.reset(span_11);

	var span_12 = $.sibling(span_11, 2);
	var text_12 = $.child(span_12);

	$.reset(span_12);
	$.reset(span_10);
	$.reset(div_14);

	var a_1 = $.sibling(div_14, 4);
	var button_11 = $.sibling(a_1, 2);
	var text_13 = $.child(button_11);

	$.reset(button_11);

	var button_12 = $.sibling(button_11, 4);

	$.reset(div_13);
	$.reset(div_12);
	$.reset(aside);

	var div_15 = $.sibling(aside, 2);
	var text_14 = $.child(div_15, true);

	$.reset(div_15);
	$.bind_this(div_15, ($$value) => $.set(rail_tip, $$value), () => $.get(rail_tip));

	var node_31 = $.sibling(div_15, 2);

	{
		var consequent_10 = ($$anchor) => {
			var div_16 = root_14();
			var div_17 = $.child(div_16);
			var div_18 = $.sibling($.child(div_17), 2);
			var form = $.child(div_18);
			var div_19 = $.child(form);
			var div_20 = $.child(div_19);
			var input_1 = $.sibling($.child(div_20));

			$.remove_input_defaults(input_1);
			$.reset(div_20);

			var node_32 = $.sibling(div_20, 2);

			{
				var consequent_9 = ($$anchor) => {
					var div_21 = root_13();
					var select = $.sibling($.child(div_21), 2);
					var option = $.child(select);

					option.value = option.__value = '';

					var node_33 = $.sibling(option);

					$.each(node_33, 17, () => store.orgs, (o) => o.id, ($$anchor, o) => {
						var option_1 = root_12();
						var text_15 = $.child(option_1, true);

						$.reset(option_1);

						var option_1_value = {};

						$.template_effect(() => {
							$.set_text(text_15, $.get(o).name);

							if (option_1_value !== (option_1_value = $.get(o).account_id || $.get(o).id)) {
								option_1.value = (option_1.__value = $.get(o).account_id || $.get(o).id) ?? '';
							}
						});

						$.append($$anchor, option_1);
					});

					$.reset(select);
					$.reset(div_21);
					$.bind_select_value(select, () => $.get(newProjAcc), ($$value) => $.set(newProjAcc, $$value));
					$.append($$anchor, div_21);
				};

				$.if(node_32, ($$render) => {
					if (store.orgs.length > 0) $$render(consequent_9);
				});
			}

			var div_22 = $.sibling(node_32, 2);
			var button_13 = $.child(div_22);

			$.next(2);
			$.reset(div_22);
			$.reset(div_19);
			$.reset(form);
			$.reset(div_18);
			$.reset(div_17);
			$.reset(div_16);
			$.event('submit', form, submitNewProject);
			$.bind_value(input_1, () => $.get(newProjName), ($$value) => $.set(newProjName, $$value));

			$.delegated('click', button_13, () => {
				$.set(showNewProj, false);
			});

			$.append($$anchor, div_16);
		};

		$.if(node_31, ($$render) => {
			if ($.get(showNewProj)) $$render(consequent_10);
		});
	}

	var node_34 = $.sibling(node_31, 2);

	{
		var consequent_11 = ($$anchor) => {
			var div_23 = root_15();
			var div_24 = $.child(div_23);
			var div_25 = $.sibling($.child(div_24), 2);
			var form_1 = $.child(div_25);
			var div_26 = $.child(form_1);
			var div_27 = $.child(div_26);
			var input_2 = $.sibling($.child(div_27));

			$.remove_input_defaults(input_2);
			$.reset(div_27);

			var div_28 = $.sibling(div_27, 2);
			var button_14 = $.child(div_28);

			$.next(2);
			$.reset(div_28);
			$.reset(div_26);
			$.reset(form_1);
			$.reset(div_25);
			$.reset(div_24);
			$.reset(div_23);
			$.event('submit', form_1, submitRenameProject);
			$.bind_value(input_2, () => $.get(renameProjVal), ($$value) => $.set(renameProjVal, $$value));

			$.delegated('click', button_14, () => {
				$.set(renameProjTarget, null);
			});

			$.append($$anchor, div_23);
		};

		$.if(node_34, ($$render) => {
			if ($.get(renameProjTarget)) $$render(consequent_11);
		});
	}

	var node_35 = $.sibling(node_34, 2);

	{
		var consequent_12 = ($$anchor) => {
			var div_29 = root_16();
			var div_30 = $.child(div_29);
			var div_31 = $.sibling($.child(div_30), 2);
			var form_2 = $.child(div_31);
			var div_32 = $.child(form_2);
			var div_33 = $.child(div_32);
			var input_3 = $.sibling($.child(div_33));

			$.remove_input_defaults(input_3);
			$.reset(div_33);

			var div_34 = $.sibling(div_33, 2);
			var button_15 = $.child(div_34);

			$.next(2);
			$.reset(div_34);
			$.reset(div_32);
			$.reset(form_2);
			$.reset(div_31);
			$.reset(div_30);
			$.reset(div_29);
			$.event('submit', form_2, submitNewOrg);
			$.bind_value(input_3, () => $.get(newOrgName), ($$value) => $.set(newOrgName, $$value));

			$.delegated('click', button_15, () => {
				$.set(showNewOrg, false);
			});

			$.append($$anchor, div_29);
		};

		$.if(node_35, ($$render) => {
			if ($.get(showNewOrg)) $$render(consequent_12);
		});
	}

	$.template_effect(
		($0, $1) => {
			$.set_attribute(button, 'aria-label', store.sidebarCollapsed ? $.get(activeProjObj)?.name || 'Airsailer' : undefined);
			$.set_attribute(button, 'data-tip', $.get(activeProjObj)?.name || 'Airsailer');
			$.set_text(text_1, $.get(activeProjObj)?.name || 'Default');
			$.set_attribute(button_10, 'aria-label', store.sidebarCollapsed ? store.me?.email || 'Account' : undefined);
			$.set_attribute(button_10, 'data-tip', store.me?.email || 'Account');
			$.set_text(text_7, $0);
			$.set_text(text_8, store.me?.email || '');
			$.set_text(text_9, store.me?.role || 'user');
			$.set_text(text_10, $1);
			$.set_text(text_11, store.me?.email);
			$.set_text(text_12, `${store.me?.role ?? ''}${store.me?.totp_enabled ? ' · 2FA On' : ''}`);
			$.set_text(text_13, `Switch to ${store.theme === 'dark' ? 'Light' : 'Dark'} Theme`);
			$.set_text(text_14, $.get(rail_label));
		},
		[
			() => initials(store.me?.email),
			() => initials(store.me?.email)
		]
	);

	$.delegated('click', button, hide_rail);
	$.event('mouseenter', button, (e) => rail_enter(e, $.get(activeProjObj)?.name || 'Airsailer'));
	$.event('mouseleave', button, (e) => rail_leave(e));
	$.event('focus', button, (e) => rail_enter(e, $.get(activeProjObj)?.name || 'Airsailer', 0));
	$.event('blur', button, (e) => rail_leave(e, 0));
	$.delegated('keydown', button, (e) => hide_on_escape(e, $.get(rail_tip)));

	$.event('toggle', div_1, function (...$$args) {
		on_menu_toggle?.apply(this, $$args);
	});

	$.delegated('keydown', div_1, function (...$$args) {
		menu_keydown?.apply(this, $$args);
	});

	$.delegated('click', button_8, (e) => {
		choose_item(e);
		$.set(showNewProj, true);
	});

	$.delegated('click', button_9, (e) => {
		choose_item(e);
		$.set(showNewOrg, true);
	});

	$.delegated('click', button_10, hide_rail);
	$.event('mouseenter', button_10, (e) => rail_enter(e, store.me?.email || 'Account'));
	$.event('mouseleave', button_10, (e) => rail_leave(e));
	$.event('focus', button_10, (e) => rail_enter(e, store.me?.email || 'Account', 0));
	$.event('blur', button_10, (e) => rail_leave(e, 0));
	$.delegated('keydown', button_10, (e) => hide_on_escape(e, $.get(rail_tip)));

	$.event('toggle', div_13, function (...$$args) {
		on_menu_toggle?.apply(this, $$args);
	});

	$.delegated('keydown', div_13, function (...$$args) {
		menu_keydown?.apply(this, $$args);
	});

	$.delegated('click', a_1, function (...$$args) {
		choose_item?.apply(this, $$args);
	});

	$.delegated('click', button_11, (e) => {
		choose_item(e);
		toggleTheme();
	});

	$.delegated('click', button_12, (e) => {
		choose_item(e);
		logout();
	});

	$.append($$anchor, fragment);
	$.pop();
}

$.delegate(['click', 'keydown']);
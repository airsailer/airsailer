import * as $ from 'svelte/internal/client';

var root = $.from_html(`<!> <!>`, 1);

export default function App($$anchor, $$props) {
	$.push($$props, true);

	let layout = $.prop($$props, 'layout', 3, null),
		start_areas = $.prop($$props, 'areas', 19, () => ({})),
		start_data = $.prop($$props, 'data', 3, undefined);

	let Layout = $.state(null);
	let areas = $.proxy({});
	let page_data = $.state(undefined);
	let did_show = $.state(false);
	let use_layout = $.derived(() => $.get(did_show) ? $.get(Layout) : layout());
	let use_areas = $.derived(() => $.get(did_show) ? areas : start_areas());
	let use_data = $.derived(() => $.get(did_show) ? $.get(page_data) : start_data());

	function show(next) {
		const next_layout = next.layout || null;
		const next_areas = next.areas;

		if ($.get(Layout) !== next_layout) $.set(Layout, next_layout, true);

		for (const key of Object.keys(next_areas)) {
			if (areas[key] !== next_areas[key]) areas[key] = next_areas[key];
		}

		for (const key of Object.keys(areas)) {
			if (!(key in next_areas)) areas[key] = undefined;
		}

		$.set(page_data, next.data, true);
		$.set(did_show, true);
	}

	var $$exports = { show };
	var fragment = $.comment();
	var node = $.first_child(fragment);

	{
		var consequent_2 = ($$anchor) => {
			const L = $.derived(() => $.get(use_layout));
			var fragment_1 = $.comment();
			var node_1 = $.first_child(fragment_1);

			{
				const sidebar = ($$anchor) => {
					var fragment_2 = $.comment();
					var node_2 = $.first_child(fragment_2);

					{
						var consequent = ($$anchor) => {
							const Sidebar = $.derived(() => $.get(use_areas)['sidebar']);
							var fragment_3 = $.comment();
							var node_3 = $.first_child(fragment_3);

							$.component(node_3, () => $.get(Sidebar), ($$anchor, Sidebar_1) => {
								Sidebar_1($$anchor, {
									get data() {
										return $.get(use_data);
									}
								});
							});

							$.append($$anchor, fragment_3);
						};

						$.if(node_2, ($$render) => {
							if ($.get(use_areas)['sidebar']) $$render(consequent);
						});
					}

					$.append($$anchor, fragment_2);
				};

				const content = ($$anchor) => {
					var fragment_4 = $.comment();
					var node_4 = $.first_child(fragment_4);

					{
						var consequent_1 = ($$anchor) => {
							const Content = $.derived(() => $.get(use_areas)['content']);
							var fragment_5 = $.comment();
							var node_5 = $.first_child(fragment_5);

							$.component(node_5, () => $.get(Content), ($$anchor, Content_1) => {
								Content_1($$anchor, {
									get data() {
										return $.get(use_data);
									}
								});
							});

							$.append($$anchor, fragment_5);
						};

						$.if(node_4, ($$render) => {
							if ($.get(use_areas)['content']) $$render(consequent_1);
						});
					}

					$.append($$anchor, fragment_4);
				};

				$.component(node_1, () => $.get(L), ($$anchor, L_1) => {
					L_1($$anchor, { sidebar, content, $$slots: { sidebar: true, content: true } });
				});
			}

			$.append($$anchor, fragment_1);
		};

		var alternate = ($$anchor) => {
			var fragment_6 = root();
			var node_6 = $.first_child(fragment_6);

			{
				var consequent_3 = ($$anchor) => {
					const Sidebar = $.derived(() => $.get(use_areas)['sidebar']);
					var fragment_7 = $.comment();
					var node_7 = $.first_child(fragment_7);

					$.component(node_7, () => $.get(Sidebar), ($$anchor, Sidebar_2) => {
						Sidebar_2($$anchor, {
							get data() {
								return $.get(use_data);
							}
						});
					});

					$.append($$anchor, fragment_7);
				};

				$.if(node_6, ($$render) => {
					if ($.get(use_areas)['sidebar']) $$render(consequent_3);
				});
			}

			var node_8 = $.sibling(node_6, 2);

			{
				var consequent_4 = ($$anchor) => {
					const Content = $.derived(() => $.get(use_areas)['content']);
					var fragment_8 = $.comment();
					var node_9 = $.first_child(fragment_8);

					$.component(node_9, () => $.get(Content), ($$anchor, Content_2) => {
						Content_2($$anchor, {
							get data() {
								return $.get(use_data);
							}
						});
					});

					$.append($$anchor, fragment_8);
				};

				$.if(node_8, ($$render) => {
					if ($.get(use_areas)['content']) $$render(consequent_4);
				});
			}

			$.append($$anchor, fragment_6);
		};

		$.if(node, ($$render) => {
			if ($.get(use_layout)) $$render(consequent_2); else $$render(alternate, -1);
		});
	}

	$.append($$anchor, fragment);

	return $.pop($$exports);
}
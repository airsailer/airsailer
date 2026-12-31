import * as $ from 'svelte/internal/client';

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
		var consequent = ($$anchor) => {
			const L = $.derived(() => $.get(use_layout));
			var fragment_1 = $.comment();
			var node_1 = $.first_child(fragment_1);

			$.component(node_1, () => $.get(L), ($$anchor, L_1) => {
				L_1($$anchor, {});
			});

			$.append($$anchor, fragment_1);
		};

		var alternate = ($$anchor) => {
			var fragment_2 = $.comment();
			var node_2 = $.first_child(fragment_2);

			{
				var consequent_1 = ($$anchor) => {
					const Main = $.derived(() => $.get(use_areas)['main']);
					var fragment_3 = $.comment();
					var node_3 = $.first_child(fragment_3);

					$.component(node_3, () => $.get(Main), ($$anchor, Main_1) => {
						Main_1($$anchor, {
							get data() {
								return $.get(use_data);
							}
						});
					});

					$.append($$anchor, fragment_3);
				};

				$.if(node_2, ($$render) => {
					if ($.get(use_areas)['main']) $$render(consequent_1);
				});
			}

			$.append($$anchor, fragment_2);
		};

		$.if(node, ($$render) => {
			if ($.get(use_layout)) $$render(consequent); else $$render(alternate, -1);
		});
	}

	$.append($$anchor, fragment);

	return $.pop($$exports);
}
import * as $ from 'svelte/internal/client';

var root = $.from_html(`<div></div>`);
var root_1 = $.from_svg(`<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`);
var root_2 = $.from_html(`<!> <button type="button"><span class="as-wizard-circle"><!></span> <span class="as-wizard-label"> </span></button>`, 1);
var root_3 = $.from_html(`<nav class="as-wizard-stepper" aria-label="Wizard steps"></nav>`);

export default function WizardStepper($$anchor, $$props) {
	$.push($$props, true);

	let steps = $.prop($$props, 'steps', 19, () => []),
		active = $.prop($$props, 'active', 3, 0),
		onselect = $.prop($$props, 'onselect', 3, null);

	var nav = root_3();

	$.each(nav, 21, steps, $.index, ($$anchor, label, idx) => {
		const state = $.derived(() => idx < active() ? 'done' : idx === active() ? 'active' : 'pending');
		var fragment = root_2();
		var node = $.first_child(fragment);

		{
			var consequent = ($$anchor) => {
				var div = root();
				let classes;

				$.template_effect(() => classes = $.set_class(div, 1, 'as-wizard-line', null, classes, { 'as-wizard-line-done': idx <= active() }));
				$.append($$anchor, div);
			};

			$.if(node, ($$render) => {
				if (idx > 0) $$render(consequent);
			});
		}

		var button = $.sibling(node, 2);
		var span = $.child(button);
		var node_1 = $.child(span);

		{
			var consequent_1 = ($$anchor) => {
				var svg = root_1();

				$.append($$anchor, svg);
			};

			var alternate = ($$anchor) => {
				var text = $.text();

				text.nodeValue = idx + 1;
				$.append($$anchor, text);
			};

			$.if(node_1, ($$render) => {
				if ($.get(state) === 'done') $$render(consequent_1); else $$render(alternate, -1);
			});
		}

		$.reset(span);

		var span_1 = $.sibling(span, 2);
		var text_1 = $.child(span_1, true);

		$.reset(span_1);
		$.reset(button);

		$.template_effect(() => {
			$.set_class(button, 1, `as-wizard-step as-wizard-${$.get(state) ?? ''}`);
			button.disabled = !onselect() || idx > active();
			$.set_text(text_1, $.get(label));
		});

		$.delegated('click', button, () => onselect() && idx <= active() && onselect()(idx));
		$.append($$anchor, fragment);
	});

	$.reset(nav);
	$.append($$anchor, nav);
	$.pop();
}

$.delegate(['click']);
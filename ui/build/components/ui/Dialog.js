import * as $ from 'svelte/internal/client';

var root = $.from_html(`<div class="dialog-title"> </div>`);
var root_1 = $.from_html(`<div class="dialog-description"> </div>`);
var root_2 = $.from_html(`<div class="dialog-header" style="margin-bottom: 1rem"><!> <!></div>`);
var root_3 = $.from_html(`<dialog class="dialog"><!> <!></dialog>`);

export default function Dialog($$anchor, $$props) {
	$.push($$props, true);

	let open = $.prop($$props, 'open', 3, false),
		title = $.prop($$props, 'title', 3, ''),
		description = $.prop($$props, 'description', 3, ''),
		maxWidth = $.prop($$props, 'maxWidth', 3, '34rem');

	let dlg = $.state(null);

	$.user_effect(() => {
		if (!$.get(dlg)) return;

		if (open() && !$.get(dlg).open) {
			try {
				$.get(dlg).showModal();
			} catch {}
		} else if (!open() && $.get(dlg).open) {
			try {
				$.get(dlg).close();
			} catch {}
		}
	});

	function handleClose() {
		if (open()) $$props.onclose?.();
	}

	function handleBackdropClick(e) {
		if (e.target === $.get(dlg)) $$props.onclose?.();
	}

	var dialog = root_3();
	var node = $.child(dialog);

	{
		var consequent_2 = ($$anchor) => {
			var div = root_2();
			var node_1 = $.child(div);

			{
				var consequent = ($$anchor) => {
					var div_1 = root();
					var text = $.child(div_1, true);

					$.reset(div_1);
					$.template_effect(() => $.set_text(text, title()));
					$.append($$anchor, div_1);
				};

				$.if(node_1, ($$render) => {
					if (title()) $$render(consequent);
				});
			}

			var node_2 = $.sibling(node_1, 2);

			{
				var consequent_1 = ($$anchor) => {
					var div_2 = root_1();
					var text_1 = $.child(div_2, true);

					$.reset(div_2);
					$.template_effect(() => $.set_text(text_1, description()));
					$.append($$anchor, div_2);
				};

				$.if(node_2, ($$render) => {
					if (description()) $$render(consequent_1);
				});
			}

			$.reset(div);
			$.append($$anchor, div);
		};

		$.if(node, ($$render) => {
			if (title() || description()) $$render(consequent_2);
		});
	}

	var node_3 = $.sibling(node, 2);

	$.snippet(node_3, () => $$props.children ?? $.noop);
	$.reset(dialog);
	$.bind_this(dialog, ($$value) => $.set(dlg, $$value), () => $.get(dlg));

	$.template_effect(() => {
		$.set_style(dialog, `width: min(calc(100vw - 2rem), ${maxWidth() ?? ''}); max-width: calc(100vw - 2rem); max-height: 90dvh; overflow-y: auto`);
		$.set_attribute(dialog, 'aria-label', title());
	});

	$.event('close', dialog, handleClose);
	$.delegated('click', dialog, handleBackdropClick);
	$.append($$anchor, dialog);
	$.pop();
}

$.delegate(['click']);
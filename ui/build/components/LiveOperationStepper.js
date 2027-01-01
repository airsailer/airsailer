import * as $ from 'svelte/internal/client';

var root = $.from_html(`<span> </span>`);
var root_1 = $.from_html(`<div class="as-live-header"><span style="font-weight: 600"> </span> <!></div>`);
var root_2 = $.from_html(`<span class="as-spinner-dot" aria-label="Running"></span>`);
var root_3 = $.from_html(`<span class="as-dot as-dot-done" aria-label="Completed"></span>`);
var root_4 = $.from_html(`<span class="as-dot as-dot-failed" aria-label="Failed"></span>`);
var root_5 = $.from_html(`<span class="as-dot as-dot-pending" aria-label="Pending"></span>`);
var root_6 = $.from_html(`<span></span>`);
var root_7 = $.from_html(`<span class="as-muted as-mono" style="font-size: var(--text-xs)"> </span>`);
var root_8 = $.from_html(`<div class="as-muted" style="font-size: var(--text-xs); margin-top: 0.125rem"> </div>`);
var root_9 = $.from_html(`<li><div class="as-live-rail"><!> <!></div> <div class="as-live-body"><div class="as-live-row"><span class="as-live-label"> </span> <!></div> <!></div></li>`);
var root_10 = $.from_html(`<div class="as-live-stepper"><!> <ol class="as-live-list"></ol></div>`);

export default function LiveOperationStepper($$anchor, $$props) {
	$.push($$props, true);

	let steps = $.prop($$props, 'steps', 19, () => []),
		title = $.prop($$props, 'title', 3, ''),
		status = $.prop($$props, 'status', 3, '');

	function fmtDur(s) {
		if (!s.started_at) return '';

		const end = s.finished_at || Date.now();
		const ms = Math.max(0, end - s.started_at);

		return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
	}

	var div = root_10();
	var node = $.child(div);

	{
		var consequent_1 = ($$anchor) => {
			var div_1 = root_1();
			var span = $.child(div_1);
			var text = $.child(span, true);

			$.reset(span);

			var node_1 = $.sibling(span, 2);

			{
				var consequent = ($$anchor) => {
					var span_1 = root();
					var text_1 = $.child(span_1, true);

					$.reset(span_1);

					$.template_effect(() => {
						$.set_class(span_1, 1, `badge ${status() === 'done'
							? 'badge-secondary'
							: status() === 'failed' ? 'badge-destructive' : 'badge-outline'}`);

						$.set_text(text_1, status());
					});

					$.append($$anchor, span_1);
				};

				$.if(node_1, ($$render) => {
					if (status()) $$render(consequent);
				});
			}

			$.reset(div_1);
			$.template_effect(() => $.set_text(text, title()));
			$.append($$anchor, div_1);
		};

		$.if(node, ($$render) => {
			if (title()) $$render(consequent_1);
		});
	}

	var ol = $.sibling(node, 2);

	$.each(ol, 23, steps, (s, idx) => s.seq ?? idx, ($$anchor, s, idx) => {
		const st = $.derived(() => $.get(s).status || 'pending');
		var li = root_9();
		var div_2 = $.child(li);
		var node_2 = $.child(div_2);

		{
			var consequent_2 = ($$anchor) => {
				var span_2 = root_2();

				$.append($$anchor, span_2);
			};

			var consequent_3 = ($$anchor) => {
				var span_3 = root_3();

				$.append($$anchor, span_3);
			};

			var consequent_4 = ($$anchor) => {
				var span_4 = root_4();

				$.append($$anchor, span_4);
			};

			var alternate = ($$anchor) => {
				var span_5 = root_5();

				$.append($$anchor, span_5);
			};

			$.if(node_2, ($$render) => {
				if ($.get(st) === 'running') $$render(consequent_2); else if ($.get(st) === 'done') $$render(consequent_3, 1); else if ($.get(st) === 'failed') $$render(consequent_4, 2); else $$render(alternate, -1);
			});
		}

		var node_3 = $.sibling(node_2, 2);

		{
			var consequent_5 = ($$anchor) => {
				var span_6 = root_6();
				let classes;

				$.template_effect(() => classes = $.set_class(span_6, 1, 'as-live-connector', null, classes, { 'as-live-connector-done': $.get(st) === 'done' }));
				$.append($$anchor, span_6);
			};

			$.if(node_3, ($$render) => {
				if ($.get(idx) < steps().length - 1) $$render(consequent_5);
			});
		}

		$.reset(div_2);

		var div_3 = $.sibling(div_2, 2);
		var div_4 = $.child(div_3);
		var span_7 = $.child(div_4);
		var text_2 = $.child(span_7, true);

		$.reset(span_7);

		var node_4 = $.sibling(span_7, 2);

		{
			var consequent_6 = ($$anchor) => {
				var span_8 = root_7();
				var text_3 = $.child(span_8, true);

				$.reset(span_8);
				$.template_effect(($0) => $.set_text(text_3, $0), [() => fmtDur($.get(s))]);
				$.append($$anchor, span_8);
			};

			var d = $.derived(() => fmtDur($.get(s)));

			$.if(node_4, ($$render) => {
				if ($.get(d)) $$render(consequent_6);
			});
		}

		$.reset(div_4);

		var node_5 = $.sibling(div_4, 2);

		{
			var consequent_7 = ($$anchor) => {
				var div_5 = root_8();
				var text_4 = $.child(div_5, true);

				$.reset(div_5);
				$.template_effect(() => $.set_text(text_4, $.get(s).detail));
				$.append($$anchor, div_5);
			};

			$.if(node_5, ($$render) => {
				if ($.get(s).detail) $$render(consequent_7);
			});
		}

		$.reset(div_3);
		$.reset(li);

		$.template_effect(() => {
			$.set_class(li, 1, `as-live-item as-live-${$.get(st) ?? ''}`);
			$.set_text(text_2, $.get(s).label);
		});

		$.append($$anchor, li);
	});

	$.reset(ol);
	$.reset(div);
	$.append($$anchor, div);
	$.pop();
}
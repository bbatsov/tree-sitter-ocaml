/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

import ocaml from '../ocaml/grammar.js';

export default grammar(ocaml, {
  name: 'ocaml_mlx',

  rules: {
    _simple_expression: ($, original) => choice(
      original,
      $.jsx_expression,
    ),

    // A fragment isn't a simple expression, so it can't be an argument
    // without parentheses: after an expression `<>` is the operator, as in
    // the dialect.
    _non_function_expression: ($, original) => choice(
      original,
      $.jsx_fragment,
    ),

    // `( <> )` would otherwise lex as the start of a fragment.
    parenthesized_operator: ($, original) => choice(
      original,
      seq('(', alias('<>', $.rel_operator), ')'),
    ),

    jsx_expression: $ => choice(
      $.jsx_element_self_closing,
      $._jsx_element,
    ),
    _jsx_element: $ => seq(
      $.jsx_element_opening,
      choice(
        repeat($._jsx_child),
        $.jsx_children_spread,
      ),
      $.jsx_element_closing,
    ),

    jsx_fragment: $ => seq(
      '<>',
      choice(
        repeat($._jsx_child),
        $.jsx_children_spread,
      ),
      '</>',
    ),

    _jsx_child: $ => choice(
      $._simple_expression,
      $.jsx_fragment,
    ),

    jsx_children_spread: $ => seq('...', $._simple_expression),

    jsx_tag: $ =>
      path($.module_path, choice($._value_name, $._module_name)),

    jsx_element_self_closing: $ =>
      seq('<', $.jsx_tag, repeat($.jsx_prop), '/>'),

    jsx_element_opening: $ =>
      seq('<', $.jsx_tag, repeat($.jsx_prop), '>'),

    jsx_element_closing: $ =>
      seq('</', $.jsx_tag, '>'),

    jsx_prop: $ => seq($.jsx_prop_name, optional(seq('=', $.jsx_prop_value))),
    jsx_prop_name: $ => seq(optional('?'), $._label_name),
    jsx_prop_value: $ => choice($._simple_expression, $.jsx_fragment),
  },
});

/**
 * @param {RuleOrLiteral} prefix
 * @param {RuleOrLiteral} final
 */
function path(prefix, final) {
  return choice(final, seq(prefix, '.', final));
}

/**
 * Design-system guardrails, enforced in CI:
 * raw colors, raw type sizes and !important are only allowed in the token files.
 * Components must consume semantic tokens.
 */
export default {
  extends: ['stylelint-config-standard'],
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'oklch', 'lab'],
    'declaration-no-important': true,
    'declaration-property-unit-disallowed-list': {
      'font-size': ['px', 'rem', 'em'],
      'line-height': ['px'],
      'border-radius': ['px', 'rem'],
    },
    'declaration-property-value-disallowed-list': {
      transition: ['/\\ball\\b/'],
      font: ['/^\\d/'],
    },
    'property-disallowed-list': ['font-size', 'font-weight', 'font-family', 'line-height'],
    'selector-class-pattern': ['^[a-z][a-zA-Z0-9]*$', { message: 'Use camelCase class names (CSS Modules).' }],
    'custom-property-pattern': ['^_?[a-z0-9]+(-[a-z0-9]+)*$', { message: 'Use kebab-case custom properties.' }],
    'keyframes-name-pattern': null,
    // State selectors (:hover/:disabled/[data-*]) are ordered by state, not specificity.
    'no-descending-specificity': null,
    'value-keyword-case': ['lower', { ignoreKeywords: ['/^[A-Z]/'], ignoreProperties: ['font-family'] }],
  },
  overrides: [
    {
      files: ['src/styles/tokens/**/*.css'],
      rules: {
        'color-no-hex': null,
        'function-disallowed-list': null,
        'declaration-property-unit-disallowed-list': null,
      },
    },
    {
      files: ['src/styles/global.css'],
      rules: {
        'selector-class-pattern': null,
        'property-disallowed-list': ['font-size', 'font-weight', 'line-height'],
      },
    },
  ],
};

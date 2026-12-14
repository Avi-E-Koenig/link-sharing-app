/** SCSS (testing-path choice): standard SCSS config, BEM class names allowed. */
export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    // blank lines group the design tokens
    'custom-property-empty-line-before': null,
    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$',
      { message: 'Use BEM: block__element--modifier' },
    ],
  },
};

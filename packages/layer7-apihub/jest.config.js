// Copyright © 2025 Broadcom Inc. and its subsidiaries. All Rights Reserved.
const path = require('path');
const { jest: jestConfig } = require('kcd-scripts/config');

module.exports = Object.assign({}, jestConfig, {
    coverageThreshold: {
        global: {
            branches: 0,
            functions: 0,
            lines: 0,
            statements: 0,
        },
    },
    moduleNameMapper: Object.assign({}, jestConfig.moduleNameMapper, {
        '\\.(css|less|scss)$': 'identity-obj-proxy',
        // Fix for Jest failing to resolve specific ESM package exports
        '^devlop$': require.resolve('devlop'),
        '^unist-util-visit-parents/do-not-use-color$': require.resolve('unist-util-visit-parents/do-not-use-color'),
    }),
    setupFiles: ['./src/setupTests.js'],
    testTimeout: 10000,
    testMatch: ['/**/*.test.(js|jsx|ts|tsx)'],
    transformIgnorePatterns: [
        // Added unist-util packages down below to be transformed properly
        'node_modules/(?!(@material-ui/|@codemirror/view|swagger-ui-react|@testing-library/react|swagger-ui-react/|devlop|rehype-raw|hast-util-raw|hast-util-from-parse5|unist-util-visit|unist-util-visit-parents))/',
    ],
});



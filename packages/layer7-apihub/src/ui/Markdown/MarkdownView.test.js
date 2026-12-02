// Copyright © 2026 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import { markdownRehypePlugins } from './markdownSanitizeSchema';

// Exercises the exact plugin pipeline MarkdownView/MarkdownEditor render through
// (rehypeRaw -> rehypeSanitize -> restrictImageDataUris), directly on hast trees -
// avoids depending on @uiw/react-markdown-preview's own unrelated rendering stack
// (which setupTests.js mocks out entirely due to an unrelated Node interop crash).
const runPipeline = html => {
    let tree = { type: 'root', children: [{ type: 'raw', value: html }] };
    for (const plugin of markdownRehypePlugins) {
        const [factory, options] = Array.isArray(plugin) ? plugin : [plugin, undefined];
        const transform = factory(options);
        const next = transform(tree);
        tree = next === undefined ? tree : next;
    }
    return tree;
};

const findAll = (tree, tagName) => {
    const results = [];
    const visit = node => {
        if (node.tagName === tagName) results.push(node);
        (node.children || []).forEach(visit);
    };
    visit(tree);
    return results;
};

describe('markdownRehypePlugins — sanitizes stored markdown against XSS', () => {
    it('strips onerror/onload event handlers from raw HTML', () => {
        const tree = runPipeline(
            '<img src=x onerror="window.__xss1=1"><svg onload="window.__xss2=1"></svg>'
        );

        expect(findAll(tree, 'svg')).toHaveLength(0);
        const img = findAll(tree, 'img')[0];
        expect(img.properties.onerror).toBeUndefined();
    });

    it('strips javascript: URIs and the whole disallowed element', () => {
        const tree = runPipeline('<iframe src="javascript:window.__xss3=1"></iframe>');

        expect(findAll(tree, 'iframe')).toHaveLength(0);
    });

    it('keeps legitimate http(s) and safe raster data: images intact', () => {
        const tree = runPipeline(
            '<img src="https://good.example/pic.png" alt="ok">' +
                '<img src="data:image/png;base64,iVBORw0KGgo=" alt="inline-png">'
        );

        const imgs = findAll(tree, 'img');
        const goodImg = imgs.find(img => img.properties.alt === 'ok');
        expect(goodImg.properties.src).toBe('https://good.example/pic.png');

        const pngImg = imgs.find(img => img.properties.alt === 'inline-png');
        expect(pngImg.properties.src).toMatch(/^data:image\/png;base64,/);
    });

    it('strips data:image/svg+xml (only reachable if opened standalone, still not trusted)', () => {
        const tree = runPipeline(
            '<img src="data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIi8+">'
        );

        const img = findAll(tree, 'img')[0];
        expect(img.properties.src).toBeUndefined();
    });

    it('forces every input to type=checkbox+disabled regardless of source (defaultSchema.required)', () => {
        const tree = runPipeline('<input type="checkbox" checked disabled><input type="password">');

        const inputs = findAll(tree, 'input');
        expect(inputs).toHaveLength(2);
        inputs.forEach(input => {
            expect(input.properties.type).toBe('checkbox');
            expect(input.properties.disabled).toBeTruthy();
        });
    });
});

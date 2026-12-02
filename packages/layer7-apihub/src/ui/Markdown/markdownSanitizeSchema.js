// Copyright © 2026 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import { visit } from 'unist-util-visit';

// Extends defaultSchema: preserves syntax-highlight classes; blocks script-capable tags/attributes.
// GFM task-list checkboxes need no extension - defaultSchema already allows <input>
// and its `required` rule forces type=checkbox+disabled on every instance.
export const markdownSanitizeSchema = {
    ...defaultSchema,
    attributes: {
        ...defaultSchema.attributes,
        code: [...(defaultSchema.attributes.code || []), ['className', /^language-/]],
        span: [...(defaultSchema.attributes.span || []), ['className', /^token/]],
        img: [...(defaultSchema.attributes.img || []), 'alt'], // alt is plain text, no execution risk
    },
    protocols: {
        ...defaultSchema.protocols,
        src: [...(defaultSchema.protocols.src || []), 'data'],
    },
};

const SAFE_IMAGE_DATA_URI = /^data:image\/(png|jpe?g|gif|webp|bmp|x-icon);base64,/i;

// data:image/svg+xml can carry an inline <script>, reachable if the image is
// opened standalone even though <img> itself won't run it - restrict to raster types.
const restrictImageDataUris = () => tree => {
    visit(tree, 'element', node => {
        if (node.tagName !== 'img') return;
        const src = node.properties && node.properties.src;
        if (typeof src === 'string' && src.startsWith('data:') && !SAFE_IMAGE_DATA_URI.test(src)) {
            delete node.properties.src;
        }
    });
};

// @uiw's preview auto-appends rehype-raw AFTER our plugins unless skipHtml={false}.
// Callers must pass that too, so this pre-ordered array is the only rehype-raw run.
export const markdownRehypePlugins = [
    rehypeRaw,
    [rehypeSanitize, markdownSanitizeSchema],
    restrictImageDataUris,
];

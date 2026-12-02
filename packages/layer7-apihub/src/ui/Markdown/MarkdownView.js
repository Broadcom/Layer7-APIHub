// Copyright © 2025 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import React, { forwardRef } from 'react';
import MDPreview from '@uiw/react-markdown-preview';

import { markdownRehypePlugins } from './markdownSanitizeSchema';

export const MarkdownView = forwardRef(({ value, ...props }, ref) => {
    return (
        <div ref={ref} {...props} data-color-mode="light">
            <MDPreview
                data-color-mode="light"
                rehypePlugins={markdownRehypePlugins}
                skipHtml={false}
                source={value}
            />
        </div>
    );
});

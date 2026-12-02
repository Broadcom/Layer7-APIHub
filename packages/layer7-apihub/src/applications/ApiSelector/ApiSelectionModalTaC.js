// Copyright © 2025 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import * as React from 'react';
import DOMPurify from 'dompurify';
import { makeStyles } from 'tss-react/mui';

// Builds on DOMPurify's own maintained defaults (which already drop script/iframe/object/embed/meta/link/base and event-handler attrs) instead of a hardcoded allowlist, forbidding only what's additionally unsafe (forms) or out of scope for EULA content.
const EULA_SANITIZE_CONFIG = {
    FORBID_TAGS: ['form', 'input', 'button', 'select', 'option', 'textarea', 'style', 'video', 'audio', 'details', 'summary', 'dialog'],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:https?|mailto):/i,
    ADD_DATA_URI_TAGS: ['img'],
};

export function ApiSelectionModalTaC(props) {
    const { content } = props;
    const { classes } = useStyles(props);
    const sanitizedContent = DOMPurify.sanitize(content, EULA_SANITIZE_CONFIG);

    return (
        <div
            className={classes.content}
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />
    );
}

const useStyles = makeStyles({ name: 'Layer7ApplicationApiSelectionModalTaC' })(
    {
        content: {
            overflow: 'scroll',
        },
    }
);

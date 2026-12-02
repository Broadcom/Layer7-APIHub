// Copyright © 2026 Broadcom Inc. and its subsidiaries. All Rights Reserved.

// Only allow navigating to a trusted origin, and only via http(s) - rejects
// javascript: URIs and any other attacker-supplied origin.
export const getSafeRedirectUrl = (
    candidateUrl,
    trustedOrigins,
    baseOrigin
) => {
    if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
        return null;
    }
    let url;
    try {
        url = new URL(candidateUrl, baseOrigin);
    } catch (e) {
        return null;
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return null;
    }
    return trustedOrigins.includes(url.origin) ? url.href : null;
};

// Builds the re-authentication target, falling back to the portal base URL when
// redirectUrl is missing or points at an untrusted origin.
export const resolveReAuthUrl = ({
    redirectUrl,
    fromUrl,
    portalURL,
    currentOrigin = window.location.origin,
}) => {
    const baseUrl = (portalURL || currentOrigin).replace(/\/+$/, '');
    if (typeof redirectUrl !== 'string' || !redirectUrl.trim()) {
        return baseUrl;
    }

    // Root-relative paths go to the portal; "//host" and backslashes are
    // protocol-relative/host-confusion tricks and are left to fail validation.
    const isPortalPath =
        redirectUrl.startsWith('/') &&
        !redirectUrl.startsWith('//') &&
        !redirectUrl.includes('\\');
    let target = isPortalPath ? `${baseUrl}${redirectUrl}` : redirectUrl;

    target += `${target.includes('?') ? '&' : '?'}terminateExistingSessions=true`;
    if (fromUrl) {
        target += `&fromUrl=${encodeURIComponent(fromUrl)}`;
    }

    const trustedOrigins = [currentOrigin];
    try {
        trustedOrigins.push(new URL(baseUrl, currentOrigin).origin);
    } catch (e) {
        // baseUrl isn't parseable, currentOrigin is still trusted
    }
    return getSafeRedirectUrl(target, trustedOrigins, currentOrigin) || baseUrl;
};

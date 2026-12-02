// Copyright © 2026 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import { resolveReAuthUrl } from './redirectUtils';

const currentOrigin = 'https://hub.example.com';
const portalURL = 'https://portal.example.com';
const resolve = args => resolveReAuthUrl({ portalURL, currentOrigin, ...args });

describe('resolveReAuthUrl - legitimate flows (unchanged behavior)', () => {
    it('sends a root-relative path to the portal', () => {
        expect(resolve({ redirectUrl: '/admin/login' })).toBe(
            'https://portal.example.com/admin/login?terminateExistingSessions=true'
        );
    });

    it('uses & when the url already carries ?token=', () => {
        expect(resolve({ redirectUrl: '/admin/login?token=abc' })).toBe(
            'https://portal.example.com/admin/login?token=abc&terminateExistingSessions=true'
        );
    });

    it('accepts an absolute url on the current origin or the portal origin', () => {
        expect(resolve({ redirectUrl: 'https://hub.example.com/x' })).toBe(
            'https://hub.example.com/x?terminateExistingSessions=true'
        );
        expect(resolve({ redirectUrl: 'https://portal.example.com/x' })).toBe(
            'https://portal.example.com/x?terminateExistingSessions=true'
        );
    });

    it('appends an encoded fromUrl', () => {
        expect(
            resolve({
                redirectUrl: '/a',
                fromUrl: 'https://hub.example.com/#/apis?x=1',
            })
        ).toBe(
            'https://portal.example.com/a?terminateExistingSessions=true' +
                '&fromUrl=https%3A%2F%2Fhub.example.com%2F%23%2Fapis%3Fx%3D1'
        );
    });
});

describe('resolveReAuthUrl - open redirect / XSS payloads', () => {
    it.each([
        'javascript:alert(document.domain)//',
        'https://evil.example/phish',
        '//evil.example/phish',
        '/\\evil.example',
        '\\\\evil.example',
        'data:text/html,<script>alert(1)</script>',
    ])('falls back to the portal for %s', payload => {
        expect(resolve({ redirectUrl: payload })).toBe(
            'https://portal.example.com'
        );
    });
});

describe('resolveReAuthUrl - review findings', () => {
    it.each([undefined, null, '', '   ', ['/a', '/b']])(
        'falls back to the portal, not /undefined, when redirectUrl is %p',
        redirectUrl => {
            expect(resolve({ redirectUrl })).toBe('https://portal.example.com');
        }
    );

    it('falls back to the current origin when portalURL is missing', () => {
        expect(
            resolveReAuthUrl({
                redirectUrl: undefined,
                portalURL: undefined,
                currentOrigin,
            })
        ).toBe(currentOrigin);
        expect(
            resolveReAuthUrl({
                redirectUrl: 'javascript:alert(1)',
                portalURL: '',
                currentOrigin,
            })
        ).toBe(currentOrigin);
    });

    it('does not double the ? when the url already has non-token query params', () => {
        expect(resolve({ redirectUrl: '/apis?category=financial' })).toBe(
            'https://portal.example.com/apis?category=financial&terminateExistingSessions=true'
        );
    });

    it('does not produce a double slash when portalURL has a trailing slash', () => {
        expect(
            resolveReAuthUrl({
                redirectUrl: '/a',
                portalURL: 'https://portal.example.com/',
                currentOrigin,
            })
        ).toBe('https://portal.example.com/a?terminateExistingSessions=true');
    });
});

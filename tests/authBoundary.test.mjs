import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import {create, act} from 'react-test-renderer';
import AuthBoundary from '../components/AuthBoundary.js';
import {AuthProvider, useAuth} from '../components/AuthContext.js';

const element = React.createElement;

test('a protected route waits for session restoration before rendering or redirecting', () => {
    const redirects = [];
    const replace = path => redirects.push(path);
    let rendered;
    act(() => { rendered = create(element(AuthBoundary, {isAuthenticated: null, pathname: '/lookup', replace},
        element('div', null, 'Lookup'))); });
    assert.equal(rendered.toJSON().children[0], 'Loading...');
    assert.deepEqual(redirects, []);
    act(() => { rendered.update(element(AuthBoundary, {isAuthenticated: true, pathname: '/lookup', replace},
        element('div', null, 'Lookup'))); });
    assert.equal(rendered.toJSON().children[0], 'Lookup');
    assert.deepEqual(redirects, []);
    act(() => { rendered.unmount(); });
});

test('unauthenticated sessions redirect all protected routes, while public pages stay accessible', () => {
    for (const pathname of ['/lookup', '/decks-list', '/decks/[deckId]', '/settings', '/cards-review/[deckId]']) {
        const redirects = [];
        let rendered;
        act(() => { rendered = create(element(AuthBoundary, {isAuthenticated: false, pathname,
            replace: path => redirects.push(path)}, element('div', null, 'Protected'))); });
        assert.equal(rendered.toJSON().children[0], 'Loading...');
        assert.deepEqual(redirects, ['/login']);
        act(() => { rendered.unmount(); });
    }
    for (const pathname of ['/login', '/register']) {
        const redirects = [];
        let rendered;
        act(() => { rendered = create(element(AuthBoundary, {isAuthenticated: false, pathname,
            replace: path => redirects.push(path)}, element('div', null, 'Public'))); });
        assert.equal(rendered.toJSON().children[0], 'Public');
        assert.deepEqual(redirects, []);
        act(() => { rendered.unmount(); });
    }
});

test('provider restores and synchronizes sessions, then stops listening when unmounted', () => {
    let token = 'saved-token';
    const listeners = new Set();
    globalThis.localStorage = {getItem: () => token, removeItem: () => { token = null; }};
    globalThis.window = {
        addEventListener: (_, listener) => listeners.add(listener),
        removeEventListener: (_, listener) => listeners.delete(listener),
    };
    let auth;
    function Consumer() { auth = useAuth(); return null; }
    let rendered;
    try {
        act(() => { rendered = create(element(AuthProvider, null, element(Consumer))); });
        assert.equal(auth.isAuthenticated, true);
        token = null;
        act(() => { for (const listener of listeners) listener({key: 'token'}); });
        assert.equal(auth.isAuthenticated, false);
        token = 'another-token';
        act(() => { for (const listener of listeners) listener({key: 'token'}); });
        assert.equal(auth.isAuthenticated, true);
        act(() => auth.logout());
        assert.equal(auth.isAuthenticated, false);
        assert.equal(token, null);
        act(() => rendered.unmount());
        assert.equal(listeners.size, 0);
    } finally {
        delete globalThis.window;
        delete globalThis.localStorage;
    }
});

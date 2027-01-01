import assert from 'node:assert/strict';
import test from 'node:test';
import axios from 'axios';
import {installAuthInterceptors} from '../api/authSession.js';

function session(initialToken = 'saved-token') {
    let token = initialToken;
    const storage = {
        getItem: () => token,
        setToken: value => { token = value; },
    };
    const api = axios.create();
    let expired = 0;
    const cleanup = installAuthInterceptors(api, storage, () => { expired++; });
    return {api, storage, cleanup, expired: () => expired};
}

function unauthorized(config) {
    return Promise.reject(new axios.AxiosError('Unauthorized', undefined, config, undefined,
        {status: 401, config}));
}

test('protected requests use the restored token and clean up interceptors', async () => {
    const {api, cleanup} = session();
    api.defaults.adapter = async config => ({status: 200, config});
    assert.equal((await api.get('/user-decks')).config.headers.get('Authorization'), 'Bearer saved-token');
    cleanup();
    assert.equal((await api.get('/user-decks')).config.headers.get('Authorization'), undefined);
});

test('a 401 for the active session expires it, but other failures do not', async () => {
    const {api, expired, cleanup} = session();
    api.defaults.adapter = unauthorized;
    await assert.rejects(api.get('/user-decks'));
    assert.equal(expired(), 1);
    api.defaults.adapter = config => Promise.reject(new axios.AxiosError('Forbidden', undefined, config, undefined,
        {status: 403, config}));
    await assert.rejects(api.get('/user-decks'));
    assert.equal(expired(), 1);
    cleanup();
});

test('login and registration errors do not expire an existing session', async () => {
    const {api, expired, cleanup} = session();
    api.defaults.adapter = config => {
        assert.equal(config.headers.get('Authorization'), undefined);
        return unauthorized(config);
    };
    await assert.rejects(api.post('/login'));
    await assert.rejects(api.post('/register'));
    assert.equal(expired(), 0);
    cleanup();
});

test('a late 401 from an old token does not expire a new session', async () => {
    const {api, storage, expired, cleanup} = session('old-token');
    api.defaults.adapter = config => {
        storage.setToken('new-token');
        return unauthorized(config);
    };
    await assert.rejects(api.get('/user-decks'));
    assert.equal(expired(), 0);
    cleanup();
});

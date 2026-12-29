import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../api/axios.js';
import {registerUser, registrationError} from '../api/registration.js';

test('registration sends the API fields unchanged', async t => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 201, config});
    const {config} = await registerUser({username: 'Réader', email: 'a@example.com', password: 'secret12', confirmation: 'ignored'});
    assert.equal(config.method, 'post');
    assert.equal(config.url, '/register');
    assert.deepEqual(JSON.parse(config.data), {username: 'Réader', email: 'a@example.com', password: 'secret12'});
});

test('registration errors explain conflicts and handle failures', () => {
    assert.equal(registrationError({response: {status: 409, data: 'Username already exists'}}), 'That username is already taken.');
    assert.equal(registrationError({response: {status: 409, data: 'Email already exists'}}), 'That email is already registered.');
    assert.match(registrationError({response: {status: 400}}), /Check/);
    assert.match(registrationError({}), /try again/);
});

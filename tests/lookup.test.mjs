import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../api/axios.js';
import {lookupWeb} from '../api/lookup.js';

test('lookup sends the context sentence and selected languages', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 200, data: {}, config});
    const {config} = await lookupWeb({word: ' bank ', context: 'She sat by the river bank.',
        responseLanguage: 'en', translationLanguages: ['fr', 'de']});
    assert.equal(config.url, '/lookup-web/bank');
    assert.deepEqual(config.params, {context: 'She sat by the river bank.', responseLanguage: 'en',
        translationLanguages: 'fr,de'});
});

test('lookup omits blank context and unselected translations', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 200, data: {}, config});
    const {config} = await lookupWeb({word: '犬', context: '  ', responseLanguage: 'en', translationLanguages: []});
    assert.equal(config.url, `/lookup-web/${encodeURIComponent('犬')}`);
    assert.deepEqual(config.params, {responseLanguage: 'en'});
});


test('lookup sends an explicitly selected word language', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 200, data: {}, config});
    const {config} = await lookupWeb({word: 'gift', wordLanguage: 'de', context: '', responseLanguage: 'en', translationLanguages: []});
    assert.equal(config.params.wordLanguage, 'de');
});


test('web lookup forwards language and context options', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 200, data: {}, config});
    const {config} = await lookupWeb({word: ' шаланда ', wordLanguage: 'uk', context: 'У порту',
        responseLanguage: 'en', translationLanguages: ['ru']});
    assert.equal(config.url, `/lookup-web/${encodeURIComponent('шаланда')}`);
    assert.deepEqual(config.params, {wordLanguage: 'uk', context: 'У порту', responseLanguage: 'en', translationLanguages: 'ru'});
});

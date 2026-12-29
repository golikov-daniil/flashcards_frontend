import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../api/axios.js';
import {deleteCard} from '../api/cards.js';

test('card deletion sends the exact card key in the request body', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    api.defaults.adapter = async config => ({status: 204, config});
    const {config} = await deleteCard({DeckID: 9, Back: ' Schön / 你好 ', Front: 'ignored'});
    assert.equal(config.method, 'delete');
    assert.equal(config.url, '/flashcards');
    assert.deepEqual(JSON.parse(config.data), {DeckID: 9, Back: ' Schön / 你好 '});
});

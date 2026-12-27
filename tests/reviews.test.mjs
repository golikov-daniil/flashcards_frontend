import assert from 'node:assert/strict';
import test from 'node:test';
import api from '../api/axios.js';
import {submitReview} from '../api/reviews.js';

test('reviews keep the exact card key and both answer outcomes in the JSON request', async (t) => {
    const originalAdapter = api.defaults.adapter;
    t.after(() => { api.defaults.adapter = originalAdapter; });
    // Inspect the request after Axios serializes it, without updating a real card.
    api.defaults.adapter = async config => ({status: 200, config});

    const card = {DeckID: 9, Front: 'beautiful', Back: ' Schön '};
    for (const remembered of [true, false]) {
        const {config} = await submitReview(card, remembered);
        assert.equal(config.method, 'post');
        assert.equal(config.url, '/update-card');
        assert.deepEqual(JSON.parse(config.data), {
            DeckID: 9,
            Back: ' Schön ',
            Remembered: remembered
        });
    }
});

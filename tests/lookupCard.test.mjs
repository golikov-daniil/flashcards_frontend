import assert from 'node:assert/strict';
import test from 'node:test';
import {lookupCardForm} from '../api/lookupCard.js';

test('saving a lookup includes its etymology with the other card fields', () => {
    const form = lookupCardForm({deckId: 3, front: 'river edge', back: 'bank', etymology: ' Old Norse banki ',
        example: 'A river bank.', translations: {fr: 'rive'}});
    assert.equal(form.get('Etymology'), 'Old Norse banki');
    assert.equal(form.get('DeckID'), '3');
    assert.equal(form.get('Example'), 'A river bank.');
    assert.deepEqual(JSON.parse(form.get('Translations')), {fr: 'rive'});
});

test('saving a lookup without etymology omits the optional field', () => {
    const form = lookupCardForm({deckId: 3, front: 'meaning', back: 'word', etymology: '  '});
    assert.equal(form.has('Etymology'), false);
    assert.equal(form.has('Translations'), false);
});


test('saving a lookup preserves example occurrence indices and metadata', () => {
    const form = lookupCardForm({deckId: 2, front: 'a barge', back: 'шаланда',
        metadata: 'noun', example: 'У порту стояла шаланда.', occurrenceIndices: '3'});
    assert.equal(form.get('Metadata'), 'noun');
    assert.equal(form.get('Example'), 'У порту стояла шаланда.');
    assert.equal(form.get('OccurrenceIndices'), '3');
});

import assert from 'node:assert/strict';
import test from 'node:test';
import formatTranslations from '../utils/formatTranslations.js';

test('formats the API translation map and omits empty entries', () => {
    assert.equal(formatTranslations({de: ' Apfel ', ru: 'яблоко', fr: ''}), 'de: Apfel | ru: яблоко');
    assert.equal(formatTranslations({}), '');
    assert.equal(formatTranslations(undefined), '');
});

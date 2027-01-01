import assert from 'node:assert/strict';
import test from 'node:test';
import {lookupAssessment} from '../utils/lookupAssessment.js';

test('valid words show meaning confidence and its reason', () => {
    const assessment = lookupAssessment({WordCheck: {Status: 'valid', Reason: 'Known word.', Suggestion: null},
        Confidence: {Level: 'medium', Reason: 'Several meanings.'}});
    assert.equal(assessment.title, 'Word check: valid');
    assert.deepEqual(assessment.confidence, {level: 'medium', reason: 'Several meanings.'});
    assert.equal(assessment.isMisspelling, false);
});

test('misspellings offer a suggestion without presenting confidence', () => {
    const assessment = lookupAssessment({WordCheck: {Status: 'possible_misspelling', Suggestion: ' receive ', Reason: 'Likely typo.'},
        Confidence: {Level: 'high', Reason: 'Should not be displayed.'}});
    assert.equal(assessment.isMisspelling, true);
    assert.equal(assessment.suggestion, 'receive');
    assert.equal(assessment.confidence, null);
    assert.equal(lookupAssessment({WordCheck: {Status: 'possible_misspelling', Suggestion: null}}).suggestion, '');
});

test('uncertain and unavailable assessments do not invent a rating', () => {
    const assessment = lookupAssessment({WordCheck: {Status: 'uncertain', Reason: 'Assessment unavailable.'}, Confidence: null});
    assert.equal(assessment.title, 'Word check: uncertain');
    assert.equal(assessment.reason, 'Assessment unavailable.');
    assert.equal(assessment.confidence, null);
    assert.equal(lookupAssessment({Front: 'older response'}).show, false);
});

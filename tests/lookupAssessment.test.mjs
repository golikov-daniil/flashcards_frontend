import assert from 'node:assert/strict';
import test from 'node:test';
import {lookupAssessment} from '../utils/lookupAssessment.js';

test('valid words show meaning confidence and its reason', () => {
    const assessment = lookupAssessment({WordCheck: {Status: 'valid', Reason: 'Known word.', Suggestion: null},
        Confidence: {Level: 'medium', Reason: 'Several meanings.'}, Grounding: {Status: 'supported', Sources: [{Title: 'Dictionary', Url: 'https://example.org/bank'}]}});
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


test('missing, unverified, or unsafe sources never expose a confidence rating', () => {
    const data = {WordCheck: {Status: 'valid'}, Confidence: {Level: 'high', Reason: 'Certain'}};
    assert.equal(lookupAssessment(data).confidence, null);
    assert.equal(lookupAssessment(data).title, 'Word check: valid (estimate)');
    assert.equal(lookupAssessment({...data, Grounding: {Status: 'unverified', Sources: []}}).supported, false);
    const invalid = lookupAssessment({...data, Grounding: {Status: 'supported', Sources: [{Title: 'bad', Url: 'javascript:alert(1)'}]}});
    assert.equal(invalid.supported, false);
    assert.equal(invalid.confidence, null);
});


test('word language distinguishes detected, selected and unknown', () => {
    const data = {WordCheck: {Status: 'valid'}};
    assert.equal(lookupAssessment({...data, WordLanguage: {Code: 'uk', Status: 'detected'}}).language, 'Ukrainian (estimated)');
    assert.equal(lookupAssessment({...data, WordLanguage: {Code: 'de', Status: 'selected'}}).language, 'German (selected)');
    assert.match(lookupAssessment({...data, WordLanguage: {Code: null, Status: 'unknown'}}).language, /Unknown/);
});

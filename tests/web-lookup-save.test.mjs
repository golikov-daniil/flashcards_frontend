import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Module, {createRequire} from 'node:module';
import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {lookupCardForm} from '../api/lookupCard.js';
import {citationSegments} from '../lib/webCitations.js';

const require = createRequire(import.meta.url);
const babel = require('@babel/core');

// Compile the actual React components and stub only the network boundary and CSS imports.
function loadComponent(file, dependencies) {
    const source = fs.readFileSync(new URL(`../components/${file}`, import.meta.url), 'utf8');
    const {code} = babel.transformSync(source, {filename: file, presets: [require.resolve('next/babel')],
        caller: {name: 'lookup-test', supportsStaticESM: false}});
    const parent = new Module(file);
    parent.filename = file;
    parent.paths = Module._nodeModulePaths(process.cwd());
    const originalLoad = Module._load;
    Module._load = function(id, ...args) {
        if (Object.hasOwn(dependencies, id)) return dependencies[id];
        if (id.startsWith('@babel/runtime/')) return require(`next/dist/compiled/${id}`);
        return originalLoad.call(this, id, ...args);
    };
    try { parent._compile(code, file); } finally { Module._load = originalLoad; }
    return parent.exports.default;
}

test('web card preview saves existing fields to the selected deck; a misspelling cannot be saved', async () => {
    let sent;
    const api = {post: async (url, form) => { sent = {url, form}; }};
    const dependencies = {
        '@/styles/Lookup.module.css': {}, '@/api/axios': api,
        '@/api/lookupCard': {lookupCardForm}, '@/api/decks': {getDeckSummaries: async () => ({data: [{DeckID: 101, Name: 'Test deck', CardCount: 2}]})},
        '@/utils/formatCardCount': {default: value => String(value), __esModule: true},
    };
    const WordDetails = loadComponent('WordDetails.jsx', dependencies);
    const WebLookupResult = loadComponent('WebLookupResult.jsx', {
        '@/styles/Lookup.module.css': {}, '@/lib/webCitations': {citationSegments},
        '@/components/WordDetails': {default: WordDetails, __esModule: true},
    });
    const data = {Status: 'cited', Parts: [{Text: 'A definition.', Citations: []}], WordCheck: {Status: 'valid'},
        Card: {Back: 'алькеж', Front: 'A corner room', Example: 'Це алькеж.', OccurrenceIndices: '1',
            Etymology: 'Polish alkierz', PartOfSpeech: 'noun', Translations: {ru: 'алькеж'}}};
    let tree;
    await act(async () => { tree = TestRenderer.create(React.createElement(WebLookupResult, {word: 'алькеж', data})); });
    const button = label => tree.root.findAllByType('button').find(node => node.children.join('') === label);
    await act(async () => { await button('+ Add to Deck').props.onClick(); });
    assert.ok(button('Add'));
    await act(async () => { await button('Add').props.onClick(); });
    assert.equal(sent.url, '/flashcards');
    assert.equal(sent.form.get('DeckID'), '101');
    assert.equal(sent.form.get('Front'), 'A corner room');
    assert.equal(sent.form.get('Back'), 'алькеж');
    assert.equal(sent.form.get('OccurrenceIndices'), '1');
    assert.equal(sent.form.get('Etymology'), 'Polish alkierz');
    assert.deepEqual(JSON.parse(sent.form.get('Translations')), {ru: 'алькеж'});
    assert.match(JSON.stringify(tree.toJSON()), /Added to deck/);
    await act(async () => { tree.update(React.createElement(WebLookupResult, {word: 'recieve', onSuggestion: () => {},
        data: {Status: 'cited', Parts: [], Card: data.Card, WordCheck: {Status: 'possible_misspelling', Suggestion: 'receive'}}})); });
    assert.equal(button('+ Add to Deck'), undefined);
    assert.ok(button('Look up “receive”'));
});

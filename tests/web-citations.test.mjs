import test from 'node:test';
import assert from 'node:assert/strict';
import {citationSegments} from '../lib/webCitations.js';

test('renders only provider-cited markdown links as clickable citations', () => {
    const url = 'https://example.org/word';
    const segments = citationSegments('Слово ([dictionary](https://example.org/word)).', [
        {Url: url, Title: 'Dictionary', Start: 7, End: Array.from('Слово ([dictionary](https://example.org/word))').length},
    ]);
    assert.deepEqual(segments, [
        {text: 'Слово ('}, {text: 'dictionary', url}, {text: ').'},
    ]);
});

test('uses character positions for citations without markdown and ignores unsafe URLs', () => {
    const segments = citationSegments('😀 слово.', [
        {Url: 'https://example.org', Title: 'Source', End: 7},
        {Url: 'javascript:alert(1)', Title: 'bad', End: 1},
    ]);
    assert.deepEqual(segments, [{text: '😀 слово'}, {text: 'Source', url: 'https://example.org'}, {text: '.'}]);
});

test('renders repeated citations of the same source in their own positions', () => {
    const url = 'https://example.org';
    const first = '[first](https://example.org)';
    const second = '[second](https://example.org)';
    const text = `${first} and ${second}`;
    assert.deepEqual(citationSegments(text, [
        {Url: url, Start: 0, End: first.length},
        {Url: url, Start: first.length + 5, End: text.length},
    ]), [{text: 'first', url}, {text: ' and '}, {text: 'second', url}]);
});

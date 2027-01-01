// Turn provider-supplied citations into links without trusting model-generated HTML.
export function safeSource(url) {
    try {
        const parsed = new URL(url);
        return ['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password && !!parsed.hostname;
    } catch { return false; }
}

export function citationSegments(text, citations) {
    if (typeof text !== 'string') return [];
    const codepoints = Array.from(text);
    const changes = [];
    for (const citation of Array.isArray(citations) ? citations : []) {
        if (!safeSource(citation?.Url)) continue;
        const suffix = `](${citation.Url})`;
        const rangeStart = Number.isInteger(citation.Start) && citation.Start >= 0 && citation.Start <= codepoints.length ?
            codepoints.slice(0, citation.Start).join('').length : 0;
        const rangeEnd = Number.isInteger(citation.End) && citation.End >= 0 && citation.End <= codepoints.length ?
            codepoints.slice(0, citation.End).join('').length : text.length;
        const suffixPos = text.indexOf(suffix, rangeStart);
        const start = suffixPos < 0 ? -1 : text.lastIndexOf('[', suffixPos);
        if (start >= rangeStart && suffixPos + suffix.length <= rangeEnd && !text.slice(start, suffixPos).includes('\n')) {
            changes.push({start, end: suffixPos + suffix.length, label: text.slice(start + 1, suffixPos), url: citation.Url});
        } else if (Number.isInteger(citation.End) && citation.End >= 0 && citation.End <= codepoints.length) {
            const offset = codepoints.slice(0, citation.End).join('').length;
            changes.push({start: offset, end: offset, label: citation.Title || 'Source', url: citation.Url});
        }
    }
    changes.sort((a, b) => a.start - b.start || b.end - a.end);
    const result = [];
    let cursor = 0;
    for (const change of changes) {
        if (change.start < cursor) continue;
        if (change.start > cursor) result.push({text: text.slice(cursor, change.start)});
        result.push({text: change.label || 'Source', url: change.url});
        cursor = change.end;
    }
    if (cursor < text.length) result.push({text: text.slice(cursor)});
    return result;
}

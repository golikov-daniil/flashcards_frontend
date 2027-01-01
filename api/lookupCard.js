export function lookupCardForm({deckId, front, back, metadata, example, occurrenceIndices, synonyms, etymology, classifiers, partOfSpeech, translations}) {
    const form = new FormData();
    form.append('DeckID', String(deckId));
    form.append('Front', front);
    form.append('Back', back);
    for (const [key, value] of Object.entries({Metadata: metadata, Example: example, OccurrenceIndices: occurrenceIndices, Synonyms: synonyms, Etymology: etymology,
        Classifiers: classifiers, PartOfSpeech: partOfSpeech})) {
        const text = (typeof value === 'string' ? value : String(value ?? '')).trim();
        if (text) form.append(key, text);
    }
    if (translations && typeof translations === 'object') {
        const entries = Object.entries(translations).filter(([, value]) =>
            value != null && String(value).trim().length > 0);
        if (entries.length > 0) form.append('Translations', JSON.stringify(Object.fromEntries(entries)));
    }
    return form;
}

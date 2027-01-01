import {LANGUAGES} from './languages.js';

// The assessment is transient lookup feedback, never part of a saved card.
export function lookupAssessment(data) {
    const check = data?.WordCheck;
    if (!check || typeof check !== 'object') return {show: false, isMisspelling: false};

    const isMisspelling = check.Status === 'possible_misspelling';
    const isValid = check.Status === 'valid';
    const titles = {
        valid: 'Word check: valid',
        possible_misspelling: 'Possible misspelling',
        uncertain: 'Word check: uncertain',
    };
    const grounding = data?.Grounding;
    const sources = Array.isArray(grounding?.Sources) ? grounding.Sources.flatMap(source => {
        if (typeof source?.Url !== 'string') return [];
        try {
            const url = new URL(source.Url);
            if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return [];
            return [{url: url.href, title: typeof source.Title === 'string' && source.Title.trim() ? source.Title : url.hostname}];
        } catch { return []; }
    }) : [];
    const supported = grounding?.Status === 'supported' && sources.length > 0;
    const wordLanguage = data?.WordLanguage;
    let language = null;
    if (wordLanguage?.Status === 'unknown') language = 'Unknown — select the word language above for a more targeted lookup.';
    if (['detected', 'selected'].includes(wordLanguage?.Status) && typeof wordLanguage.Code === 'string' && /^[a-z]{2}$/.test(wordLanguage.Code)) {
        const name = LANGUAGES.find(item => (item.code === 'ua' ? 'uk' : item.code) === wordLanguage.Code)?.label || wordLanguage.Code;
        language = `${name} (${wordLanguage.Status === 'detected' ? 'estimated' : 'selected'})`;
    }
    const confidence = data?.Confidence;
    const level = typeof confidence?.Level === 'string' ? confidence.Level.toLowerCase() : '';
    return {
        show: true,
        supported,
        language,
        sources,
        isMisspelling,
        title: isValid && !supported ? 'Word check: valid (estimate)' : (titles[check.Status] || titles.uncertain),
        reason: typeof check.Reason === 'string' ? check.Reason : '',
        suggestion: isMisspelling && typeof check.Suggestion === 'string' ? check.Suggestion.trim() : '',
        confidence: supported && isValid && ['high', 'medium', 'low'].includes(level)
            ? {level, reason: typeof confidence.Reason === 'string' ? confidence.Reason : ''} : null,
    };
}

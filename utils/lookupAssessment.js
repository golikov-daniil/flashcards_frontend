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
    const confidence = data?.Confidence;
    const level = typeof confidence?.Level === 'string' ? confidence.Level.toLowerCase() : '';
    return {
        show: true,
        isMisspelling,
        title: titles[check.Status] || titles.uncertain,
        reason: typeof check.Reason === 'string' ? check.Reason : '',
        suggestion: isMisspelling && typeof check.Suggestion === 'string' ? check.Suggestion.trim() : '',
        confidence: isValid && ['high', 'medium', 'low'].includes(level)
            ? {level, reason: typeof confidence.Reason === 'string' ? confidence.Reason : ''} : null,
    };
}

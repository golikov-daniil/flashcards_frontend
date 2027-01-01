import api from './axios.js';

export function lookupWord({word, context, wordLanguage, responseLanguage, translationLanguages}) {
    return api.get(`/lookup/${encodeURIComponent(word.trim())}`, {
        params: {
            responseLanguage,
            ...(wordLanguage && {wordLanguage}),
            ...(context.trim() && {context}),
            ...(translationLanguages.length > 0 && {translationLanguages: translationLanguages.join(',')}),
        },
    });
}

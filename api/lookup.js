import api from './axios.js';

export function lookupWeb({word, context, wordLanguage, responseLanguage, translationLanguages}) {
    return api.get(`/lookup-web/${encodeURIComponent(word.trim())}`, {
        params: {
            responseLanguage,
            ...(wordLanguage && {wordLanguage}),
            ...(context.trim() && {context}),
            ...(translationLanguages.length > 0 && {translationLanguages: translationLanguages.join(',')}),
        },
    });
}

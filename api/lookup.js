import api from './axios.js';

export function lookupWord({word, context, responseLanguage, translationLanguages}) {
    return api.get(`/lookup/${encodeURIComponent(word.trim())}`, {
        params: {
            responseLanguage,
            ...(context.trim() && {context}),
            ...(translationLanguages.length > 0 && {translationLanguages: translationLanguages.join(',')}),
        },
    });
}

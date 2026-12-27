import api from './axios.js';

export function getDeckSummaries() {
    return api.get('/user-decks');
}

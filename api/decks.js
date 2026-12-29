import api from './axios.js';

export function getDeckSummaries() {
    return api.get('/user-decks');
}

export function createDeck(name, description) {
    return api.post('/decks', {Name: name, Description: description});
}

export function deleteDeck(deckId) {
    return api.delete(`/decks/${deckId}`);
}

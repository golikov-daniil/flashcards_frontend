import api from './axios.js';

export function deleteCard({DeckID, Back}) {
    return api.delete('/flashcards', {data: {DeckID, Back}});
}

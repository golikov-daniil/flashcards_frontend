import api from './axios.js';

export function submitReview({DeckID, Back}, remembered) {
    return api.post('/update-card', {DeckID, Back, Remembered: remembered});
}

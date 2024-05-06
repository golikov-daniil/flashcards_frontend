import React, { useState } from 'react';
import axios from 'axios';

export default function ReviewCards() {
    const [deckId, setDeckId] = useState('');
    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(false);

    const fetchReviewableCards = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:3000/reviewable-cards/${deckId}`);
            setCards(res.data);
            setCurrentIndex(0);
        } catch (error) {
            alert('Failed to fetch cards: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async (cardId, remembered) => {
        try {
            await axios.post(`http://localhost:3000/update-card`, {
                CardID: cardId,
                Remembered: remembered
            });
            if (currentIndex < cards.length - 1) {
                setCurrentIndex(currentIndex + 1);
            } else {
                alert('You have reviewed all cards in this deck.');
                setCards([]);
            }
        } catch (error) {
            alert('Failed to update card: ' + error.message);
        }
    };

    return (
        <div className="container">
            <h1 className="title">Review Flashcards Individually</h1>
            {!cards.length && (
                <div>
                    <input
                        type="number"
                        value={deckId}
                        onChange={e => setDeckId(e.target.value)}
                        placeholder="Deck ID"
                        className="inputField"
                    />
                    <button onClick={fetchReviewableCards} className="button" disabled={loading}>
                        Fetch Cards
                    </button>
                </div>
            )}
            {cards.length > 0 && (
                <div>
                    <div>
                        <p>Card {currentIndex + 1} of {cards.length}</p>
                        <p><strong>Front:</strong> {cards[currentIndex].Front}</p>
                        <p><strong>Back:</strong> {cards[currentIndex].Back}</p>
                        <p><strong>Example:</strong> {cards[currentIndex].Example || "No example provided"}</p>
                    </div>
                    <button onClick={() => handleReview(cards[currentIndex].CardID, true)} className="button">Remembered</button>
                    <button onClick={() => handleReview(cards[currentIndex].CardID, false)} className="button">Forgot</button>
                </div>
            )}
        </div>
    );
}

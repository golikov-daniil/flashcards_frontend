import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from "next/router";
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import shuffleCards from "@/utils/ShuffleCards";

export default function ReviewCards() {
    const router = useRouter();
    const { deckId } = router.query;

    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [cardImage, setCardImage] = useState(null);

    useEffect(() => {
        const fetchReviewableCards = async () => {
            try {
                const shuffle = localStorage.getItem('shuffle') === 'Yes';
                const res = await api.get(`reviewable-cards/${deckId}`);
                let fetchedCards = res.data;
                if (shuffle) {
                    fetchedCards = shuffleCards(fetchedCards);
                }
                setCards(fetchedCards);
            } catch (error) {
                alert('Failed to fetch cards: ' + error.message);
            } finally {
                setLoading(false);
            }
        };

        if (deckId) {
            fetchReviewableCards();
        }
    }, [deckId]);

    useEffect(() => {
        if (cards.length > 0) {
            fetchCardImage(cards[currentIndex].ImageNo);
        }
    }, [currentIndex, cards]);

    const fetchCardImage = async (imageNo) => {
        try {
            if (imageNo) {
                const res = await api.get(`images/${imageNo}`, { responseType: 'blob' });
                const imageUrl = URL.createObjectURL(res.data);
                setCardImage(imageUrl);
            } else {
                setCardImage(null);
            }
        } catch (error) {
            alert('Failed to fetch card image: ' + error.message);
        }
    };

    const { playSuccessSound, playFailureSound } = useAudioManager();

    const handleReview = async (cardId, remembered) => {
        try {
            if (remembered) {
                playSuccessSound();
            } else {
                // playFailureSound();
            }
            await api.post(`/update-card`, {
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

    // If the deck ID is not available yet or loading state is true, return null to avoid rendering anything
    if (!deckId || loading) return null;

    return (
        <div className="container">
            <h1 className="title">Review Flashcards Individually</h1>
            {cards.length > 0 ? (
                <div>
                    <div>
                        <p>Card {currentIndex + 1} of {cards.length}</p>
                        <p><strong>Front:</strong> {cards[currentIndex].Front}</p>
                        <div className="card-container">
                            <p className="card-back"><strong>Back:</strong> {cards[currentIndex].Back}</p>
                            {cards[currentIndex].PartOfSpeech && (<p className="classifier part-of-speech">{cards[currentIndex].PartOfSpeech}</p>)}
                            {cards[currentIndex].Classifiers && cards[currentIndex].Classifiers.split(' ').map((classifier, index) => (
                                <p key={index} className="classifier additional-classifier">{classifier}</p>
                            ))}
                        </div>
                        {cards[currentIndex].Example && (
                            <p><strong>Example:</strong> {cards[currentIndex].Example}</p>
                        )}
                        {cards[currentIndex].Synonyms && (
                            <p><strong>Synonyms:</strong> {cards[currentIndex].Synonyms}</p>
                        )}
                        {cardImage && (
                            <img src={cardImage} alt="Card Image" className="card-image" />
                        )}
                    </div>
                    <button onClick={() => handleReview(cards[currentIndex].CardID, true)}
                            className="button action-button">Remembered
                    </button>
                    <button onClick={() => handleReview(cards[currentIndex].CardID, false)}
                            className="button utility-button">Forgot
                    </button>
                </div>
            ) : (<NoCardsMessage />)}
        </div>
    );
}

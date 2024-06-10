import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from "next/router";
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import shuffleCards from "@/utils/ShuffleCards";

export default function ReviewCards() {
    const router = useRouter();
    const { deckId, mode } = router.query;

    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [flip, setFlip] = useState(false);
    const [cardImage, setCardImage] = useState(null);
    const [includeExamples, setIncludeExamples] = useState(true);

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
                if (fetchedCards.length > 0) {
                    fetchCardImage(fetchedCards[currentIndex].ImageNo);
                }
                const storedSetting = localStorage.getItem('includeExamplesReview') === 'Yes';
                setIncludeExamples(storedSetting);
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
        if (cards.length > 0 && currentIndex < cards.length) {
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
                playFailureSound();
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
        } finally {
            setFlip(false); // Reset flip state for the next card
        }
    };

    const handleFlip = () => {
        setFlip(!flip);
    };

    if (!deckId || loading) return null;

    return (
        <div className="container-review">
            <h1 className="title">Review Flashcards Individually</h1>
            {cards.length > 0 ? (<>
                    <p>Card {currentIndex + 1} of {cards.length}</p>
                    <div className="card-flip-container">
                        <div className="card-flip" onClick={handleFlip}>
                            <div className={`card-content ${flip ? 'flip' : ''}`}>
                                <div className="front">
                                    <p>
                                        {mode === 'reverse' ? cards[currentIndex].Back : cards[currentIndex].Front}
                                        {cards[currentIndex].PartOfSpeech && (
                                            <span className="classifier-review">{cards[currentIndex].PartOfSpeech}</span>
                                        )}
                                        {cards[currentIndex].Classifiers && cards[currentIndex].Classifiers.split(' ').map((classifier, index) => (
                                            <span key={index} className="classifier-review">{classifier}</span>
                                        ))}
                                    </p>
                                </div>
                                <div className="back">
                                    <p>
                                        {mode === 'reverse' ? cards[currentIndex].Front : cards[currentIndex].Back}
                                    </p>
                                    {cards[currentIndex].Synonyms && (
                                        <p className="synonyms">
                                            <strong>Synonyms:</strong> {cards[currentIndex].Synonyms.split(',').join(', ')}
                                        </p>
                                    )}
                                    {includeExamples && cards[currentIndex].Example && (
                                        <p className="example"><strong>Example:</strong> {cards[currentIndex].Example}
                                        </p>
                                    )}
                                    {cardImage && (
                                        <img src={cardImage} alt="Card Image" className="card-image"/>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="button-container-review">
                            <button onClick={() => handleReview(cards[currentIndex].CardID, true)}
                                    className="button button-review action-button">Remembered
                            </button>
                            <button onClick={() => handleReview(cards[currentIndex].CardID, false)}
                                    className="button button-review utility-button">Forgot
                            </button>
                        </div>
                    </div>
                </>
            ) : (<NoCardsMessage/>)}
        </div>
    );
}

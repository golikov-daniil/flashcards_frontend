import React, {useEffect, useState} from 'react';
import api from '@/api/axios';
import {useRouter} from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";
import shuffleCards from "@/utils/ShuffleCards";

// Main Component
export default function TestKnowledgeCards() {
    const router = useRouter();
    const {deckId} = router.query;
    const {playSuccessSound, playFailureSound} = useAudioManager();

    const [state, setState] = useState({
        cards: [],
        incorrectCards: [],
        correctCards: [],
        currentIndex: 0,
        loading: true,
        userInput: '',
        showCorrectAnswer: false,
        includeExamples: true,
        cardImage: null,
        shuffle: false,
    });

    useEffect(() => {
        const fetchReviewableCards = async () => {
            if (deckId) {
                try {
                    const shuffle = localStorage.getItem('shuffle') === 'Yes';
                    const res = await api.get(`reviewable-cards/${deckId}`);
                    let fetchedCards = res.data;
                    if (shuffle) {
                        fetchedCards = shuffleCards(fetchedCards);
                    }
                    setState(prev => ({
                        ...prev,
                        cards: fetchedCards,
                        loading: false
                    }));
                    if (res.data.length > 0) {
                        fetchCardImage(res.data[0].ImageNo);
                    }
                } catch (error) {
                    alert('Failed to fetch cards: ' + error.message);
                    setState(prev => ({...prev, loading: false}));
                }
            }
        };
        fetchReviewableCards();
        const includeExamples = localStorage.getItem('includeExamplesCheck') === 'Yes';
        setState(prev => ({...prev, includeExamples}));
    }, [deckId]);

    const handleCheckAnswer = async () => {
        const {cards, currentIndex, userInput} = state;
        const card = cards[currentIndex];
        const isCorrect = userInput.trim().toLowerCase() === card.Back.trim().toLowerCase();
        setState(prev => ({...prev, showCorrectAnswer: true,}));

        if (isCorrect) {
            playSuccessSound();
            setState(prev => ({
                ...prev,
                correctCards: [...prev.correctCards, card]
            }));
        } else {
            playFailureSound();
            setState(prev => ({
                ...prev,
                incorrectCards: [...prev.incorrectCards, card]
            }));
        }
        await api.post(`/update-card`, {CardID: card.CardID, Remembered: isCorrect});
    };

    const fetchCardImage = async (imageNo) => {
        try {
            if (imageNo) {
                const res = await api.get(`images/${imageNo}`, {responseType: 'blob'});
                const imageUrl = URL.createObjectURL(res.data);
                setState(prev => ({...prev, cardImage: imageUrl}));
            } else {
                setState(prev => ({...prev, cardImage: null}));
            }
        } catch (error) {
            alert('Failed to fetch card image: ' + error.message);
        }
    };

    const moveToNextCard = () => {
        const {cards, currentIndex} = state;
        const nextIndex = currentIndex + 1;
        if (nextIndex >= 10 || nextIndex >= cards.length) {
            // Redirect to results page when word count is reached or no more cards are available
            router.push({
                pathname: '/results-page',
                query: {
                    incorrectCards: JSON.stringify(state.incorrectCards),
                    correctCards: JSON.stringify(state.correctCards)
                }
            });
        } else {
            setState(prev => ({
                ...prev,
                currentIndex: nextIndex,
                showCorrectAnswer: false,
                userInput: ''
            }));
            fetchCardImage(cards[nextIndex].ImageNo);
        }
    };

    const {cards, currentIndex, userInput, showCorrectAnswer, loading, includeExamples, cardImage} = state;

    if (!deckId || loading) return null;

    return (
        <div className="container">
            <h1 className="title">Test Your Knowledge</h1>
            {cards.length > 0 ? (
                <CardInteraction
                    currentIndex={currentIndex}
                    totalCards={cards.length}
                    card={cards[currentIndex]}
                    userInput={userInput}
                    showCorrectAnswer={showCorrectAnswer}
                    includeExamples={includeExamples}
                    cardImage={cardImage}
                    onChangeInput={(e) => setState(prev => ({...prev, userInput: e.target.value}))}
                    onCheckAnswer={handleCheckAnswer}
                    onNextCard={moveToNextCard}
                />
            ) : (
                <NoCardsMessage/>
            )}
        </div>
    );
}

import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";

// Main Component
export default function TestKnowledgeCards() {
    const router = useRouter();
    const { deckId } = router.query;
    const { playSuccessSound, playFailureSound } = useAudioManager();

    const [state, setState] = useState({
        cards: [],
        incorrectCards: [],
        currentIndex: 0,
        loading: true,
        userInput: '',
        showCorrectAnswer: false,
        includeExamples: true, // Default to true initially
        cardImage: null
    });

    // Fetch Reviewable Cards
    useEffect(() => {
        const fetchReviewableCards = async () => {
            if (deckId) {
                try {
                    const res = await api.get(`reviewable-cards/${deckId}`);
                    setState(prev => ({
                        ...prev,
                        cards: res.data,
                        currentIndex: 0,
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

        // Retrieve the "Include Examples" setting from localStorage
        const includeExamples = localStorage.getItem('includeExamples') === 'Yes';
        setState(prev => ({...prev, includeExamples}));

    }, [deckId]);
// Handle Answer Check
    const handleCheckAnswer = async () => {
        const { cards, currentIndex, userInput } = state;
        const card = cards[currentIndex];
        const isCorrect = userInput.trim().toLowerCase() === card.Back.trim().toLowerCase();
        setState(prev => ({...prev, showCorrectAnswer: !isCorrect}));
        if (isCorrect) {
            playSuccessSound();
            moveToNextCard();
        } else {
            playFailureSound();
            setState(prev => ({
                ...prev,
                incorrectCards: [...prev.incorrectCards, card]
            }));
        }
        await api.post(`/update-card`, {CardID: card.CardID, Remembered: isCorrect});
    };

    // Fetch Card Image
    const fetchCardImage = async (imageNo) => {
        try {
            if (imageNo) {
                const res = await api.get(`images/${imageNo}`, { responseType: 'blob' });
                const imageUrl = URL.createObjectURL(res.data);
                setState(prev => ({ ...prev, cardImage: imageUrl }));
            } else {
                setState(prev => ({ ...prev, cardImage: null }));
            }
        } catch (error) {
            alert('Failed to fetch card image: ' + error.message);
        }
    };

    // Move to Next Card
    const moveToNextCard = () => {
        const { cards, currentIndex } = state;
        const nextIndex = currentIndex + 1;
        if (nextIndex < cards.length) {
            setState(prev => ({
                ...prev,
                currentIndex: nextIndex,
                showCorrectAnswer: false,
                userInput: ''
            }));
            fetchCardImage(cards[nextIndex].ImageNo);
        } else {
            alert('You have completed the review session.');
            setState(prev => ({...prev, cards: [], incorrectCards: []}));
        }
    };

    const { cards, currentIndex, userInput, showCorrectAnswer, loading, includeExamples, cardImage } = state;

    // Avoid rendering if data is loading or no deckId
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

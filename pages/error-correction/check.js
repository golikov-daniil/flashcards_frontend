import React, {useEffect, useState} from 'react';
import api from '@/api/axios';
import {useRouter} from 'next/router';
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";

// Main Component
export default function TestKnowledgeCards() {
    const router = useRouter();
    const {playSuccessSound, playFailureSound} = useAudioManager();
    const {incomingCards} = router.query;

    const [state, setState] = useState({
        cards: [],
        incorrectCards: [],
        correctCards: [],
        currentIndex: 0,
        userInput: '',
        showCorrectAnswer: false,
        cardImage: null,
        loading: true,
        includeExamples: true,
    });
    useEffect(() => {
        const fetchReviewableCards = async () => {
            if (incomingCards) {
                const incomingCardsParsed = incomingCards ? JSON.parse(incomingCards) : [];
                setState(prev => ({
                    ...prev,
                    cards: incomingCardsParsed,
                    loading: false
                }));
                fetchCardImage(incomingCardsParsed[0].ImageNo);
            }
        };
        fetchReviewableCards();
        const includeExamples = localStorage.getItem('includeExamplesCheck') === 'Yes';
        setState(prev => ({...prev, includeExamples}));
    }, [incomingCards]);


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
        if (nextIndex >= cards.length) {
            // Redirect to results page when word count is reached or no more cards are available
            router.push({
                pathname: '/results-page',
                query: {
                    correctCards: JSON.stringify(state.correctCards),
                    incorrectCards: JSON.stringify(state.incorrectCards)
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

    const {cards, currentIndex, userInput, includeExamples, showCorrectAnswer, loading, cardImage} = state;
    if (loading) { return null}
    return (
        <div className="container">
            <h1 className="title">Test Your Knowledge</h1>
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
        </div>
    );
}

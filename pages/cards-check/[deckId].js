import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";

// Custom Hook for card review logic
function useCardReview(deckId) {
    const [state, setState] = useState({
        cards: [],
        incorrectCards: [],
        currentIndex: 0,
        loading: true,
        userInput: '',
        showCorrectAnswer: false,
        correctAnswer: '',
        reviewMode: false,
        includeExamples: true, // Default to true initially
        cardImage: null
    });
    const { playSuccessSound, playFailureSound } = useAudioManager();

    useEffect(() => {
        const fetchReviewableCards = async () => {
            try {
                const res = await api.get(`reviewable-cards/${deckId}`);
                setState(prev => ({
                    ...prev,
                    cards: res.data,
                    incorrectCards: [],
                    currentIndex: 0,
                    reviewMode: false,
                    loading: false
                }));
                if (res.data.length > 0) {
                    fetchCardImage(res.data[0].ImageNo);
                }
            } catch (error) {
                alert('Failed to fetch cards: ' + error.message);
                setState(prev => ({...prev, loading: false}));
            }
        };

        if (deckId) {
            fetchReviewableCards();
        }
        // Retrieve the "Include Examples" setting from localStorage
        const includeExamples = localStorage.getItem('includeExamples') === 'Yes';
        setState(prev => ({...prev, includeExamples}));
    }, [deckId]);

    const handleCheckAnswer = async () => {
        const {cards, currentIndex, userInput, reviewMode} = state;
        const card = cards[currentIndex];
        const isCorrect = userInput.trim().toLowerCase() === card.Back.trim().toLowerCase();
        setState(prev => ({...prev, correctAnswer: card.Back}));

        if (isCorrect) {
            playSuccessSound()
            moveToNextCard();
        } else {
            playFailureSound()
            setState(prev => ({
                ...prev,
                showCorrectAnswer: true,
                incorrectCards: reviewMode ? [...prev.incorrectCards, card] : [...prev.incorrectCards, card]
            }));
        }

        if (!reviewMode) {
            await api.post(`/update-card`, {CardID: card.CardID, Remembered: isCorrect});
        }
    };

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

    const moveToNextCard = () => {
        const {cards, currentIndex, incorrectCards} = state;
        const nextIndex = currentIndex + 1;
        if (nextIndex < cards.length) {
            setState(prev => ({
                ...prev,
                currentIndex: nextIndex,
                showCorrectAnswer: false,
                userInput: ''
            }));
            fetchCardImage(cards[nextIndex].ImageNo);
        } else if (incorrectCards.length > 0) {
            setState({
                ...state,
                cards: incorrectCards,
                incorrectCards: [],
                currentIndex: 0,
                reviewMode: true,
                showCorrectAnswer: false,
                userInput: ''
            });
        } else {
            alert('You have completed the review session.');
            setState({...state, cards: [], incorrectCards: []});
        }
    };

    return {
        state,
        setState,
        handleCheckAnswer,
        moveToNextCard
    };
}

// Main Component
export default function TestKnowledgeCards() {
    const router = useRouter();
    const {deckId} = router.query;
    const {state, setState, handleCheckAnswer, moveToNextCard} = useCardReview(deckId);
    const {cards, currentIndex, userInput, showCorrectAnswer, correctAnswer, loading, includeExamples, cardImage} = state;

    // If the deck ID is not available yet or loading state is true, return null to avoid rendering anything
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
                    correctAnswer={correctAnswer}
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

function replaceWordsWithBlank(sentence, wordIndexes) {
    let wordIndexesArr = wordIndexes.split(",").map(Number);
    let words = sentence.split(" ");

    for (let index of wordIndexesArr) {
        if (index >= 0 && index < words.length) {
            words[index] = "-------";
        }
    }

    return words.filter(word => word !== "").join(" ");
}

// Component for card interaction
function CardInteraction({
                             currentIndex,
                             totalCards,
                             card,
                             userInput,
                             showCorrectAnswer,
                             correctAnswer,
                             includeExamples,
                             cardImage,
                             onChangeInput,
                             onCheckAnswer,
                             onNextCard
                         }) {
    return (
        <div>
            <p>Card {currentIndex + 1} of {totalCards}</p>
            <div className="card-container">
                <p className="card-back"><strong>Question:</strong> {card.Front}</p>
                {card.PartOfSpeech && <p className="classifier part-of-speech">{card.PartOfSpeech}</p>}
                {card.Classifiers && card.Classifiers.split(' ').map((classifier, index) => (
                    <p key={index} className="classifier additional-classifier">{classifier}</p>
                ))}
            </div>
            {includeExamples && card.Example && (
                <p><strong>Example:</strong> {replaceWordsWithBlank(card.Example, card.OccurrenceIndices)}</p>
            )}
            {card.Synonyms && (
                <p><strong>Synonyms:</strong> {card.Synonyms}</p>
            )}
            {cardImage && (
                <img src={cardImage} alt="Card Image" className="card-image" />
            )}
            <input
                type="text"
                value={userInput}
                onChange={onChangeInput}
                placeholder="Type your answer here"
                className="inputField"
                disabled={showCorrectAnswer}
            />
            {showCorrectAnswer ? (
                <>
                    <p><strong>Correct Answer:</strong> {correctAnswer}</p>
                    <button onClick={onNextCard} className="button view-button">Next Card</button>
                </>
            ) : (
                <button onClick={onCheckAnswer} className="button view-button">Submit Answer</button>
            )}
        </div>
    );
}

import React, {useEffect, useState} from 'react';
import api from '@/api/axios';
import {useRouter} from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";

export default function LiveTestKnowledgeCards() {
    const router = useRouter();
    const {deckId} = router.query;

    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
    const [correctAnswer, setCorrectAnswer] = useState('');

    const { playSuccessSound, playFailureSound } = useAudioManager();

    useEffect(() => {
        if (deckId) {
            fetchReviewableCards();
        }
    }, [deckId]);

    const fetchReviewableCards = async () => {
        setLoading(true);
        try {
            const res = await api.get(`reviewable-cards/${deckId}`);
            setCards(res.data);
            setCurrentIndex(0);
        } catch (error) {
            alert('Failed to fetch cards: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userInput.trim().toLowerCase() === cards[currentIndex]?.Back.trim().toLowerCase()) {
            handleCorrectAnswer();
        }
    }, [userInput]);

    const handleCorrectAnswer = async () => {
        playSuccessSound();
        setCorrectAnswer(cards[currentIndex].Back); // Save the correct answer to state
        setShowCorrectAnswer(true);                // Show the correct answer
        await updateCardStatus(true);
    };

    const handleSkip = async () => {
        setCorrectAnswer(cards[currentIndex].Back);  // Save the correct answer to state
        setShowCorrectAnswer(true);                // Show the correct answer
        await updateCardStatus(false);
    };

    const updateCardStatus = async (remembered) => {
        await api.post(`/update-card`, {
            CardID: cards[currentIndex].CardID, Remembered: remembered
        });
    };
    const moveToNextCard = () => {
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setUserInput(''); // Clear input for the next card
            setShowCorrectAnswer(false);  // Hide correct answer for next card
        } else {
            alert('You have completed the review of all cards in this deck.');
            setCards([]);
        }
    };
    // If the deck ID is not available yet or loading state is true, return null to avoid rendering anything
    if (!deckId || loading) return null;
    return (<div className="container">
        <h1 className="title">Live Test Your Knowledge</h1>
        {cards.length > 0 ? (<div>
                <div>
                    <p>Card {currentIndex + 1} of {cards.length}</p>
                    <p><strong>Question:</strong> {cards[currentIndex].Front}</p>
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your answer here"
                        className="inputField"
                        autoComplete="off"
                        disabled={showCorrectAnswer}
                    />
                    {showCorrectAnswer ? (<>
                        <p><strong>Correct Answer:</strong> {correctAnswer}</p>
                        <button onClick={moveToNextCard} className="button view-button">Next Card</button>
                    </>) : (<button onClick={handleSkip} className="button utility-button">Skip</button>)}
                </div>
            </div>) :
            (<NoCardsMessage/>)}
    </div>);
}

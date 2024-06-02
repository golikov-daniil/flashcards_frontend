import React, {useEffect, useState} from 'react';
import api from '@/api/axios';
import {useRouter} from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";
import useCards from "@/components/useCards"; // Ensure the path is correct based on your project structure
import useCardImage from "@/components/useCardsImage"; // Ensure the path is correct based on your project structure

// Main Component
export default function TestKnowledgeCards() {
    const router = useRouter();
    const {deckId} = router.query;
    const {playSuccessSound, playFailureSound} = useAudioManager();
    const {cards, currentIndex, setCurrentIndex, loading} = useCards(deckId, false);
    const {cardImage, fetchCardImage} = useCardImage();

    // State to manage the user input and whether the correct answer is shown
    const [userInput, setUserInput] = useState('');
    const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
    const [includeExamples, setIncludeExamples] = useState(true);
    const [correctCards, setCorrectCards] = useState([]);
    const [incorrectCards, setIncorrectCards] = useState([]);

    useEffect(() => {
        const storedSetting = localStorage.getItem('includeExamplesCheck') === 'Yes';
        setIncludeExamples(storedSetting);
    }, []);

    const handleCheckAnswer = async () => {
        const card = cards[currentIndex];
        const isCorrect = userInput.trim().toLowerCase() === card.Back.trim().toLowerCase();
        setShowCorrectAnswer(true);

        if (isCorrect) {
            playSuccessSound();
            setCorrectCards(previousCards => [...previousCards, cards[currentIndex]]);
        } else {
            playFailureSound();
            setIncorrectCards(previousCards => [...previousCards, cards[currentIndex]]);
        }
        await api.post(`/update-card`, {CardID: card.CardID, Remembered: isCorrect});
    };
    const moveToNextCard = () => {
        const nextIndex = currentIndex + 1;
        if (nextIndex >= 10 || nextIndex >= cards.length) {
            // Redirect to results page when word count is reached or no more cards are available
            router.push({
                pathname: '/results-page',
                query: {
                    incorrectCards: JSON.stringify(incorrectCards),
                    correctCards: JSON.stringify(correctCards)
                }
            });
        } else {
            setCurrentIndex(nextIndex);
            setUserInput('')
            setShowCorrectAnswer(false)
            fetchCardImage(cards[nextIndex].ImageNo);
        }
    };


    // Component render
    if (loading) return null; // Render nothing when data is loading
    if (!cards.length) return <NoCardsMessage/>; // Show no cards message if no cards are available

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
                onChangeInput={(e) => setUserInput(e.target.value)}
                onCheckAnswer={handleCheckAnswer}
                onNextCard={moveToNextCard}
            />
        </div>
    );
}

import React, {useEffect, useState} from 'react';
import api from '@/api/axios';
import {useRouter} from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";
import useCards from "@/components/useCards";
import useCardImage from "@/components/useCardsImage";

export default function LiveTestKnowledgeCards() {
    const router = useRouter();
    const {deckId} = router.query;
    const {cards, currentIndex, setCurrentIndex, loading, setCards} = useCards(deckId, true);
    const {cardImage, fetchCardImage} = useCardImage();
    const {playSuccessSound, playFailureSound} = useAudioManager();
    const [userInput, setUserInput] = useState('');
    const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
    const [incorrectCards, setIncorrectCards] = useState([]);
    const [correctCards, setCorrectCards] = useState([]);
    const [includeExamples, setIncludeExamples] = useState(true);


    useEffect(() => {
        const storedSetting = localStorage.getItem('includeExamplesCheck') === 'Yes';
        setIncludeExamples(storedSetting);
    }, []);

    const handleCorrectAnswer = async () => {
        playSuccessSound();
        setCorrectCards(previousCards => [...previousCards, cards[currentIndex]]);
        setShowCorrectAnswer(true);
        await updateCardStatus(true);
    };

    const handleSkip = async () => {
        playFailureSound();
        setIncorrectCards(previousCards => [...previousCards, cards[currentIndex]]);
        setShowCorrectAnswer(true);
        // Update card status as not remembered
        await updateCardStatus(false);
    };

    // Update the status of the card
    const updateCardStatus = async (remembered) => {
        try {
            await api.post('/update-card', {
                CardID: cards[currentIndex].CardID,
                Remembered: remembered
            });
        } catch (error) {
            alert('Failed to update card status: ' + error.message);
        }
    };

    // Handle user input and compare it to the current card's back content
    const onChangeInput = (value) => {
        setUserInput(value);
        if (value.trim().toLowerCase() === cards[currentIndex]?.Back.trim().toLowerCase()) {
            handleCorrectAnswer();
        }
    };

    const onNextCard = () => {
        const nextIndex = currentIndex + 1;
        if (nextIndex >= 10 || nextIndex >= cards.length) {
            router.push({
                pathname: '/results-page',
                query: {
                    incorrectCards: JSON.stringify(incorrectCards),
                    correctCards: JSON.stringify(correctCards)
                }
            });
        } else {
            setCurrentIndex(nextIndex);
            setUserInput('');
            setShowCorrectAnswer(false);
            fetchCardImage(cards[nextIndex].ImageNo);
        }
    };

    // Rendering logic
    if (loading) return null;
    if (!cards.length) return <NoCardsMessage/>;

    return (
        <div className="container">
            <h1 className="title">Live Test Your Knowledge</h1>
            <CardInteraction
                currentIndex={currentIndex}
                totalCards={cards.length}
                card={cards[currentIndex]}
                userInput={userInput}
                showCorrectAnswer={showCorrectAnswer}
                includeExamples={includeExamples}
                cardImage={cardImage}
                onChangeInput={(e) => onChangeInput(e.target.value)}
                onCheckAnswer={handleSkip}
                onNextCard={onNextCard}
            />
        </div>
    );
}

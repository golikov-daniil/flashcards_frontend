import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";
import shuffleCards from "@/utils/ShuffleCards";

export default function LiveTestKnowledgeCards() {
    const router = useRouter();
    const { deckId } = router.query;

    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
    const [includeExamples, setIncludeExamples] = useState(true);
    const [cardImage, setCardImage] = useState(null);
    const [incorrectCards, setIncorrectCards] = useState([]);
    const [correctCards, setCorrectCards] = useState([]);

    const { playSuccessSound, playFailureSound } = useAudioManager();

    useEffect(() => {
        if (deckId) {
            fetchReviewableCards();
        }
        const storedSetting = localStorage.getItem('includeExamplesCheck') === 'Yes';
        setIncludeExamples(storedSetting);
    }, [deckId]);

    const fetchReviewableCards = async () => {
        setLoading(true);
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
        await updateCardStatus(false);
    };

    const updateCardStatus = async (remembered) => {
        await api.post('/update-card', {
            CardID: cards[currentIndex].CardID, Remembered: remembered
        });
    };
    const onChangeInput = (value) => {
        setUserInput(value);
        if (value.trim().toLowerCase() === cards[currentIndex]?.Back.trim().toLowerCase()) {
            handleCorrectAnswer();
        }
    };

    const onCheckAnswer = async () => {
        if (userInput.trim().toLowerCase() !== cards[currentIndex]?.Back.trim().toLowerCase()) {
            handleSkip();
        }
    };

    const onNextCard = () => {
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
            setUserInput('');
            setShowCorrectAnswer(false);
            fetchCardImage(cards[nextIndex].ImageNo);
        }
    };

    const fetchCardImage = async (imageNo) => {
        try {
            if (imageNo) {
                const res = await api.get(`images/${imageNo}`, {responseType: 'blob'});
                const imageUrl = URL.createObjectURL(res.data);
                setCardImage(imageUrl);
            } else {
                setCardImage(null);
            }
        } catch (error) {
            alert('Failed to fetch card image: ' + error.message);
        }
    };
    // If the deck ID is not available yet or loading state is true, return null to avoid rendering anything
    if (!deckId || loading) return null;
    return (
        <div className="container">
            <h1 className="title">Live Test Your Knowledge</h1>
            {cards.length > 0 ? (
                <CardInteraction
                    currentIndex={currentIndex}
                    totalCards={cards.length}
                    card={cards[currentIndex]}
                    userInput={userInput}
                    showCorrectAnswer={showCorrectAnswer}
                    includeExamples={includeExamples}
                    cardImage={cardImage}
                    onChangeInput={(e) => onChangeInput(e.target.value)}
                    onCheckAnswer={onCheckAnswer}
                    onNextCard={onNextCard}
                />
            ) : (
                <NoCardsMessage />
            )}
        </div>
    );
}

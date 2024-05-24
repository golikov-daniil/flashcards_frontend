import React, { useEffect, useState } from 'react';
import api from '@/api/axios';
import { useRouter } from 'next/router';
import NoCardsMessage from "@/components/NoCardsMessage";
import useAudioManager from "@/components/AudioManager";
import CardInteraction from "@/components/CardInteraction";  // Import the external component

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

    const { playSuccessSound, playFailureSound } = useAudioManager();

    useEffect(() => {
        if (deckId) {
            fetchReviewableCards();
        }
        const storedSetting = localStorage.getItem('includeExamples') === 'Yes';
        setIncludeExamples(storedSetting);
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
    const handleCorrectAnswer = async () => {
        playSuccessSound();
        setShowCorrectAnswer(true);
        await updateCardStatus(true);
    };

    const handleSkip = async () => {
        playFailureSound();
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
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setUserInput('');
            setShowCorrectAnswer(false);
        } else {
            alert('You have completed the review of all cards in this deck.');
            setCards([]);
        }
    };
    useEffect(() => {
        if (cards.length > 0) {
            fetchCardImage(cards[currentIndex].ImageNo);
        }
    }, [currentIndex, cards]);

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

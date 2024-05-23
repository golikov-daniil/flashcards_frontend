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
    const [includeExamples, setIncludeExamples] = useState(true);
    const [cardImage, setCardImage] = useState(null);


    const {playSuccessSound, playFailureSound} = useAudioManager();

    useEffect(() => {
        if (deckId) {
            fetchReviewableCards();
        }

        // Load the 'includeExamples' setting from local storage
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

    useEffect(() => {
        if (userInput.trim().toLowerCase() === cards[currentIndex]?.Back.trim().toLowerCase()) {
            handleCorrectAnswer();
        }
    }, [userInput]);

    const handleCorrectAnswer = async () => {
        playSuccessSound();
        setCorrectAnswer(cards[currentIndex].Back);
        setShowCorrectAnswer(true);
        await updateCardStatus(true);
    };

    const handleSkip = async () => {
        playFailureSound();
        setCorrectAnswer(cards[currentIndex].Back);
        setShowCorrectAnswer(true);
        await updateCardStatus(false);
    };

    const updateCardStatus = async (remembered) => {
        await api.post('/update-card', {
            CardID: cards[currentIndex].CardID, Remembered: remembered
        });
    };
    const moveToNextCard = () => {
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setUserInput('');
            setShowCorrectAnswer(false);
        } else {
            alert('You have completed the review of all cards in this deck.');
            setCards([]);
        }
    };

    const replaceWordsWithBlank = (sentence, wordIndexes) => {
        const wordIndexesArr = wordIndexes.split(',').map(Number);
        const words = sentence.split(' ');

        for (const index of wordIndexesArr) {
            if (index >= 0 && index < words.length) {
                words[index] = '-------';
            }
        }

        return words.join(' ');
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
    return (<div className="container">
            <h1 className="title">Live Test Your Knowledge</h1>
            {cards.length > 0 ? (<div>
                    <p>Card {currentIndex + 1} of {cards.length}</p>
                    <div className="card-container">
                        <p className="card-back"><strong>Question:</strong> {cards[currentIndex].Front}</p>
                        {cards[currentIndex].PartOfSpeech && (
                            <p className="classifier part-of-speech">{cards[currentIndex].PartOfSpeech}</p>)}
                        {cards[currentIndex].Classifiers && cards[currentIndex].Classifiers.split(' ').map((classifier, index) => (
                            <p key={index} className="classifier additional-classifier">{classifier}</p>
                        ))}
                    </div>
                    {includeExamples && cards[currentIndex].Example && (
                        <p>
                            <strong>Example:</strong> {replaceWordsWithBlank(cards[currentIndex].Example, cards[currentIndex].OccurrenceIndices)}
                        </p>
                    )}
                    {cards[currentIndex].Synonyms && (
                        <p><strong>Synonyms:</strong> {cards[currentIndex].Synonyms}</p>
                    )}
                    {cardImage && (
                        <img src={cardImage} alt="Card Image" className="card-image" />
                    )}
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="Type your answer here"
                        className="inputField"
                        autoComplete="off"
                        disabled={showCorrectAnswer}
                    />
                    {showCorrectAnswer ? (
                        <>
                            <p><strong>Correct Answer:</strong> {correctAnswer}</p>
                            <button onClick={moveToNextCard} className="button view-button">Next Card</button>
                        </>
                    ) : (
                        <button onClick={handleSkip} className="button utility-button">Skip</button>
                    )}
                </div>
            ) : (
                <NoCardsMessage/>
            )}
        </div>
    );
}

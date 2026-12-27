import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const DeckCards = () => {
    const router = useRouter();
    const { deckId } = router.query;
    const [cards, setCards] = useState([]);
    const [selectedStage, setSelectedStage] = useState(1); // Default to stage 1
    const [isFullMode, setIsFullMode] = useState(false); // Track whether it's full mode or not

    useEffect(() => {
        if (deckId) {
            const fetchCards = async () => {
                try {
                    const response = await api.get(`/all-cards/${deckId}`);
                    setCards(response.data);
                } catch (error) {
                    alert('Failed to fetch cards: ' + error.message);
                }
            };

            fetchCards();
        }
    }, [deckId]);

    const formatDateTime = (unixTimestamp) => {
        const date = new Date(unixTimestamp * 1000);
        return date.toLocaleString('en-GB', {
            hour12: false,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatTranslations = (translations) => {
        if (!translations || typeof translations !== 'object') return 'None';
        const entries = Object.entries(translations)
            .filter(([k, v]) => k && v != null && String(v).trim().length > 0);
        if (entries.length === 0) return 'None';
        return entries.map(([k, v]) => `${k}: ${String(v).trim()}`).join(' | ');
    };

    // Organize cards by stage
    const stages = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    cards.forEach(card => {
        if (stages[card.Stage]) {
            stages[card.Stage].push(card);
        }
    });

    return (
        <div className="container">
            <h1 className="title">Cards in Deck</h1>

            {/* Toggle between full and non-full mode */}
            <button className="button view-button" onClick={() => setIsFullMode(!isFullMode)}>
                {isFullMode ? 'Switch to Compact Mode' : 'Switch to Full Mode'}
            </button>

            {/* Stage selection buttons */}
            <div className="button-group">
                {Object.keys(stages).map(stage => (
                    <button
                        key={stage}
                        className={`button ${selectedStage === Number(stage) ? 'active-button' : ''} action-button`}
                        onClick={() => setSelectedStage(Number(stage))}
                    >
                        Stage {stage}
                    </button>
                ))}
            </div>

            {/* Display cards of the selected stage */}
            {stages[selectedStage].length > 0 ? (
                <div key={selectedStage}>
                    <h2 className="title">Stage {selectedStage} Cards
                        ({stages[selectedStage].length})</h2>
                    <table className="table">
                        <thead>
                        <tr className="tr">
                            <th className="th">Front</th>
                            <th className="th">Back</th>
                            <th className="th">Last Reviewed</th>
                            <th className="th">Example</th>
                            <th className="th">Part of Speech</th>
                            {isFullMode && (
                                <>
                                    <th className="th">Synonyms</th>
                                    <th className="th">Classifiers</th>
                                    <th className="th">Translations</th>
                                </>
                            )}
                        </tr>
                        </thead>
                        <tbody>
                        {stages[selectedStage].map(card => (
                            <tr key={`${card.DeckID}:${card.Back}`}>
                                <td className="td">{card.Front}</td>
                                <td className="td">{card.Back}</td>
                                <td className="td">{formatDateTime(card.LastReviewed)}</td>
                                <td className="td">{card.Example || "None"}</td>
                                <td className="td">{card.PartOfSpeech || "Unknown"}</td>
                                {isFullMode && (
                                    <>
                                        <td className="td">{card.Synonyms || "None"}</td>
                                        <td className="td">{card.Classifiers || "None"}</td>
                                        <td className="td">{formatTranslations(card.Translations)}</td>
                                    </>
                                )}
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p>No cards found for Stage {selectedStage}</p>
            )}
        </div>
    );
};

export default DeckCards;

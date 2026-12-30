import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import {deleteCard} from '@/api/cards';
import styles from '@/styles/DeckCards.module.css';

const DeckCards = () => {
    const router = useRouter();
    const { deckId } = router.query;
    const [cards, setCards] = useState([]);
    const [deletingBack, setDeletingBack] = useState(null);
    const [deleteError, setDeleteError] = useState('');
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

    const handleDelete = async (card) => {
        if (deletingBack !== null || !window.confirm(`Delete "${card.Back}" and its image? This cannot be undone.`)) return;
        setDeletingBack(card.Back);
        setDeleteError('');
        try {
            await deleteCard(card);
            setCards(previous => previous.filter(item => item.Back !== card.Back));
        } catch (error) {
            setDeleteError(error.response?.status === 409
                ? 'This card changed. Refresh the page and try again.'
                : 'Could not delete this card. Please try again.');
        } finally {
            setDeletingBack(null);
        }
    };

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
            <div className={`button-group ${styles.stageFilters}`}>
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
                    {deleteError && <p className={styles.error} role="alert">{deleteError}</p>}
                    <p className={styles.scrollHint}>Scroll sideways to see more card details.</p>
                    <div className={styles.tableWrap}>
                    <table className={`table ${styles.table}`}>
                        <thead>
                        <tr className="tr">
                            <th className="th">Front</th>
                            <th className="th">Back</th>
                            <th className="th">Last Reviewed</th>
                            <th className="th">Example</th>
                            <th className="th">Part of Speech</th>
                            {isFullMode && (
                                <>
                                    <th className="th">Etymology</th>
                                    <th className="th">Synonyms</th>
                                    <th className="th">Classifiers</th>
                                    <th className="th">Translations</th>
                                </>
                            )}
                            <th className={`th ${styles.actionHeader}`} scope="col">Action</th>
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
                                        <td className="td">{card.Etymology || "None"}</td>
                                        <td className="td">{card.Synonyms || "None"}</td>
                                        <td className="td">{card.Classifiers || "None"}</td>
                                        <td className="td">{formatTranslations(card.Translations)}</td>
                                    </>
                                )}
                                <td className={`td ${styles.actionCell}`}>
                                    <button className={`button ${styles.deleteButton}`} type="button"
                                            aria-label={`Delete card: ${card.Back}`}
                                            disabled={deletingBack !== null} onClick={() => handleDelete(card)}>
                                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none"
                                             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" />
                                        </svg>
                                        {deletingBack === card.Back ? 'Deleting…' : 'Delete'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    </div>
                </div>
            ) : (
                <p>No cards found for Stage {selectedStage}</p>
            )}
        </div>
    );
};

export default DeckCards;

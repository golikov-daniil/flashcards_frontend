import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';

const DeckCards = () => {
    const router = useRouter();
    const { deckId } = router.query;
    const [cards, setCards] = useState([]);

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

    const formatDate = (unixTimestamp) => {
        const date = new Date(unixTimestamp * 1000);
        return date.toLocaleDateString('en-GB');
    };

    const stages = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };

    cards.forEach(card => {
        if (stages[card.Stage]) {
            stages[card.Stage].push(card);
        }
    });

    return (
        <div className="container">
            <h1 className="title">Cards in Deck</h1>
            {Object.keys(stages).map(stage => (
                stages[stage].length > 0 && (
                    <div key={stage}>
                        <h2 className="title">Stage {stage} Cards</h2>
                        <table className="table">
                            <thead>
                            <tr className="tr">
                                <th className="th">Front</th>
                                <th className="th">Back</th>
                                <th className="th">Last Reviewed</th>
                                <th className="th">Example</th>
                            </tr>
                            </thead>
                            <tbody>
                            {stages[stage].map(card => (
                                <tr key={card.CardID}>
                                    <td className="td">{card.Front}</td>
                                    <td className="td">{card.Back}</td>
                                    <td className="td">{formatDate(card.LastReviewed)}</td>
                                    <td className="td">{card.Example || "None"}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )
            ))}
        </div>
    );
};

export default DeckCards;

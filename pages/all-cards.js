import React, { useState } from 'react';
import axios from 'axios';

export default function AllCards() {
    const [deckId, setDeckId] = useState('');
    const [cards, setCards] = useState([]);

    const fetchAllCards = async () => {
        try {
            const res = await axios.get(`http://localhost:3000/all-cards/${deckId}`);
            setCards(res.data);
        } catch (error) {
            alert('Failed to fetch cards: ' + error.message);
        }
    };

    const formatDate = (unixTimestamp) => {
        const date = new Date(unixTimestamp * 1000);
        return date.toLocaleDateString('en-GB');
    };

    const stages = {
        1: [], 2: [], 3: [], 4: [], 5: [], 6: []
    };

    cards.forEach(card => {
        if (stages[card.Stage]) {
            stages[card.Stage].push(card);
        }
    });

    return (
        <div className="container">
            <h1 className="title">All Flashcards</h1>
            <input
                type="number"
                value={deckId}
                onChange={e => setDeckId(e.target.value)}
                placeholder="Deck ID"
                className="inputField"
            />
            <button onClick={fetchAllCards} className="button">Fetch All Cards</button>
            {Object.keys(stages).map(stage => (
                stages[stage].length > 0 && (
                    <div key={stage}>
                        <h2 className="title">Stage {stage} Cards</h2>
                        <table className="table">
                            <thead>
                            <tr>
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
}

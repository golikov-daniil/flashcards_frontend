import React, {useState, useEffect} from 'react';
import api from '../api/axios';
import Link from 'next/link';
import styles from '@/styles/DecksList.module.css';

export default function DecksList() {
    const [decks, setDecks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDecks = async () => {
            try {
                const response = await api.get('/user-decks');
                setDecks(response.data);
            } catch (error) {
                alert('Failed to fetch decks: ' + error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDecks();
    }, []);

    // If the deck ID is not available yet or loading state is true, return null to avoid rendering anything
    if (loading) return null;

    return (
        <div className="container">
            <h1 className="title">My Decks</h1>
            <ul className="deck-list">
                {decks.length > 0 ? (
                    decks.map((deck) => (
                        <li key={deck.DeckID} className="deck-item">
                            <h2 className={styles.header}>{deck.Name}</h2>
                            <p className={styles.paragraph}>{deck.Description || "No description available."}</p>
                            {/* Buttons grouped by functionality and color-coded */}
                            <Link className="button view-button" href={`/decks/${deck.DeckID}`}>
                                View All Cards
                            </Link>
                            <div className="group-container">
                                <Link className="button action-button" href={`/cards-review/${deck.DeckID}`}>
                                    Review
                                </Link>
                                <Link className="button action-button" href={`/cards-check/${deck.DeckID}`}>
                                    Check
                                </Link>
                                <Link className="button action-button" href={`/live-cards-check/${deck.DeckID}`}>
                                    Live Check
                                </Link>
                            </div>
                            <Link className="button utility-button" href={`/add-flashcard/${deck.DeckID}`}>
                                Add Card
                            </Link>
                        </li>
                    ))
                ) : (
                    <p>No decks found. Please create a new deck.</p>
                )}
            </ul>
        </div>
    );
}

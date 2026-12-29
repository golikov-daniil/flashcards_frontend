import React, {useState, useEffect} from 'react';
import {getDeckSummaries, createDeck, deleteDeck} from '@/api/decks';
import formatCardCount from '@/utils/formatCardCount';
import Link from 'next/link';
import styles from '@/styles/DecksList.module.css';

export default function DecksList() {
    const [decks, setDecks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDecks = async () => {
            try {
                const response = await getDeckSummaries();
                const decksWithModes = response.data.map(deck => ({ ...deck, mode: 'original' }));
                setDecks(decksWithModes);
            } catch (error) {
                alert('Failed to fetch decks: ' + error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDecks();
    }, []);

    const handleCreate = async (event) => {
        event.preventDefault();
        if (!name.trim() || saving) return;
        setSaving(true);
        setError('');
        try {
            const response = await createDeck(name.trim(), description);
            setDecks(previous => [...previous, {...response.data, mode: 'original'}]);
            setName('');
            setDescription('');
        } catch (error) {
            setError('Could not create the deck. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (deck) => {
        if (deleting !== null || !window.confirm(`Delete "${deck.Name}" and all its cards and images? This cannot be undone.`)) return;
        setDeleting(deck.DeckID);
        setError('');
        try {
            await deleteDeck(deck.DeckID);
            setDecks(previous => previous.filter(item => item.DeckID !== deck.DeckID));
        } catch (error) {
            setError('Could not delete the deck. Please try again.');
        } finally {
            setDeleting(null);
        }
    };

    const handleToggle = (deckId, mode) => {
        setDecks(prevDecks =>
            prevDecks.map(deck =>
                deck.DeckID === deckId ? { ...deck, mode: mode === 'original' ? 'reverse' : 'original' } : deck
            )
        );
    };

    if (loading) return null;

    return (
        <div className="container">
            <h1 className="title">My Decks</h1>
            <form className={styles.createForm} onSubmit={handleCreate}>
                <label>Deck name
                    <input value={name} onChange={event => setName(event.target.value)} required />
                </label>
                <label>Description (optional)
                    <input value={description} onChange={event => setDescription(event.target.value)} />
                </label>
                <button className="button action-button" disabled={saving || !name.trim()} type="submit">
                    {saving ? 'Creating…' : 'Create Deck'}
                </button>
            </form>
            {error && <p role="alert">{error}</p>}
            <ul className="deck-list">
                {decks.length > 0 ? (
                    decks.map((deck) => (
                        <li key={deck.DeckID} className="deck-item">
                            <h2 className={styles.header}>
                                {deck.Name}
                                <span className={styles.cardCount}>{formatCardCount(deck.CardCount)}</span>
                            </h2>
                            <p className={styles.paragraph}>{deck.Description || "No description available."}</p>
                            <div className="toggle-container">
                                <label className="switch">
                                    <input type="checkbox" checked={deck.mode === 'reverse'}
                                           onChange={() => handleToggle(deck.DeckID, deck.mode)}/>
                                    <span className="slider round"></span>
                                </label>
                                <span className="mode-label">{deck.mode === 'original' ? 'Original' : 'Reverse'}</span>
                            </div>
                            <Link className="button view-button" href={`/decks/${deck.DeckID}`}>
                                View All Cards
                            </Link>
                            <div className="group-container">
                                <Link className="button action-button"
                                      href={`/cards-review/${deck.DeckID}?mode=${deck.mode}`}>
                                    Review
                                </Link>
                                <Link className="button action-button"
                                      href={`/cards-check/${deck.DeckID}?mode=${deck.mode}`}>
                                    Check
                                </Link>
                                <Link className="button action-button"
                                      href={`/live-cards-check/${deck.DeckID}?mode=${deck.mode}`}>
                                    Live Check
                                </Link>
                            </div>
                            <Link className="button utility-button"
                                  href={`/add-flashcard/${deck.DeckID}?mode=${deck.mode}`}>
                                Add Card
                            </Link>
                            <button className={styles.deleteButton} type="button" disabled={deleting !== null}
                                    onClick={() => handleDelete(deck)}>
                                {deleting === deck.DeckID ? 'Deleting…' : 'Delete Deck'}
                            </button>
                        </li>
                    ))
                ) : (
                    <p>No decks found. Please create a new deck.</p>
                )}
            </ul>
        </div>
    );
}

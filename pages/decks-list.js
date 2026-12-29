import React, {useState, useEffect, useRef} from 'react';
import {getDeckSummaries, createDeck, deleteDeck} from '@/api/decks';
import formatCardCount from '@/utils/formatCardCount';
import Link from 'next/link';
import styles from '@/styles/DecksList.module.css';

export default function DecksList() {
    const createDialog = useRef(null);
    const [decks, setDecks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [saving, setSaving] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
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
            createDialog.current.close();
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
            <div className={styles.toolbar}>
                <button className="button action-button" type="button" onClick={() => {
                    setError('');
                    createDialog.current.showModal();
                    setDialogOpen(true);
                }}>
                    Create Deck
                </button>
            </div>
            <dialog ref={createDialog} className={styles.dialog} aria-labelledby="create-deck-title"
                    onCancel={event => { if (saving) event.preventDefault(); }}
                    onClose={() => { setDialogOpen(false); setName(''); setDescription(''); setError(''); }}>
                <form className={styles.createForm} onSubmit={handleCreate}>
                    <h2 id="create-deck-title">Create Deck</h2>
                    <label htmlFor="deck-name">Deck name</label>
                    <input className="inputField" id="deck-name" value={name}
                           onChange={event => setName(event.target.value)} required autoFocus />
                    <label htmlFor="deck-description">Description (optional)</label>
                    <input className="inputField" id="deck-description" value={description}
                           onChange={event => setDescription(event.target.value)} />
                    {error && <p className={styles.error} role="alert">{error}</p>}
                    <div className={styles.dialogActions}>
                        <button className="button action-button" disabled={saving || !name.trim()} type="submit">
                            {saving ? 'Creating…' : 'Create Deck'}
                        </button>
                        <button className="button utility-button" type="button" disabled={saving}
                                onClick={() => createDialog.current.close()}>
                            Cancel
                        </button>
                    </div>
                </form>
            </dialog>
            {error && !dialogOpen && <p role="alert">{error}</p>}
            <ul className="deck-list">
                {decks.length > 0 ? (
                    decks.map((deck) => (
                        <li key={deck.DeckID} className={`deck-item ${styles.deckItem}`}>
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
                            <div className={`group-container ${styles.reviewActions}`}>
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
                            <div className={styles.deckActions}>
                                <Link className="button action-button"
                                      href={`/add-flashcard/${deck.DeckID}?mode=${deck.mode}`}>
                                    Add Card
                                </Link>
                                <button className={`button ${styles.deleteButton}`} type="button" disabled={deleting !== null}
                                        onClick={() => handleDelete(deck)}>
                                    {deleting === deck.DeckID ? 'Deleting…' : 'Delete Deck'}
                                </button>
                            </div>
                        </li>
                    ))
                ) : (
                    <p>No decks found. Please create a new deck.</p>
                )}
            </ul>
        </div>
    );
}

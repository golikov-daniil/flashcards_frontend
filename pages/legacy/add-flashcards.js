import React, { useState } from 'react';
import api from '../../api/axios'; // Adjust the path according to your project structure
import styles from '../../styles/AddFlashcards.module.css'; // Import local styles

export default function AddFlashcards() {
    const [deckId, setDeckId] = useState('');
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');
    const [example, setExample] = useState('');

    const addFlashcard = async (event) => {
        event.preventDefault();
        try {
            const res = await api.post('/flashcards', {
                DeckID: parseInt(deckId, 10),
                Front: front,
                Back: back,
                Example: example
            });
            alert('Flashcard added successfully');
            // Clear form after successful submission
            setDeckId('');
            setFront('');
            setBack('');
            setExample('');
        } catch (error) {
            alert('Error adding flashcard: ' + error.message);
        }
    };

    return (
        <div className={styles.formContainer}> {/* Use local styles for the form layout */}
            <h1 className="title">Add New Flashcard</h1>
            <form onSubmit={addFlashcard}>
                <input
                    type="number"
                    value={deckId}
                    onChange={e => setDeckId(e.target.value)}
                    placeholder="Deck ID"
                    className={`${styles.inputField} inputField`} // Combine global and local styles
                    required
                />
                <input
                    type="text"
                    value={front}
                    onChange={e => setFront(e.target.value)}
                    placeholder="Front of card"
                    className={`${styles.inputField} inputField`} // Combine global and local styles
                    required
                />
                <input
                    type="text"
                    value={back}
                    onChange={e => setBack(e.target.value)}
                    placeholder="Back of card"
                    className={`${styles.inputField} inputField`} // Combine global and local styles
                    required
                />
                <input
                    type="text"
                    value={example}
                    onChange={e => setExample(e.target.value)}
                    placeholder="Example usage"
                    className={`${styles.inputField} inputField`} // Combine global and local styles
                />
                <button type="submit" className="button">Add Flashcard</button>
            </form>
        </div>
    );
}

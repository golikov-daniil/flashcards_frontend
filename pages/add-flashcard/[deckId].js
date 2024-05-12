import React, {useEffect, useState} from 'react';
import api from '@/api/axios'; // Adjust the path according to your project structure
import styles from '@/styles/AddFlashcards.module.css';
import {useRouter} from 'next/router';

export default function AddFlashcards() {
    const router = useRouter();

    const [deckId, setDeckId] = useState(null);
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');
    const [example, setExample] = useState('');

    useEffect(() => {
        if (router.isReady) { // Make sure the router is ready
            setDeckId(router.query.deckId);
        }
    }, [router.isReady, router.query.deckId]);

    const addFlashcard = async (event) => {
        event.preventDefault();
        try {
            const res = await api.post('/flashcards', {
                DeckID: parseInt(deckId, 10),
                Front: front.trim(),
                Back: back.trim(),
                Example: example.trim()
            });
            alert('Flashcard added successfully');
            // Clear form after successful submission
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
                <button type="submit" className="button view-button">Add Flashcard</button>
            </form>
        </div>
    );
}

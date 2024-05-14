import React, { useEffect, useState } from 'react';
import api from '@/api/axios'; // Adjust the path according to your project structure
import styles from '@/styles/AddFlashcards.module.css';
import { useRouter } from 'next/router';

export default function AddFlashcards() {
    const router = useRouter();
    const [deckId, setDeckId] = useState(null);

    // Consolidated state object for all flashcard fields
    const [flashcardData, setFlashcardData] = useState({
        front: '',
        back: '',
        example: '',
        synonyms: '',
        classifiers: '',
        partOfSpeech: '',
    });

    useEffect(() => {
        if (router.isReady) {
            setDeckId(router.query.deckId);
        }
    }, [router.isReady, router.query.deckId]);

    // General handler for all input changes
    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFlashcardData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const addFlashcard = async (event) => {
        event.preventDefault();
        try {
            const res = await api.post('/flashcards', {
                DeckID: parseInt(deckId, 10),
                Front: flashcardData.front.trim(),
                Back: flashcardData.back.trim(),
                Example: flashcardData.example.trim(),
                Synonyms: flashcardData.synonyms.trim(),
                Classifiers: flashcardData.classifiers.trim(),
                PartOfSpeech: flashcardData.partOfSpeech.trim(),
            });
            alert('Flashcard added successfully');
            // Clear all form fields
            setFlashcardData({
                front: '',
                back: '',
                example: '',
                synonyms: '',
                classifiers: '',
                partOfSpeech: '',
            });
        } catch (error) {
            alert('Error adding flashcard: ' + error.message);
        }
    };

    return (
        <div className={styles.formContainer}>
            <h1 className="title">Add New Flashcard</h1>
            <form onSubmit={addFlashcard}>
                <input
                    type="text"
                    name="front"
                    value={flashcardData.front}
                    onChange={handleInputChange}
                    placeholder="Front of card"
                    className={`${styles.inputField} inputField`}
                    required
                />
                <input
                    type="text"
                    name="back"
                    value={flashcardData.back}
                    onChange={handleInputChange}
                    placeholder="Back of card"
                    className={`${styles.inputField} inputField`}
                    required
                />
                <input
                    type="text"
                    name="example"
                    value={flashcardData.example}
                    onChange={handleInputChange}
                    placeholder="Example usage"
                    className={`${styles.inputField} inputField`}
                />
                <input
                    type="text"
                    name="synonyms"
                    value={flashcardData.synonyms}
                    onChange={handleInputChange}
                    placeholder="Synonyms"
                    className={`${styles.inputField} inputField`}
                />
                <input
                    type="text"
                    name="classifiers"
                    value={flashcardData.classifiers}
                    onChange={handleInputChange}
                    placeholder="Classifiers"
                    className={`${styles.inputField} inputField`}
                />
                <input
                    type="text"
                    name="partOfSpeech"
                    value={flashcardData.partOfSpeech}
                    onChange={handleInputChange}
                    placeholder="Part of Speech"
                    className={`${styles.inputField} inputField`}
                />
                <button type="submit" className="button view-button">Add Flashcard</button>
            </form>
        </div>
    );
}

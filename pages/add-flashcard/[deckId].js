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
        etymology: '',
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
        const {name, type, value, files} = event.target;
        if (type === "file") {
            setFlashcardData((prevData) => ({
                ...prevData,
                [name]: files[0] // Assuming single file upload
            }));
        } else {
            setFlashcardData((prevData) => ({
                ...prevData,
                [name]: value,
            }));
        }
    };


    const addFlashcard = async (event) => {
        event.preventDefault();

        const deck = Array.isArray(router.query.deckId) ? router.query.deckId[0] : router.query.deckId;
        const deckNum = Number(deck);
        if (!Number.isInteger(deckNum)) {
            alert("Missing or invalid deckId");
            return;
        }

        const fd = new FormData();
        fd.append("DeckID", String(deckNum));
        fd.append("Front", flashcardData.front.trim());
        fd.append("Back", flashcardData.back.trim());
        if (flashcardData.example.trim()) fd.append("Example", flashcardData.example.trim());
        if (flashcardData.synonyms.trim()) fd.append("Synonyms", flashcardData.synonyms.trim());
        if (flashcardData.etymology.trim()) fd.append("Etymology", flashcardData.etymology.trim());
        if (flashcardData.classifiers.trim()) fd.append("Classifiers", flashcardData.classifiers.trim());
        if (flashcardData.partOfSpeech) fd.append("PartOfSpeech", flashcardData.partOfSpeech);
        if (flashcardData.image) fd.append("image", flashcardData.image);

        try {
            await api.post("/flashcards", fd); // no Content-Type header here
            alert("Flashcard added successfully");
            router.reload();
        } catch (err) {
            const msg = err?.response?.data ?? err.message;
            alert("Error adding flashcard: " + msg);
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
                    name="etymology"
                    value={flashcardData.etymology}
                    onChange={handleInputChange}
                    placeholder="Etymology (optional)"
                    aria-label="Etymology (optional)"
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
                <select
                    name="partOfSpeech"
                    value={flashcardData.partOfSpeech}
                    onChange={handleInputChange}
                    className={`${styles.inputField} inputField`}
                    required
                >
                    <option value="">Select Part of Speech</option>
                    <option value="noun">Noun</option>
                    <option value="verb">Verb</option>
                    <option value="phrasal verb">Phrasal verb</option>
                    <option value="adjective">Adjective</option>
                    <option value="adverb">Adverb</option>
                    <option value="exclamation">Exclamation</option>
                    <option value="idiom">Idiom</option>
                    <option value="abbreviation">Abbreviation</option>
                    <option value="phrase">Phrase</option>
                </select>

                <input
                    type="file"
                    name="image"
                    onChange={handleInputChange}
                    className={`${styles.inputField} inputField`}
                />

                <button type="submit" className="button view-button">Add Flashcard</button>
            </form>
        </div>
    );
}

import React, {useState} from 'react';
import {lookupWord} from '@/api/lookup';
import WordDetails from '@/components/WordDetails';
import styles from '@/styles/Lookup.module.css';
import {LANGUAGES, WORD_LANGUAGE_CODE} from '@/utils/languages';

// Lookup page: allows user to input a word and fetch details from backend
export default function LookupPage() {
    const [word, setWord] = useState('');
    const [context, setContext] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [queriedWord, setQueriedWord] = useState('');
    const [wordLanguage, setWordLanguage] = useState('');
    const [responseLanguage, setResponseLanguage] = useState(WORD_LANGUAGE_CODE);
    const [translationLanguages, setTranslationLanguages] = useState([]);

    const canSearch = word.trim().length > 0 && !loading;

    const handleTranslationToggle = (code) => {
        setTranslationLanguages((prev) =>
            prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
        );
    };

    const runLookup = async (lookupWordValue) => {
        if (!lookupWordValue.trim() || loading) return;
        setLoading(true);
        setError(null);
        setResult(null);
        setQueriedWord(lookupWordValue.trim());
        try {
            const response = await lookupWord({word: lookupWordValue, context, wordLanguage, responseLanguage, translationLanguages});
            setResult(response.data); // store raw data; WordDetails will interpret
        } catch (err) {
            const dto = err?.response?.data;
            // Backend may return a flashcard-shaped payload even on non-2xx
            if (dto && typeof dto === 'object' && ('Front' in dto || 'Back' in dto)) {
                setResult(dto);
                setError(null);
            } else if (err.response) {
                if (err.response.status === 404) {
                    setError('Word not found');
                } else {
                    setError(err.response.data?.message || `Request failed (${err.response.status})`);
                }
            } else {
                setError(err.message || 'Unknown error');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleLookup = (e) => {
        e.preventDefault();
        if (canSearch) runLookup(word);
    };

    const handleSuggestion = (suggestion) => {
        setWord(suggestion);
        runLookup(suggestion);
    };

    const handleClear = () => {
        setWord('');
        setContext('');
        setResult(null);
        setError(null);
        setQueriedWord('');
        setWordLanguage('');
        setResponseLanguage(WORD_LANGUAGE_CODE);
        setTranslationLanguages([]);
    };

    return (
        <div className="container">
            <h1 className="title">Word Lookup</h1>
            <form onSubmit={handleLookup} className={styles.form}>
                <input
                    type="text"
                    value={word}
                    onChange={(e) => setWord(e.target.value)}
                    placeholder="Enter a word"
                    className={`inputField ${styles.input}`}
                />
                <label htmlFor="lookup-context" className={styles.languageLabel}>Context sentence (optional):</label>
                <textarea
                    id="lookup-context"
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="Enter a sentence using the word"
                    rows={3}
                    className={`inputField ${styles.input}`}
                />
                <div className={styles.languageSection}>
                    <div className={styles.languageRow}>
                        <label htmlFor="word-language" className={styles.languageLabel}>Word language:</label>
                        <select id="word-language" value={wordLanguage} onChange={(e) => setWordLanguage(e.target.value)}>
                            <option value="">Detect automatically</option>
                            {LANGUAGES.map((lang) => (
                                <option key={lang.code} value={lang.code === 'ua' ? 'uk' : lang.code}>{lang.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className={styles.languageRow}>
                        <span className={styles.languageLabel}>Response language:</span>
                        <select
                            value={responseLanguage}
                            onChange={(e) => setResponseLanguage(e.target.value)}
                        >
                            <option value={WORD_LANGUAGE_CODE}>Language of the word</option>
                            {LANGUAGES.map((lang) => (
                                <option key={lang.code} value={lang.code}>
                                    {lang.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className={styles.languageRow}>
                        <span className={styles.languageLabel}>Translate into:</span>
                        <div className={styles.languageCheckboxes}>
                            {LANGUAGES.map((lang) => (
                                <label key={lang.code}>
                                    <input
                                        type="checkbox"
                                        checked={translationLanguages.includes(lang.code)}
                                        onChange={() => handleTranslationToggle(lang.code)}
                                    />
                                    {lang.label}
                                </label>
                            ))}
                        </div>
                    </div>
                </div>
                <div className={styles.actions}>
                    <button type="submit" className="button view-button" disabled={!canSearch}>Lookup</button>
                    <button type="button" className="button utility-button" onClick={handleClear}
                            disabled={loading || (!word && !context && !result && !error)}>Clear
                    </button>
                </div>
            </form>
            {loading && <p className={styles.status}>Searching...</p>}
            {!loading && error && <p className={styles.error}>{error}</p>}
            {!loading && result && <WordDetails word={queriedWord} data={result} onSuggestion={handleSuggestion}/>}
        </div>
    );
}

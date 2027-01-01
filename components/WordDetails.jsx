import React, {useCallback, useMemo, useState} from 'react';
import styles from '@/styles/Lookup.module.css';
import api from '@/api/axios';
import {lookupCardForm} from '@/api/lookupCard';
import {getDeckSummaries} from '@/api/decks';
import formatCardCount from '@/utils/formatCardCount';
import {lookupAssessment} from '@/utils/lookupAssessment';

// Displays lookup data returned in flashcard storage shape
export default function WordDetails({word, data, onSuggestion}) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const [decks, setDecks] = useState([]);
    const [decksLoading, setDecksLoading] = useState(false);
    const [decksError, setDecksError] = useState(null);
    const [selectedDeckId, setSelectedDeckId] = useState('');
    const [adding, setAdding] = useState(false);
    const [addResult, setAddResult] = useState(null); // { type: 'success' | 'error', message: string }

    // Backend schema uses capitalized flashcard-aligned keys
    const front = data?.Front;
    const back = data?.Back;
    const metadata = data?.Metadata;
    const example = data?.Example;
    const occurrenceIndices = data?.OccurrenceIndices;
    const synonyms = data?.Synonyms;
    const etymology = data?.Etymology;
    const partOfSpeech = data?.PartOfSpeech;
    const classifiers = data?.Classifiers;
    const translations = data?.Translations;
    const isError = typeof front === 'string' && front.startsWith('Error:');
    const assessment = lookupAssessment(data);
    const cannotAdd = isError || assessment.isMisspelling || !front || !String(front).trim();

    const computedBack = useMemo(() => {
        const b = (typeof back === 'string' ? back : String(back ?? '')).trim();
        if (b) return b;
        return (typeof word === 'string' ? word : String(word ?? '')).trim();
    }, [back, word]);

    const computedFront = useMemo(() => {
        return (typeof front === 'string' ? front : String(front ?? '')).trim();
    }, [front]);

    const fetchDecks = useCallback(async () => {
        setDecksLoading(true);
        setDecksError(null);
        try {
            const response = await getDeckSummaries();
            const list = Array.isArray(response.data) ? response.data : [];
            setDecks(list);
            if (!selectedDeckId && list.length > 0 && list[0]?.DeckID != null) {
                setSelectedDeckId(String(list[0].DeckID));
            }
        } catch (err) {
            const msg = err?.response?.data?.message ?? err?.response?.data ?? err?.message ?? 'Failed to load decks';
            setDecksError(String(msg));
        } finally {
            setDecksLoading(false);
        }
    }, [selectedDeckId]);

    const handleOpenPicker = async () => {
        if (cannotAdd) return;
        setAddResult(null);
        setPickerOpen((v) => !v);
        if (!pickerOpen && decks.length === 0 && !decksLoading && !decksError) {
            await fetchDecks();
        }
    };

    const handleAddToDeck = async () => {
        if (cannotAdd) return;

        const deckNum = Number(selectedDeckId);
        if (!Number.isInteger(deckNum)) {
            setAddResult({type: 'error', message: 'Pick a deck first'});
            return;
        }

        if (!computedFront || !computedBack) {
            setAddResult({type: 'error', message: 'Missing card front/back from lookup result'});
            return;
        }

        const fd = lookupCardForm({deckId: deckNum, front: computedFront, back: computedBack,
            example, synonyms, etymology, classifiers, partOfSpeech, translations});

        setAdding(true);
        setAddResult(null);
        try {
            await api.post('/flashcards', fd);
            setDecks(previous => previous.map(deck =>
                deck.DeckID === deckNum ? {...deck, CardCount: deck.CardCount + 1} : deck
            ));
            setAddResult({type: 'success', message: 'Added to deck'});
        } catch (err) {
            const msg = err?.response?.data?.message ?? err?.response?.data ?? err?.message ?? 'Failed to add flashcard';
            setAddResult({type: 'error', message: String(msg)});
        } finally {
            setAdding(false);
        }
    };

    if (!data) return null;

    // Track fields we've explicitly handled to avoid showing them again in "Additional Data"
    const consumedKeys = new Set([
        'Front', 'Back', 'Metadata', 'Example', 'OccurrenceIndices', 'Synonyms', 'Etymology', 'PartOfSpeech', 'Classifiers', 'Translations', 'WordCheck', 'Confidence', 'Grounding', 'WordLanguage',
    ]);
    const extraEntries = Object.entries(data).filter(([k]) => !consumedKeys.has(k));

    return (
        <div className={styles.resultBox}>
            <h2 className={styles.resultTitle}>{back || word}</h2>

            {assessment.show && !isError && (
                <div className={styles.assessment} role="status" aria-live="polite">
                    {assessment.language && <p><strong>Word language:</strong> {assessment.language}</p>}
                    <strong>{assessment.title}</strong>
                    {assessment.reason && <p>{assessment.reason}</p>}
                    <p><strong>Meaning: {assessment.supported ? 'supported by sources' : 'unverified'}</strong></p>
                    <p>{assessment.supported ? 'AI-assessed against the sources below; other card fields are not checked.' : 'No source evidence was found to support this meaning.'}</p>
                    {!assessment.supported && !assessment.isMisspelling && !computedFront && (
                        <p>The suggested meaning could not be supported. Try adding context or selecting a different word language.</p>
                    )}
                    {assessment.confidence && (
                        <p><strong>Meaning confidence: {assessment.confidence.level}</strong>
                            {assessment.confidence.reason && <> — {assessment.confidence.reason}</>}
                        </p>
                    )}
                    {assessment.sources.length > 0 && (
                        <div className={styles.sourceList}>
                            <strong>Sources:</strong>
                            <ul>
                                {assessment.sources.map(source => (
                                    <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a></li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {assessment.suggestion && onSuggestion && (
                        <button type="button" className="button utility-button"
                                onClick={() => onSuggestion(assessment.suggestion)}>
                            Look up “{assessment.suggestion}”
                        </button>
                    )}
                </div>
            )}

            {isError ? (
                <div>
                    <strong>Error:</strong>
                    <p>{front}</p>
                </div>
            ) : (
                <>
                    {front && (
                        <div>
                            <strong>Front (meaning/definition):</strong>
                            <p>{front}</p>
                        </div>
                    )}

                    {(partOfSpeech || classifiers) && (
                        <div>
                            <strong>Grammar:</strong>
                            <p>
                                {partOfSpeech ? `Part of speech: ${partOfSpeech}` : ''}
                                {partOfSpeech && classifiers ? ' | ' : ''}
                                {classifiers ? `Classifiers: ${classifiers}` : ''}
                            </p>
                        </div>
                    )}

                    {translations && typeof translations === 'object' && Object.keys(translations).length > 0 && (
                        <div>
                            <strong>Translations:</strong>
                            <p>
                                {Object.entries(translations)
                                    .filter(([, v]) => v != null && String(v).trim().length > 0)
                                    .map(([k, v]) => `${k}: ${String(v).trim()}`)
                                    .join(' | ')}
                            </p>
                        </div>
                    )}

                    {example && (
                        <div>
                            <strong>Example:</strong>
                            <p>{example}</p>
                        </div>
                    )}

                    {occurrenceIndices && (
                        <div>
                            <strong>Occurrence Indices:</strong>
                            <p>{occurrenceIndices}</p>
                        </div>
                    )}

                    {synonyms && (
                        <div>
                            <strong>Synonyms:</strong>
                            <p>{synonyms}</p>
                        </div>
                    )}

                    {etymology && (
                        <div>
                            <strong>Etymology:</strong>
                            <p>{etymology}</p>
                        </div>
                    )}

                    {!etymology && computedFront && data?.Grounding && (
                        <div>
                            <strong>Etymology:</strong>
                            <p>Unavailable — word origins are not yet verified by lookup sources.</p>
                        </div>
                    )}

                    {metadata && String(metadata).trim() && (
                        <div>
                            <strong>Metadata:</strong>
                            <p>{String(metadata)}</p>
                        </div>
                    )}
                </>
            )}

            {extraEntries.length > 0 && (
                <div className={styles.extra}>
                    <h3>Additional Data</h3>
                    <ul>
                        {extraEntries.map(([k, v]) => (
                            <li key={k}>
                                <strong>{k}:</strong> {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {!assessment.isMisspelling && <div className={styles.inlineActions}>
                <button
                    type="button"
                    className="button action-button"
                    onClick={handleOpenPicker}
                    disabled={cannotAdd}
                >
                    + Add to Deck
                </button>

                {pickerOpen && !cannotAdd && (
                    <div className={styles.deckPicker}>
                        <div className={styles.deckPickerRow}>
                            <select
                                className={`inputField ${styles.deckSelect}`}
                                value={selectedDeckId}
                                onChange={(e) => setSelectedDeckId(e.target.value)}
                                disabled={decksLoading || adding || decks.length === 0}
                            >
                                {decks.length === 0 ? (
                                    <option value="">{decksLoading ? 'Loading decks...' : 'No decks found'}</option>
                                ) : (
                                    decks.map((d) => (
                                        <option key={d.DeckID} value={String(d.DeckID)}>
                                            {d.Name ?? `Deck ${d.DeckID}`} ({formatCardCount(d.CardCount)})
                                        </option>
                                    ))
                                )}
                            </select>

                            <button
                                type="button"
                                className="button view-button"
                                onClick={handleAddToDeck}
                                disabled={adding || decksLoading || decks.length === 0}
                            >
                                {adding ? 'Adding...' : 'Add'}
                            </button>

                            <button
                                type="button"
                                className="button utility-button"
                                onClick={() => setPickerOpen(false)}
                                disabled={adding}
                            >
                                Cancel
                            </button>
                        </div>

                        {decksError && <div className={styles.deckPickerError}>{decksError}</div>}
                        {addResult?.type === 'error' && (
                            <div className={styles.deckPickerError}>{addResult.message}</div>
                        )}
                        {addResult?.type === 'success' && (
                            <div className={styles.deckPickerSuccess}>{addResult.message}</div>
                        )}

                        {decks.length === 0 && !decksLoading && (
                            <button
                                type="button"
                                className="button utility-button"
                                onClick={fetchDecks}
                                disabled={decksLoading}
                            >
                                Refresh decks
                            </button>
                        )}
                    </div>
                )}
            </div>}
        </div>
    );
}

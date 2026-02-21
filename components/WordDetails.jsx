import React from 'react';
import styles from '@/styles/Lookup.module.css';

// Displays lookup data returned in flashcard storage shape
export default function WordDetails({word, data}) {
    if (!data) return null;

    // Backend schema uses capitalized flashcard-aligned keys
    const front = data.Front;
    const back = data.Back;
    const metadata = data.Metadata;
    const example = data.Example;
    const occurrenceIndices = data.OccurrenceIndices;
    const synonyms = data.Synonyms;
    const partOfSpeech = data.PartOfSpeech;
    const classifiers = data.Classifiers;
    const isError = typeof front === 'string' && front.startsWith('Error:');

    // Track fields we've explicitly handled to avoid showing them again in "Additional Data"
    const consumedKeys = new Set([
        'Front', 'Back', 'Metadata', 'Example', 'OccurrenceIndices', 'Synonyms', 'PartOfSpeech', 'Classifiers',
    ]);
    const extraEntries = Object.entries(data).filter(([k]) => !consumedKeys.has(k));

    return (
        <div className={styles.resultBox}>
            <h2 className={styles.resultTitle}>{back || word}</h2>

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

            <div className={styles.inlineActions}>
                <button className="button action-button" disabled>+ Add to Deck (Coming Soon)</button>
            </div>
        </div>
    );
}

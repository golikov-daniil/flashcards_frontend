import React from 'react';
import styles from '@/styles/Lookup.module.css';

// Displays word lookup data: meaning, etymology, translation (array), cognates
export default function WordDetails({word, data}) {
    if (!data) return null;

    // Extract backend fields (exact schema)
    const meaning = data.meaning;
    const etymology = data.etymology;
    const translation = data.translation || []; // expected to be an array
    const cognates = data.cognates || [];

    // Normalize translations into array of objects { label, value }
    const translations = Array.isArray(translation)
        ? translation.map((t, idx) => {
            if (t && typeof t === 'object') {
                const lang = t.language || t.lang || `Language ${idx + 1}`;
                const val = t.text || t.value || String(t);
                return {label: lang, value: val};
            }
            return {label: `Language ${idx + 1}`, value: String(t)};
        })
        : [];

    // Track fields we've explicitly handled to avoid showing them again in "Additional Data"
    const consumedKeys = new Set(['meaning', 'etymology', 'translation', 'cognates']);
    const extraEntries = Object.entries(data).filter(([k]) => !consumedKeys.has(k));

    return (
        <div className={styles.resultBox}>
            <h2 className={styles.resultTitle}>{word}</h2>

            {meaning && (
                <div>
                    <strong>Meaning:</strong>
                    <p>{meaning}</p>
                </div>
            )}

            {etymology && (
                <div>
                    <strong>Etymology:</strong>
                    <p>{etymology}</p>
                </div>
            )}

            {translations.length > 0 && (
                <div>
                    <strong>Translations:</strong>
                    <ul className={styles.translationList}>
                        {translations.map((t, i) => (
                            <li key={i}>
                                <span className={styles.translationLang}>{t.label}:</span> {t.value}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {cognates.length > 0 && (
                <div>
                    <strong>Cognates:</strong>
                    <ul className={styles.cognatesList}>
                        {cognates.map((c, i) => (
                            <li key={i}>{typeof c === 'string' ? c : JSON.stringify(c)}</li>
                        ))}
                    </ul>
                </div>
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

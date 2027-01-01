import React from 'react';
import {citationSegments} from '@/lib/webCitations';
import styles from '@/styles/Lookup.module.css';
import WordDetails from '@/components/WordDetails';

function answerText(text) {
    return text.split(/(\*\*[^*\n]+\*\*)/g).map((piece, index) =>
        piece.startsWith('**') && piece.endsWith('**') ?
            <strong key={index}>{piece.slice(2, -2)}</strong> : <React.Fragment key={index}>{piece}</React.Fragment>);
}

export default function WebLookupResult({word, data, onSuggestion}) {
    const parts = Array.isArray(data?.Parts) ? data.Parts : [];
    return (
        <>
        <div className={styles.resultBox}>
            <h2 className={styles.resultTitle}>{word}</h2>
            <p className={styles.webNotice}>Web lookup · Sources are linked in the answer</p>
            {data?.WordCheck?.Status === 'valid' && <p className={styles.webNotice}>Word check: valid (estimate)</p>}
            {data?.WordCheck?.Status === 'uncertain' && <p className={styles.webNotice}>Word check: uncertain</p>}
            {data?.Status === 'unverified' && <p className={styles.assessment} role="status">
                Unverified: no source citations were found for this answer.
            </p>}
            {data?.WordCheck?.Status === 'possible_misspelling' && data.WordCheck.Suggestion && onSuggestion &&
                <button type="button" className="button utility-button"
                        onClick={() => onSuggestion(data.WordCheck.Suggestion)}>
                    Look up “{data.WordCheck.Suggestion}”
                </button>}
            {parts.map((part, partIndex) => <div className={styles.webAnswer} key={partIndex}>
                {citationSegments(part.Text, part.Citations).map((segment, index) => segment.url ?
                    <a key={index} href={segment.url} target="_blank" rel="noopener noreferrer">{segment.text}</a> :
                    <React.Fragment key={index}>{answerText(segment.text)}</React.Fragment>)}
            </div>)}
        </div>
        {data?.WordCheck?.Status === 'valid' && data?.Card ? <>
            <h3>Card preview</h3>
            <WordDetails key={word} word={word} data={data.Card}/>
        </> : data?.WordCheck?.Status !== 'possible_misspelling' &&
            <p className={styles.status}>A card preview is unavailable for this lookup.</p>}
        </>
    );
}

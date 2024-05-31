import {useRouter} from 'next/router';
import Link from 'next/link';

export default function ResultsPage() {
    const router = useRouter();
    const {incorrectCards, correctCards} = router.query;

    const incorrectCardsDetails = incorrectCards ? JSON.parse(incorrectCards) : [];
    const correctCardsDetails = correctCards ? JSON.parse(correctCards) : [];
    const totalCards = incorrectCardsDetails.length + correctCardsDetails.length;
    const correctRatio = correctCardsDetails.length / totalCards;

    // Determine the title based on the correct answer ratio
    let titleMessage = "Keep Practicing!";
    if (correctRatio === 1) {
        titleMessage = "Perfect Score! Absolutely Flawless!";
    } else if (correctRatio >= 0.8) {
        titleMessage = "Great Job! You're Almost There!";
    } else if (correctRatio >= 0.5) {
        titleMessage = "Good Effort! Keep Pushing Forward!";
    } else if (correctRatio >= 0.3) {
        titleMessage = "A Solid Start, Let's Improve Together!";
    }
    return (
        <div className="container">
            <h1 className="title-results">{titleMessage}</h1>
            <div className="results">
                <p className="summary">
                    Answered correctly: {correctCardsDetails.length}/{totalCards}
                </p>
                <div className="card-container-results">
                    <div className="correct-cards">
                        <h2>Correct Answers</h2>
                        <ul>
                            {correctCardsDetails.map((card, index) => (
                                <li key={index}>
                                    Question: {card.Front}<br/>
                                    Your Answer: {card.Back} (Correct)
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="incorrect-cards">
                        <h2>Incorrect Answers</h2>
                        <ul>
                            {incorrectCardsDetails.map((card, index) => (
                                <li key={index}>
                                    Question: {card.Front}<br/>
                                    Correct Answer: {card.Back}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
            <div className="button-group-results">
                {incorrectCardsDetails.length > 0 && (
                    <Link className="button action-button" href={{
                        pathname: '/error-correction/check',
                        query: {
                            incomingCards: JSON.stringify(incorrectCardsDetails)
                        }
                    }}>
                        Correct your mistakes ({incorrectCardsDetails.length})
                    </Link>
                )}
                <Link className="button utility-button" href={`/decks-list`}>
                    Close
                </Link>
            </div>
        </div>
    );
}

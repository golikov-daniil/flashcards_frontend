import {useRouter} from 'next/router';
import Link from "next/link";

export default function ResultsPage() {
    const router = useRouter();
    const {totalCards, incorrectCards} = router.query;

    // Parse the incorrect cards if they exist
    const incorrectCardsDetails = incorrectCards ? JSON.parse(incorrectCards) : [];

    return (
        <div className="container">
            <h1 className="title">Session Results</h1>
            <div className="results">
                <p>Total Cards: {totalCards}</p>
                <p>Incorrect Answers: {incorrectCardsDetails.length}</p>
            </div>
            {incorrectCardsDetails.length > 0 && (
                <>
                    <div>
                        <h2>Review Incorrect Answers</h2>
                        <ul>
                            {incorrectCardsDetails.map((card, index) => (
                                <li key={index}>
                                    Question: {card.Front}<br/>
                                    Your Answer: {card.userInput} (Correct Answer: {card.Back})
                                </li>
                            ))}
                        </ul>
                    </div>
                    <Link href={{
                        pathname: '/review/check',
                        query: {
                            incomingCards: JSON.stringify(incorrectCardsDetails)
                        }
                    }}>
                        Review
                    </Link>
                </>
            )}
        < /div>
    );
}

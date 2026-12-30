// Component for card interaction
import replaceWordsWithBlank from "@/utils/ExampleFormat";

function CardInteraction({
                             currentIndex,
                             totalCards,
                             card,
                             userInput,
                             showCorrectAnswer,
                             includeExamples,
                             cardImage,
                             onChangeInput,
                             onCheckAnswer,
                             onNextCard
                         }) {
    return (
        <div>
            <p>
                Card {currentIndex + 1} of {totalCards > 10 ? `10 (total: ${totalCards})` : totalCards}
            </p>
            <div className="card-container">
                <p className="card-back"><strong>Question:</strong> {card.Front}</p>
                {card.PartOfSpeech && <p className="classifier part-of-speech">{card.PartOfSpeech}</p>}
                {card.Classifiers && card.Classifiers.split(' ').map((classifier, index) => (
                    <p key={index} className="classifier additional-classifier">{classifier}</p>
                ))}
            </div>
            {includeExamples && card.Example && (
                showCorrectAnswer ?
                    <p><strong>Example:</strong> {card.Example}</p> :
                    <p><strong>Example:</strong> {replaceWordsWithBlank(card.Example, card.OccurrenceIndices)}</p>
            )}
            {card.Synonyms && (
                <p><strong>Synonyms:</strong> {card.Synonyms}</p>
            )}
            {cardImage && (
                <img src={cardImage} alt="Card Image" className="card-image"/>
            )}
            <input
                type="text"
                value={userInput}
                onChange={onChangeInput}
                placeholder="Type your answer here"
                className="inputField"
                disabled={showCorrectAnswer}
            />
            {showCorrectAnswer ? (
                <>
                    <p><strong>Correct Answer:</strong> {card.Back}</p>
                    {card.Etymology && <p><strong>Etymology:</strong> {card.Etymology}</p>}
                    <button onClick={onNextCard} className="button view-button">Next Card</button>
                </>
            ) : (
                <button onClick={onCheckAnswer} className="button view-button">Submit Answer</button>
            )}
        </div>
    );
}

export default CardInteraction;
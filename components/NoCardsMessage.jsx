import Link from "next/link";

// Component for message when no cards are available
export default function NoCardsMessage() {
    return (
        <>
            <p>Great work! You have no cards for review in this deck.
                But don&apos;t you worry, they&apos;ll return soon!</p>
            <Link href={"/decks-list"}>
                <button className="button view-button">Back to Decks List</button>
            </Link>
        </>
    );
}
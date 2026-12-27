export default function formatCardCount(count) {
    return `${count} ${count === 1 ? 'card' : 'cards'}`;
}

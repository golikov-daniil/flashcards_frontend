const replaceWordsWithBlank = (sentence, wordIndexes) => {
    const baseSentence = typeof sentence === 'string' ? sentence : String(sentence ?? '');
    if (!baseSentence.trim()) return baseSentence;

    if (wordIndexes == null || wordIndexes === '') return baseSentence;

    const wordIndexesArr = (Array.isArray(wordIndexes) ? wordIndexes : String(wordIndexes).split(','))
        .map((value) => Number(value))
        .filter((value) => Number.isInteger(value));

    if (wordIndexesArr.length === 0) return baseSentence;

    const words = baseSentence.split(' ');

    for (const index of wordIndexesArr) {
        if (index >= 0 && index < words.length) {
            words[index] = '-------';
        }
    }

    return words.join(' ');
};

export default replaceWordsWithBlank;

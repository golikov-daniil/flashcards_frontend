const replaceWordsWithBlank = (sentence, wordIndexes) => {
    const wordIndexesArr = wordIndexes.split(',').map(Number);
    const words = sentence.split(' ');

    for (const index of wordIndexesArr) {
        if (index >= 0 && index < words.length) {
            words[index] = '-------';
        }
    }

    return words.join(' ');
};

export default replaceWordsWithBlank;
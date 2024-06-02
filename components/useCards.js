import { useState, useEffect } from 'react';
import api from '@/api/axios';
import shuffleCards from "@/utils/ShuffleCards";

function useCards(deckId, shuffleEnabled = false) {
    const [cards, setCards] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchCards() {
            if (!deckId) return;
            setLoading(true);
            try {
                const res = await api.get(`reviewable-cards/${deckId}`);
                let fetchedCards = res.data;
                if (shuffleEnabled && localStorage.getItem('shuffle') === 'Yes') {
                    fetchedCards = shuffleCards(fetchedCards);
                }
                setCards(fetchedCards);
            } catch (error) {
                alert(`Failed to fetch cards: ${error.message}`);
            }
            setLoading(false);
        }

        fetchCards();
    }, [deckId, shuffleEnabled]);

    return { cards, currentIndex, setCurrentIndex, loading, setCards };
}

export default useCards;
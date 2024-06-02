import {useState} from "react";
import api from "@/api/axios";

function useCardImage() {
    const [cardImage, setCardImage] = useState(null);

    const fetchCardImage = async (imageNo) => {
        try {
            if (imageNo) {
                const res = await api.get(`images/${imageNo}`, { responseType: 'blob' });
                const imageUrl = URL.createObjectURL(res.data);
                setCardImage(imageUrl);
            } else {
                setCardImage(null);
            }
        } catch (error) {
            alert(`Failed to fetch card image: ${error.message}`);
        }
    };

    return { cardImage, fetchCardImage };
}

export default useCardImage;
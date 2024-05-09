import { useState, useEffect } from 'react';

export default function useAudioManager() {
    const [audio, setAudio] = useState({ success: null, failure: null });

    useEffect(() => {
        // Initialize audio objects on the client side
        const sound = localStorage.getItem('sound') || 'Buzzer';
        setAudio({
            success: new Audio('/sounds/success.mp3'),
            failure: new Audio(`/sounds/${sound}.mp3`)
        });
    }, []);

    const playSuccessSound = () => {
        audio.success?.play();
    };

    const playFailureSound = () => {
        audio.failure?.play();
    };

    return { playSuccessSound, playFailureSound };
}

import React, {useState, useEffect} from 'react';
import styles from '@/styles/Settings.module.css';

export default function Settings() {
    const availableThemes = ['Light', 'Dark'];
    const availableSounds = [
        'Buzzer', 'Come on man', 'Fail jingle', 'Anime',
        'I fail to see how this is helpful', 'Incorrect',
        'Sad trombone', 'Wasted'
    ];

    const [selectedTheme, setSelectedTheme] = useState('');
    const [selectedSound, setSelectedSound] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            const savedTheme = localStorage.getItem('theme') || 'Light';
            const savedSound = localStorage.getItem('sound') || 'Buzzer';
            const sound = capitalize(savedSound.replaceAll('-', ' '));
            console.log(sound);
            setSelectedTheme(savedTheme);
            setSelectedSound(sound);
        };

        fetchSettings();
    }, []);

    function capitalize(str) {
        if (str.length === 0) return str;
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    const handleSaveSettings = () => {
        localStorage.setItem('theme', selectedTheme);
        // Use a context to toggle theme
        document.documentElement.setAttribute('data-theme', selectedTheme.toLowerCase());

        localStorage.setItem('sound', selectedSound.replaceAll(' ', '-').toLowerCase());

        alert('Settings saved successfully!');
    };

    return (
        <div className="container">
            <h1 className="title">Settings</h1>
            <div className={'settingsForm'}>
                <label className={styles.label} htmlFor="theme">Theme</label>
                <select
                    id="theme"
                    value={selectedTheme}
                    onChange={(e) => setSelectedTheme(e.target.value)}
                    className={'select'}
                >
                    {availableThemes.map((theme) => (
                        <option key={theme} value={theme}>{theme}</option>
                    ))}
                </select>

                <label className={styles.label} htmlFor="sound">Sound Effects</label>
                <select
                    id="sound"
                    value={selectedSound}
                    onChange={(e) => setSelectedSound(e.target.value)}
                    className={'select'}
                >
                    {availableSounds.map((sound) => (
                        <option key={sound} value={sound}>{sound}</option>
                    ))}
                </select>

                <button className="button utility-button" onClick={handleSaveSettings}>
                    Save Settings
                </button>
            </div>
        </div>
    );
}

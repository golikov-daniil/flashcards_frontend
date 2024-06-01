import React, { useState, useEffect } from 'react';
import styles from '@/styles/Settings.module.css';

export default function Settings() {
    const availableThemes = ['Pink', 'Forest', "Default"];
    const availableSounds = [
        'Buzzer', 'Come on man', 'Fail jingle', 'Anime',
        'I fail to see how this is helpful', 'Incorrect',
        'Sad trombone', 'Wasted'
    ];
    const exampleOptions = ['Yes', 'No'];
    const shuffleOptions= ['Yes', 'No'];

    const [selectedTheme, setSelectedTheme] = useState('');
    const [selectedSound, setSelectedSound] = useState('');
    const [includeExamplesCheck, setIncludeExamplesCheck] = useState('');
    const [includeExamplesReview, setIncludeExamplesReview] = useState('');
    const [shuffle, setShuffle] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            const savedTheme = localStorage.getItem('theme') || 'Default';

            const savedSound = localStorage.getItem('sound') || 'Buzzer';
            const savedIncludeExamplesReview = localStorage.getItem('includeExamplesReview') || 'No';
            const savedIncludeExamplesCheck = localStorage.getItem('includeExamplesCheck') || 'No';
            const savedShuffle = localStorage.getItem('shuffle') || 'No';

            const sound = capitalize(savedSound.replaceAll('-', ' '));
            setSelectedTheme(savedTheme);
            setSelectedSound(sound);
            setIncludeExamplesReview(savedIncludeExamplesReview);
            setIncludeExamplesCheck(savedIncludeExamplesCheck);
            setShuffle(savedShuffle);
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
        localStorage.setItem('includeExamplesCheck', includeExamplesCheck);
        localStorage.setItem('includeExamplesReview', includeExamplesReview);
        localStorage.setItem('shuffle', shuffle);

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

                <label className={styles.label} htmlFor="examples">Show Examples in Flashcards
                    Check(Experimental)</label>
                <select
                    id="examples"
                    value={includeExamplesCheck}
                    onChange={(e) => setIncludeExamplesCheck(e.target.value)}
                    className={'select'}
                >
                    {exampleOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <label className={styles.label} htmlFor="examples">Show Examples in Flashcards
                    Review(Experimental)</label>
                <select
                    id="examples"
                    value={includeExamplesReview}
                    onChange={(e) => setIncludeExamplesReview(e.target.value)}
                    className={'select'}
                >
                    {exampleOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <label className={styles.label} htmlFor="examples">Shuffle cards in checks</label>
                <select
                    id="shuffle"
                    value={shuffle}
                    onChange={(e) => setShuffle(e.target.value)}
                    className={'select'}
                >
                    {shuffleOptions.map((option) => (
                        <option key={option} value={option}>{option}</option>
                    ))}
                </select>
                <button className="button utility-button" onClick={handleSaveSettings}>
                    Save Settings
                </button>
            </div>
        </div>
    );
}

export default function formatTranslations(translations) {
    if (!translations) return '';
    return Object.entries(translations)
        .filter(([, value]) => value != null && value.trim().length > 0)
        .map(([language, value]) => `${language}: ${value.trim()}`)
        .join(' | ');
}

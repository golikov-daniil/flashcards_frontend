import api from './axios.js';

export function registerUser({username, email, password}) {
    return api.post('/register', {username, email, password});
}

export function registrationError(error) {
    if (error.response?.status === 409) {
        switch (error.response.data) {
            case 'Username already exists': return 'That username is already taken.';
            case 'Email already exists': return 'That email is already registered.';
            default: return 'Registration is in progress. Please try again.';
        }
    }
    if (error.response?.status === 400) return 'Check your username, email, and password and try again.';
    return 'Could not create your account. Please try again.';
}

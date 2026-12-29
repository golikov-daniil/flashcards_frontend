import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/router';
import {registerUser, registrationError} from '@/api/registration';
import styles from '@/styles/login.module.css';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        if (password !== confirmation) {
            setError('Passwords do not match.');
            return;
        }
        setSubmitting(true);
        try {
            await registerUser({username, email, password});
            await router.push('/login?registered=1');
        } catch (err) {
            setError(registrationError(err));
            setSubmitting(false);
        }
    }

    return <div className="container">
        <h1 className="title">Create an account</h1>
        <div className={styles.authContent}>
        <form onSubmit={handleSubmit} className="form">
            <div className={styles.formContainer}>
                <input id="username" aria-label="Username" placeholder="Username" className="inputField" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" minLength={3} maxLength={50} required />
                <input id="email" aria-label="Email" placeholder="Email" className="inputField" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" required />
                <input id="password" aria-label="Password" placeholder="Password" className="inputField" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" minLength={6} maxLength={200} required />
                <input id="confirmation" aria-label="Confirm password" placeholder="Confirm password" className="inputField" type="password" value={confirmation} onChange={e => setConfirmation(e.target.value)} autoComplete="new-password" required />
            </div>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" className="button view-button" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className={styles.switchPage}>Already have an account? <Link href="/login">Login</Link></p>
        </div>
    </div>;
}

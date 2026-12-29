import {useState} from 'react';
import Link from 'next/link';
import {useAuth} from "@/components/AuthContext";
import {useRouter} from "next/router";
import styles from "@/styles/login.module.css";
import api from "@/api/axios";  // Updated from next/client to next/router for correctness

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const {setIsAuthenticated} = useAuth();
    const router = useRouter();  // Correct usage of useRouter

    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            const {data} = await api.post('login', {
                username,
                password,
            });

            localStorage.setItem('token', data.token); // Save the token in localStorage
            setIsAuthenticated(true);                  // Update authentication status in context
            router.push('/');                          // Redirect to home page after login
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    return (<div className="container">
        <h1 className="title">Login</h1>
        <div className={styles.authContent}>
        {router.query.registered === '1' && <p className={styles.success} role="status">Account created. Please log in.</p>}
        <form onSubmit={handleSubmit} className="form">
            <div className={styles.formContainer}>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Username"
                    className="inputField"
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="inputField"
                />
            </div>
            <button type="submit" className="button view-button">Login</button>
        </form>
        <p className={styles.switchPage}>Need an account? <Link href="/register">Create an account</Link></p>
        </div>
    </div>);
}

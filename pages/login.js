import {useState} from 'react';
import {useAuth} from "../components/AuthContext";
import {useRouter} from "next/router";
import styles from "@/styles/login.module.css";  // Updated from next/client to next/router for correctness

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const {setIsAuthenticated} = useAuth();
    const router = useRouter();  // Correct usage of useRouter

    const handleSubmit = async (event) => {
        event.preventDefault();
        // Here you would typically make an API request to your backend
        const response = await fetch('http://localhost:3000/login', {
            method: 'POST', headers: {
                'Content-Type': 'application/json',
            }, body: JSON.stringify({username, password}),
        });
        const data = await response.json();
        localStorage.setItem('token', data.token);  // Save the token in localStorage
        setIsAuthenticated(true);            // Update authentication status in context
        router.push('/');  // Redirect to home page after login
    };

    return (<div className="container">
        <h1 className="title">Login</h1>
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
    </div>);
}

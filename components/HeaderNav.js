// Import the Link component from Next.js
import Link from 'next/link';
import {useAuth} from "@/components/AuthContext";
import React, {useEffect, useState} from "react";
import api from "@/api/axios";
import styles from '@/styles/HeaderNav.module.css';
import {useRouter} from 'next/router';

// Define a functional component for the header navigation
function HeaderNav() {

    const {isAuthenticated, logout} = useAuth();
    const [userId, setUserId] = useState(null);
    const router = useRouter();

    useEffect(() => {
        if (isAuthenticated) {
            fetchUserId();
        }
    }, [isAuthenticated]);

    const handleLogout = (event) => {
        event.preventDefault(); // Prevent default link behavior
        logout();
        router.push('/login');  // Redirect to login page after logout
    };

    const fetchUserId = async () => {
        try {
            const response = await api.get('/security');
            console.log(response)
            setUserId(response.data);  // Assuming the user ID is returned as 'userId' in the response
        } catch (error) {
            console.error('Failed to fetch user ID:', error);
        }
    };


    return (
        <header>
            <nav>
                <ul className="navList">
                    <li><Link href="/"> Home </Link></li>
                    {isAuthenticated ? (
                        <>
                            <li><Link href="/add-flashcards"> Add Flashcards </Link></li>
                            <li><Link href="/review-cards"> Review Cards Individually </Link></li>
                            <li><Link href="/all-cards"> View All Cards </Link></li>
                            <li><a href="/logout" onClick={handleLogout} className={styles.linkStyle}>Logout</a></li>
                            <p className={styles.userIdDisplay}>Your User ID: {userId}</p>
                        </>
                    ) : (
                        <li><Link href="/login">Login</Link></li>
                    )}
                </ul>
            </nav>
        </header>
    );
}

export default HeaderNav;

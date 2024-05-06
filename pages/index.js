import { useAuth } from "@/components/AuthContext";
import Link from 'next/link';
import styles from "@/styles/HeaderNav.module.css";
import React from "react";

export default function Home() {
    const {isAuthenticated, logout} = useAuth();
    return (
        <div>
            <h1>Welcome to the Flashcard Manager</h1>
            {isAuthenticated ? (
                <ul>
                    <li><Link href="/add-flashcards">Add Flashcards</Link></li>
                    <li><Link href="/all-cards">All Flashcards</Link></li>
                    <li><Link href="/review-cards">Review Cards Individually</Link></li>
                </ul>
            ) : (
                <li><Link href="/login">Login</Link></li>
            )}

        </div>
    );
}

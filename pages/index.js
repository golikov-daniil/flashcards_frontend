import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

import Link from 'next/link';

export default function Home() {
  return (
      <div>
        <h1>Welcome to the Flashcard Manager</h1>
        <ul>
          <li><Link href="/add-flashcards">Add Flashcards</Link></li>
          <li><Link href="/all-cards">All Flashcards</Link></li>
          <li><Link href="/review-cards">Review Cards Individually</Link></li>
        </ul>
      </div>
  );
}

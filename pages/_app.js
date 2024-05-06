import '../styles/globals.css';
import Link from 'next/link';

function MyApp({ Component, pageProps }) {

  return (
      <>
        <header>
          <nav>
            <ul className="navList">
              <li><Link href="/"> Home </Link></li>
              <li><Link href="/add-flashcards"> Add Flashcards </Link></li>
              <li><Link href="/review-cards"> Review Cards Individually </Link></li>
              <li><Link href="/all-cards"> View All Cards </Link></li>
            </ul>
          </nav>
        </header>
        <Component {...pageProps} />
      </>
  );
}

export default MyApp;

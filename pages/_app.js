import '../styles/globals.css';
import {AuthProvider} from "@/components/AuthContext";
import HeaderNav from "@/components/HeaderNav";
import {useEffect} from "react";

function MyApp({Component, pageProps}) {
    useEffect(() => {
        const loadTheme = () => {
            const savedTheme = localStorage.getItem('theme') || 'default'; // Fallback to 'default' if nothing is saved
            document.documentElement.setAttribute('data-theme', savedTheme.toLowerCase());
        };

        loadTheme();
    }, []);

    return (
        <AuthProvider>
            <>
                <HeaderNav></HeaderNav>
                <Component {...pageProps} />
            </>
        </AuthProvider>

    );
}

export default MyApp;

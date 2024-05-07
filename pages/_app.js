import '../styles/globals.css';
import {AuthProvider} from "../components/AuthContext";
import HeaderNav from "@/components/HeaderNav";
import Head from 'next/head';

function MyApp({Component, pageProps}) {


    return (
        <AuthProvider>
            <>
                <Head/>
                <HeaderNav></HeaderNav>
                <Component {...pageProps} />
            </>
        </AuthProvider>

    );
}

export default MyApp;

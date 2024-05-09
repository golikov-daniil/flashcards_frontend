import '../styles/globals.css';
import {AuthProvider} from "@/components/AuthContext";
import HeaderNav from "@/components/HeaderNav";

function MyApp({Component, pageProps}) {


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

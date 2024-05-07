import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <link rel="icon" href="/images/favicon.ico"/>
                <link href="https://fonts.googleapis.com/css?family=Roboto:300&display=swap" rel="stylesheet"/>
            </Head>
            <body>
            <Main/>
            <NextScript />
            </body>
        </Html>
    );
}

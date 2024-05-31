import {useRouter} from "next/router";
import {useEffect} from "react";

export default function Home() {
    const router = useRouter();

    useEffect(() => {
        router.push("/decks-list");
    }, [router]);

    return null;
}

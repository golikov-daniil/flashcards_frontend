import {useRouter} from 'next/router';
import {useAuth} from '@/components/AuthContext';
import AuthBoundary from '@/components/AuthBoundary';

export default function AuthGate({children}) {
    const {isAuthenticated} = useAuth();
    const router = useRouter();
    return <AuthBoundary isAuthenticated={isAuthenticated} pathname={router.pathname} replace={router.replace}>
        {children}
    </AuthBoundary>;
}

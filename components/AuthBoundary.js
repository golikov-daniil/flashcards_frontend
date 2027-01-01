import {createElement, useEffect} from 'react';

const publicPages = new Set(['/login', '/register', '/404', '/500', '/_error']);

export default function AuthBoundary({isAuthenticated, pathname, replace, children}) {
    const isPublic = publicPages.has(pathname);
    useEffect(() => {
        if (isAuthenticated === false && !isPublic) {
            replace('/login');
        }
    }, [isAuthenticated, isPublic, replace]);

    if (isAuthenticated === null || (!isPublic && !isAuthenticated)) {
        return createElement('p', {className: 'container', role: 'status'}, 'Loading...');
    }
    return children;
}

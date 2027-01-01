import {createContext, createElement, useCallback, useContext, useEffect, useState} from 'react';
import api from '../api/axios.js';
import {installAuthInterceptors} from '../api/authSession.js';

const AuthContext = createContext({isAuthenticated: null, setIsAuthenticated: () => {}, logout: () => {}});

export function AuthProvider({children}) {
    // null means the browser has not restored its saved session yet.
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    const logout = useCallback(() => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
    }, []);

    useEffect(() => {
        const removeInterceptors = installAuthInterceptors(api, localStorage, logout);
        const syncSession = event => {
            if (event.key === 'token' || event.key === null) {
                setIsAuthenticated(Boolean(localStorage.getItem('token')));
            }
        };
        window.addEventListener('storage', syncSession);
        // Restoring browser storage must happen after server rendering.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsAuthenticated(Boolean(localStorage.getItem('token')));
        return () => {
            window.removeEventListener('storage', syncSession);
            removeInterceptors();
        };
    }, [logout]);

    return createElement(AuthContext.Provider, {value: {setIsAuthenticated, isAuthenticated, logout}}, children);
}

export function useAuth() {
    return useContext(AuthContext);
}

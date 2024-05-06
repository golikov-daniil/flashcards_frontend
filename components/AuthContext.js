// src/AuthContext.js
import { createContext, useContext, useState, useEffect } from 'react';
import api from '@/api/axios';  // Import your Axios instance

const AuthContext =  createContext({ isAuthenticated: false, setIsAuthenticated: () => {} });

export function AuthProvider({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);
    }, []);

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        // window.location.href = '/login'; // Change to your login route
    };

    // Set up interceptors here to ensure they use the `logout` function defined above
    api.interceptors.request.use(
        config => {
            const token = localStorage.getItem('token');
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        error => Promise.reject(error)
    );

    api.interceptors.response.use(
        response => response,
        error => {
            if (error.response && error.response.status === 401) {
                logout(); // Call logout if we get a 401 response
                window.location.href = '/login'; // Redirect to login page
            }
            return Promise.reject(error);
        }
    );

    return (
        <AuthContext.Provider value={{setIsAuthenticated, isAuthenticated, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

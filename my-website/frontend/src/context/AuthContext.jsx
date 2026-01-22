import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedUser = authService.getCurrentUser();
                const token = localStorage.getItem('devotee_auth_token');

                if (storedUser) {
                    setUser(storedUser);
                    setLoading(false);
                }

                if (token) {
                    try {
                        const { user: refreshedUser } = await authService.syncProfile();
                        setUser(refreshedUser);
                    } catch (syncError) {
                        console.error('Failed to sync profile', syncError);
                    }
                }
            } catch (error) {
                console.error('Auth initialization failed', error);
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const login = async (email, password) => {
        const { user: userData, token } = await authService.login(email, password);
        setUser(userData);
        console.log(userData)

        return userData;
    };

    const register = async (data) => {
        return await authService.register(data);
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const updateUser = async (data) => {
        const updated = await authService.updateUser(data);
        setUser(updated);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading, updateUser, isAuthenticated: !!user }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

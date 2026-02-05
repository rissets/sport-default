import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiClient } from '@/lib/api';

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
}

interface AuthState {
    isAuthenticated: boolean;
    user: User | null;
    token: string | null;
    isLoading: boolean;
    error: string | null;

    // Actions
    login: (email: string, password: string) => Promise<boolean>;
    register: (name: string, email: string, password: string, phone?: string) => Promise<boolean>;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
    clearError: () => void;
    setAuth: (user: User, token: string) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            isAuthenticated: false,
            user: null,
            token: null,
            isLoading: false,
            error: null,

            login: async (email: string, password: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await apiClient.post('/auth/login/', { email, password });
                    if (response.data.success) {
                        const { user, token } = response.data.data;
                        set({
                            isAuthenticated: true,
                            user,
                            token,
                            isLoading: false
                        });
                        return true;
                    } else {
                        set({
                            error: response.data.message || 'Login failed',
                            isLoading: false
                        });
                        return false;
                    }
                } catch (err: unknown) {
                    const error = err as { response?: { data?: { message?: string } } };
                    const message = error.response?.data?.message || 'Invalid email or password';
                    set({ error: message, isLoading: false });
                    return false;
                }
            },

            register: async (name: string, email: string, password: string, phone?: string) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await apiClient.post('/auth/register/', {
                        name,
                        email,
                        password,
                        phone
                    });
                    if (response.data.success) {
                        set({ isLoading: false });
                        return true;
                    } else {
                        set({
                            error: response.data.message || 'Registration failed',
                            isLoading: false
                        });
                        return false;
                    }
                } catch (err: unknown) {
                    const error = err as { response?: { data?: { message?: string } } };
                    const message = error.response?.data?.message || 'Registration failed. Please try again';
                    set({ error: message, isLoading: false });
                    return false;
                }
            },

            setAuth: (user, token) => set({
                isAuthenticated: true,
                user,
                token
            }),

            logout: () => set({
                isAuthenticated: false,
                user: null,
                token: null,
                error: null
            }),

            updateUser: (updates) => set((state) => ({
                user: state.user ? { ...state.user, ...updates } : null
            })),

            clearError: () => set({ error: null }),
        }),
        {
            name: 'sport-auth-storage',
            partialize: (state) => ({
                isAuthenticated: state.isAuthenticated,
                user: state.user,
                token: state.token,
            }),
        }
    )
);

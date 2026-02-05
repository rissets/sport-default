'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { TenantConfig } from '@/types/config';

interface ConfigContextType {
    config: TenantConfig | null;
    isLoading: boolean;
    error: unknown;
}

const ConfigContext = createContext<ConfigContextType>({
    config: null,
    isLoading: true,
    error: null,
});

export const useConfig = () => useContext(ConfigContext);

export function ConfigProvider({ children }: { children: React.ReactNode }) {
    // Fetch config from API
    const { data: config, isLoading, error } = useQuery({
        queryKey: ['tenantConfig'],
        queryFn: async () => {
            const response = await apiClient.get('/public/config/');
            return response.data.data as TenantConfig;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
        retry: 2,
    });

    // Inject CSS Variables for Theming
    useEffect(() => {
        if (config?.theme) {
            const { theme } = config;

            // Set color CSS variables
            if (theme.primary_color) {
                document.documentElement.style.setProperty('--primary', theme.primary_color);
            }
            if (theme.secondary_color) {
                document.documentElement.style.setProperty('--secondary', theme.secondary_color);
            }
            if (theme.accent_color) {
                document.documentElement.style.setProperty('--accent', theme.accent_color);
                document.documentElement.style.setProperty('--accent-hex', theme.accent_color);
            }

            // Apply font family
            if (theme.font) {
                document.documentElement.style.setProperty('--font-sans', theme.font);
            }

            // Apply theme mode (dark/light)
            if (theme.mode === 'dark' && !localStorage.getItem('theme')) {
                document.documentElement.classList.add('dark');
            } else if (theme.mode === 'light' && !localStorage.getItem('theme')) {
                document.documentElement.classList.remove('dark');
            }

            // Inject custom CSS if provided
            if (config.landing?.custom_css) {
                let styleEl = document.getElementById('tenant-custom-css');
                if (!styleEl) {
                    styleEl = document.createElement('style');
                    styleEl.id = 'tenant-custom-css';
                    document.head.appendChild(styleEl);
                }
                styleEl.textContent = config.landing.custom_css;
            }
        }
    }, [config]);

    return (
        <ConfigContext.Provider value={{ config: config || null, isLoading, error }}>
            {children}
        </ConfigContext.Provider>
    );
}

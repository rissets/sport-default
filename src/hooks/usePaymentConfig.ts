/**
 * Hook to fetch tenant's payment configuration from backend
 */
'use client';

import { useState, useEffect } from 'react';
import { PaymentConfig } from '@/types/checkout';
import { apiClient } from '@/lib/api';

export function usePaymentConfig() {
    const [config, setConfig] = useState<PaymentConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true; // Prevent state updates if unmounted

        const fetchConfig = async () => {
            try {
                setIsLoading(true);
                const res = await apiClient.get('/payment/config/');
                console.log('💳 Payment config response:', res.data);
                
                if (!isMounted) return; // Don't update if unmounted
                
                if (res.data.success) {
                    setConfig(res.data?.data);
                } else {
                    // Use defaults if fetch fails
                    setConfig({
                        client_key: '',
                        environment: 'sandbox',
                        enabled_payment_methods: ['qris', 'gopay', 'bca_va', 'bni_va'],
                        invoicing_enabled: false,
                        is_configured: false
                    });
                }
            } catch (err) {
                console.error('❌ Failed to fetch payment config:', err);
                
                if (!isMounted) return; // Don't update if unmounted
                
                // Use defaults on error
                setConfig({
                    client_key: '',
                    environment: 'sandbox',
                    enabled_payment_methods: ['qris', 'gopay', 'bca_va', 'bni_va'],
                    invoicing_enabled: false,
                    is_configured: false
                });
                setError('Failed to load payment configuration');
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchConfig();

        return () => {
            isMounted = false; // Cleanup
        };
    }, []);

    return { config, isLoading, error };
}

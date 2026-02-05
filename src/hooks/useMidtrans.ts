/**
 * Hook to load and manage Midtrans script
 */
'use client';

import { useState, useEffect } from 'react';
import { PaymentConfig } from '@/types/checkout';

declare global {
    interface Window {
        MidtransNew3ds?: {
            getCardToken: (
                cardDetails: {
                    card_number: string;
                    card_exp_month: string;
                    card_exp_year: string;
                    card_cvv: string;
                },
                callbacks: {
                    onSuccess: (response: { token_id: string; status_code: string }) => void;
                    onFailure: (response: { status_code: string; status_message?: string }) => void;
                }
            ) => void;
        };
    }
}

export function useMidtrans(config: PaymentConfig | null) {
    const [isLoaded, setIsLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Extract stable values to avoid unnecessary re-renders
    const clientKey = config?.client_key;
    const environment = config?.environment;

    useEffect(() => {
        // Reset state at the start
        setIsLoaded(false);
        setError(null);

        // Don't load if no config
        if (!config) {
            console.log('⏳ Waiting for Midtrans config...');
            return;
        }

        // Check if client_key is empty or not configured
        if (!clientKey || clientKey.trim() === '') {
            console.warn('❌ Midtrans client_key is empty or not configured');
            setError('Payment system not configured. Please contact administrator.');
            return;
        }

        console.log('✅ Midtrans config valid, client_key:', clientKey);

        // Check if already loaded in window
        if (window.MidtransNew3ds) {
            console.log('✓ Midtrans already available in window');
            setIsLoaded(true);
            return;
        }

        // Check if script already exists in DOM
        const existingScript = document.getElementById('midtrans-script');
        if (existingScript) {
            console.log('✓ Midtrans script element exists, waiting for load...');
            // Wait a bit for script to execute
            const checkInterval = setInterval(() => {
                if (window.MidtransNew3ds) {
                    console.log('✓ Midtrans loaded from existing script');
                    setIsLoaded(true);
                    clearInterval(checkInterval);
                }
            }, 100);

            // Timeout after 5 seconds
            setTimeout(() => {
                clearInterval(checkInterval);
                if (!window.MidtransNew3ds) {
                    setError('Midtrans script failed to initialize');
                }
            }, 5000);

            return () => clearInterval(checkInterval);
        }

        // Create and load script
        console.log('📥 Loading Midtrans script...');
        const script = document.createElement('script');
        script.type = 'text/javascript';

        const baseUrl = environment === 'production'
            ? 'https://api.midtrans.com'
            : 'https://api.sandbox.midtrans.com';

        script.src = `${baseUrl}/v2/assets/js/midtrans-new-3ds.min.js`;
        script.setAttribute('data-environment', environment || 'sandbox');
        script.setAttribute('data-client-key', clientKey);
        script.id = 'midtrans-script';

        script.onload = () => {
            console.log('✅ Midtrans script loaded successfully');
            if (window.MidtransNew3ds) {
                setIsLoaded(true);
            } else {
                console.error('❌ Midtrans library not available after load');
                setError('Midtrans library not available after load');
            }
        };

        script.onerror = () => {
            console.error('❌ Failed to load Midtrans script');
            setError('Failed to load payment library');
        };

        document.head.appendChild(script);

        return () => {
            // Don't remove script - let it persist for future use
        };
    }, [clientKey, environment]); // Only re-run when these specific values change

    const getCardToken = (cardData: {
        number: string;
        expiry_month: string;
        expiry_year: string;
        cvv: string;
    }): Promise<{ token_id: string; status_code: string }> => {
        return new Promise((resolve, reject) => {
            if (!window.MidtransNew3ds) {
                reject(new Error('Midtrans tidak tersedia. Silakan refresh halaman.'));
                return;
            }

            window.MidtransNew3ds.getCardToken(
                {
                    card_number: cardData.number.replace(/\s/g, ''),
                    card_exp_month: cardData.expiry_month,
                    card_exp_year: cardData.expiry_year,
                    card_cvv: cardData.cvv
                },
                {
                    onSuccess: (response) => {
                        resolve(response);
                    },
                    onFailure: (response) => {
                        reject(new Error(response.status_message || 'Gagal memproses kartu'));
                    }
                }
            );
        });
    };

    return { isLoaded, error, getCardToken };
}

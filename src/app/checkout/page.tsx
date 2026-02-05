'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useConfig } from '@/components/providers/ConfigProvider';
import { usePaymentConfig } from '@/hooks/usePaymentConfig';
import { useMidtrans } from '@/hooks/useMidtrans';
import {
    BookingSummary,
    CustomerForm,
    CustomerFormData,
    PaymentMethodSelector,
    PAYMENT_METHODS,
    CreditCardForm,
    CardFormData,
    PaymentInstructions
} from '@/components/checkout';
import { apiClient } from '@/lib/api';
import { siteConfig } from '@/lib/config';
import { PaymentData } from '@/types/checkout';
import {
    Trophy, ArrowLeft,
    Loader2, Check,
    AlertCircle, ChevronRight
} from 'lucide-react';

export default function CheckoutPage() {
    const router = useRouter();
    const { bookingDraft, clearCart } = useCartStore();
    const { user } = useAuthStore();
    const { config } = useConfig();

    // Payment config from API
    const { config: paymentConfig, isLoading: paymentConfigLoading } = usePaymentConfig();

    // Midtrans hook
    const { isLoaded: midtransLoaded, error: midtransError, getCardToken } = useMidtrans(paymentConfig);

    // Get accent color from theme
    const accentColor = config?.theme?.accent_color || '#84CC16';
    const venueName = config?.venue?.name || siteConfig.name;

    // Customer form state
    const [formData, setFormData] = useState<CustomerFormData>({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        notes: ''
    });

    // Payment method state
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('qris');

    // Credit card form state
    const [cardData, setCardData] = useState<CardFormData>({
        number: '',
        expiry_month: '',
        expiry_year: '',
        cvv: ''
    });

    // Loading states
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Payment state
    const [showPaymentInstructions, setShowPaymentInstructions] = useState(false);
    const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
    const [bookingCode, setBookingCode] = useState('');

    // Determine if credit card is selected
    const isCreditCard = selectedPaymentMethod === 'credit_card';
    const isSandbox = paymentConfig?.environment === 'sandbox';

    // Effect to update form when user changes
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: user.name || prev.name,
                email: user.email || prev.email,
                phone: user.phone || prev.phone
            }));
        }
    }, [user]);

    // Handle payment complete - redirect to track page
    const handlePaymentComplete = useCallback(() => {
        clearCart();
        router.push(`/track?code=${bookingCode}`);
    }, [clearCart, router, bookingCode]);

    // No booking draft - redirect home
    if (!bookingDraft) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
                <Card className="w-full max-w-md bg-card border-border text-center">
                    <CardContent className="p-8">
                        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-foreground mb-2">Tidak Ada Booking</h2>
                        <p className="text-muted-foreground mb-6">
                            Keranjang Anda kosong. Silakan pilih lapangan dan slot waktu terlebih dahulu.
                        </p>
                        <Link href="/">
                            <Button
                                className="text-black"
                                style={{ backgroundColor: accentColor }}
                            >
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Kembali ke Beranda
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        try {
            // Validate form
            if (!formData.name || !formData.phone) {
                setError('Mohon lengkapi nama dan nomor telepon');
                setIsSubmitting(false);
                return;
            }

            // Get payment methods from selected option
            const selectedMethod = PAYMENT_METHODS.find(m => m.id === selectedPaymentMethod);
            const enabledPayments = selectedMethod?.methods || [];

            // Build base payload
            const payload: Record<string, unknown> = {
                field_id: bookingDraft.fieldId,
                date: bookingDraft.date,
                slots: bookingDraft.slots,
                customer_name: formData.name,
                customer_phone: formData.phone,
                customer_email: formData.email || '',
                notes: formData.notes || '',
                enabled_payments: enabledPayments
            };

            // Handle Credit Card Tokenization
            if (isCreditCard) {
                // Check for Midtrans errors first
                if (midtransError) {
                    setError(midtransError);
                    setIsSubmitting(false);
                    return;
                }

                if (!midtransLoaded) {
                    setError('Sistem pembayaran belum siap. Mohon tunggu sejenak atau refresh halaman.');
                    setIsSubmitting(false);
                    return;
                }

                if (!cardData.number || !cardData.cvv || !cardData.expiry_month || !cardData.expiry_year) {
                    setError('Mohon lengkapi data kartu kredit');
                    setIsSubmitting(false);
                    return;
                }

                try {
                    console.log('🔐 Tokenizing card with Midtrans...');
                    
                    // Tokenize card with Midtrans
                    const tokenResponse = await getCardToken({
                        number: cardData.number,
                        expiry_month: cardData.expiry_month,
                        expiry_year: cardData.expiry_year,
                        cvv: cardData.cvv
                    });

                    console.log('✅ Card token received:', tokenResponse.token_id);

                    // Add token to payload
                    payload.card_token = tokenResponse.token_id;

                    // IMPORTANT: Do NOT send raw card data
                    // payload.card_data = ... (removed)

                } catch (err: unknown) {
                    const error = err as { message?: string };
                    console.error('❌ Card tokenization failed:', error);
                    setError(`Gagal memproses kartu: ${error.message || 'Data kartu tidak valid'}`);
                    setIsSubmitting(false);
                    return;
                }
            }

            console.log('📤 Sending booking request:', {
                endpoint: '/sport/booking/',
                hasCardToken: !!payload.card_token,
                enabledPayments,
                payload: payload
            });

            // Create booking
            const response = await apiClient.post('/sport/booking/', payload);

            console.log('✅ Booking response:', response);
            console.log('📦 Response data structure:', {
                status: response.status,
                success: response.data.success,
                dataKeys: Object.keys(response.data.data || {}),
                fullData: response.data.data
            });

            if (response.data.success || response.status === 201) {
                const responseData = response.data.data;
                const booking_code = responseData.booking_code;
                
                // Extract payment data - check multiple locations
                let payment = responseData.payment || 
                             responseData.payment_data || 
                             responseData.midtrans_response ||
                             responseData.transaction;
                
                console.log('💳 Payment data:', payment);
                
                setBookingCode(booking_code);

                // Save payment data and show payment instructions
                if (payment && Object.keys(payment).length > 0) {
                    console.log('✅ Payment data found, showing instructions');
                    setPaymentData({
                        ...payment,
                        amount: bookingDraft.totalPrice,
                        booking_code: booking_code
                    });
                    setShowPaymentInstructions(true);
                } else {
                    console.warn('⚠️ No payment data in response, redirecting to track');
                    // No payment required or direct redirect
                    clearCart();
                    router.push(`/track?code=${booking_code}`);
                }
            } else {
                setError(response.data.message || 'Gagal membuat booking');
            }
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Terjadi kesalahan. Silakan coba lagi.');
        } finally {
            setIsSubmitting(false);
        }
    };

    // Show payment instructions page after booking is created
    if (showPaymentInstructions && paymentData && bookingCode) {
        return (
            <div className="min-h-screen bg-background">
                {/* Header */}
                <header className="bg-card border-b border-border sticky top-0 z-50">
                    <div className="container mx-auto px-4">
                        <div className="flex items-center justify-between h-16">
                            <Link href="/" className="flex items-center gap-2">
                                <div
                                    className="p-2 rounded-lg"
                                    style={{ backgroundColor: `${accentColor}10` }}
                                >
                                    <Trophy className="h-5 w-5" style={{ color: accentColor }} />
                                </div>
                                <span className="font-bold text-lg text-foreground">
                                    {venueName}
                                </span>
                            </Link>
                        </div>
                    </div>
                </header>

                <main className="container mx-auto px-4 py-8">
                    <div className="max-w-xl mx-auto">
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground text-center mb-2">
                            Selesaikan Pembayaran
                        </h1>
                        <p className="text-muted-foreground text-center mb-8">
                            Silakan selesaikan pembayaran dengan metode di bawah
                        </p>

                        <PaymentInstructions
                            paymentMethod={selectedPaymentMethod}
                            paymentData={paymentData}
                            bookingCode={bookingCode}
                            accentColor={accentColor}
                            onPaymentComplete={handlePaymentComplete}
                        />

                        <div className="text-center mt-6">
                            <Button
                                variant="outline"
                                onClick={() => router.push(`/track?code=${bookingCode}`)}
                            >
                                Lihat Detail Booking
                            </Button>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="bg-card border-b border-border sticky top-0 z-50">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="flex items-center gap-2">
                            <div
                                className="p-2 rounded-lg"
                                style={{ backgroundColor: `${accentColor}10` }}
                            >
                                <Trophy className="h-5 w-5" style={{ color: accentColor }} />
                            </div>
                            <span className="font-bold text-lg text-foreground">
                                {venueName}
                            </span>
                        </Link>
                        <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors text-sm">
                            <ArrowLeft className="h-4 w-4 inline mr-1" />
                            Batal
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                        Checkout
                    </h1>
                    <p className="text-muted-foreground mb-8">
                        Lengkapi data Anda dan pilih metode pembayaran
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Left Column - Forms */}
                            <div className="md:col-span-2 space-y-6">
                                {/* Customer Form */}
                                <CustomerForm
                                    formData={formData}
                                    onChange={setFormData}
                                    disabled={isSubmitting}
                                    accentColor={accentColor}
                                />

                                {/* Payment Method - Dynamic from API */}
                                {paymentConfigLoading ? (
                                    <Card className="bg-card border-border">
                                        <CardContent className="p-6 space-y-3">
                                            <Skeleton className="h-6 w-40" />
                                            <Skeleton className="h-16 w-full" />
                                            <Skeleton className="h-16 w-full" />
                                            <Skeleton className="h-16 w-full" />
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <PaymentMethodSelector
                                        selectedMethod={selectedPaymentMethod}
                                        onSelect={setSelectedPaymentMethod}
                                        enabledMethods={paymentConfig?.enabled_payment_methods}
                                        disabled={isSubmitting}
                                        accentColor={accentColor}
                                    />
                                )}

                                {/* Credit Card Form - Show when credit card is selected */}
                                {isCreditCard && (
                                    <>
                                        {midtransError && (
                                            <Alert variant="destructive">
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription>
                                                    {midtransError}
                                                    <br />
                                                    <span className="text-xs mt-1 block">
                                                        Silakan pilih metode pembayaran lain atau hubungi administrator.
                                                    </span>
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                        <CreditCardForm
                                            cardData={cardData}
                                            onChange={setCardData}
                                            disabled={isSubmitting || !!midtransError}
                                            isSandbox={isSandbox}
                                            accentColor={accentColor}
                                        />
                                    </>
                                )}

                                {/* Error Alert */}
                                {error && (
                                    <Alert variant="destructive">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>{error}</AlertDescription>
                                    </Alert>
                                )}
                            </div>

                            {/* Right Column - Summary */}
                            <div className="space-y-6">
                                <div className="sticky top-24 space-y-6">
                                    {/* Booking Summary */}
                                    <BookingSummary
                                        booking={bookingDraft}
                                        accentColor={accentColor}
                                    />

                                    {/* Submit Button */}
                                    <Button
                                        type="submit"
                                        disabled={isSubmitting || paymentConfigLoading || (isCreditCard && !!midtransError)}
                                        className="w-full text-black font-semibold h-12"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            <>
                                                <Check className="h-4 w-4 mr-2" />
                                                {isCreditCard ? 'Bayar Sekarang' : 'Lanjutkan ke Pembayaran'}
                                                <ChevronRight className="h-4 w-4 ml-2" />
                                            </>
                                        )}
                                    </Button>

                                    <p className="text-xs text-muted-foreground text-center">
                                        Dengan melanjutkan, Anda menyetujui Syarat & Ketentuan kami
                                    </p>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}

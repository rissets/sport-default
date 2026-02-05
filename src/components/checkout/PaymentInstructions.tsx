/**
 * Payment Instructions Component
 * Display payment instructions after booking is created
 * With automatic status polling and redirect on payment success
 */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PaymentData } from '@/types/checkout';
import { apiClient } from '@/lib/api';
import {
    Copy,
    ExternalLink,
    CheckCircle2,
    Clock,
    QrCode,
    Building2,
    Smartphone,
    ShoppingBag,
    Loader2,
    CreditCard,
    AlertCircle
} from 'lucide-react';

interface PaymentInstructionsProps {
    paymentMethod: string;
    paymentData: PaymentData;
    bookingCode: string;
    accentColor?: string;
    onPaymentComplete?: () => void;
}

export function PaymentInstructions({
    paymentMethod,
    paymentData,
    bookingCode,
    accentColor = '#84CC16',
    onPaymentComplete
}: PaymentInstructionsProps) {
    const router = useRouter();
    const [copied, setCopied] = useState<string | null>(null);
    const [isPolling, setIsPolling] = useState(true);
    const [isPaid, setIsPaid] = useState(false);

    // Log payment data for debugging
    useEffect(() => {
        console.log('💳 PaymentInstructions mounted with:', {
            paymentMethod,
            bookingCode,
            paymentDataKeys: Object.keys(paymentData),
            paymentData: paymentData
        });
    }, [paymentMethod, bookingCode, paymentData]);

    // Get backend URL for QR proxy
    const backendUrl = typeof window !== 'undefined'
        ? `${window.location.protocol}//${window.location.host.replace(':3000', ':8000')}`
        : '';

    // Polling for payment status - every 10 seconds, max 10 minutes
    useEffect(() => {
        if (!bookingCode || isPaid) return;

        let attemptCount = 0;
        const maxAttempts = 60;

        const checkPaymentStatus = async () => {
            attemptCount++;

            if (attemptCount > maxAttempts) {
                setIsPolling(false);
                return;
            }

            try {
                const res = await apiClient.get(`/payment/status/${bookingCode}/`);
                if (res.data.success && res.data.data.is_paid) {
                    setIsPaid(true);
                    setIsPolling(false);
                    setTimeout(() => {
                        if (onPaymentComplete) {
                            onPaymentComplete();
                        } else {
                            router.push(`/track?code=${bookingCode}`);
                        }
                    }, 1500);
                }
            } catch (error) {
                console.error("Polling error:", error);
            }
        };

        checkPaymentStatus();
        const interval = setInterval(checkPaymentStatus, 10000);
        return () => clearInterval(interval);
    }, [bookingCode, isPaid, onPaymentComplete, router]);

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(null), 2000);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    // Render common header with polling indicator
    const renderPaymentHeader = () => (
        <div className="text-center mb-6">
            <Badge variant="outline" className="mb-2">
                {isPolling ? (
                    <>
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Menunggu Pembayaran
                    </>
                ) : isPaid ? (
                    <>
                        <CheckCircle2 className="w-3 h-3 mr-1 text-green-500" />
                        Pembayaran Berhasil
                    </>
                ) : (
                    <>
                        <Clock className="w-3 h-3 mr-1" />
                        Menunggu Pembayaran
                    </>
                )}
            </Badge>
            <h2 className="text-xl font-bold" style={{ color: accentColor }}>
                {formatCurrency(paymentData.amount || 0)}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
                Kode Booking: {bookingCode}
            </p>
            {isPolling && (
                <p className="text-xs text-muted-foreground mt-2">
                    Status akan otomatis diperbarui setiap 10 detik
                </p>
            )}
        </div>
    );

    // Success overlay when payment is confirmed
    if (isPaid) {
        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardContent className="pt-6 text-center">
                    <CheckCircle2 className="h-16 w-16 mx-auto mb-4" style={{ color: accentColor }} />
                    <h3 className="text-xl font-bold mb-2 text-foreground">Pembayaran Berhasil!</h3>
                    <p className="text-muted-foreground">
                        Anda akan dialihkan ke halaman detail booking...
                    </p>
                    <Loader2 className="h-6 w-6 animate-spin mx-auto mt-4" style={{ color: accentColor }} />
                </CardContent>
            </Card>
        );
    }

    // QRIS Payment
    if (paymentMethod === 'qris' && paymentData.qr_url) {
        const qrImageUrl = backendUrl
            ? `${backendUrl}/api/v1/payment/qr-proxy/?url=${encodeURIComponent(paymentData.qr_url)}`
            : paymentData.qr_url;

        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 rounded-full w-fit mb-2" style={{ backgroundColor: `${accentColor}20` }}>
                        <QrCode className="h-6 w-6" style={{ color: accentColor }} />
                    </div>
                    <CardTitle className="text-foreground">Scan QRIS</CardTitle>
                    <CardDescription>Gunakan app e-wallet atau mobile banking</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderPaymentHeader()}

                    <div className="bg-white p-4 rounded-lg border flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={qrImageUrl}
                            alt="QRIS Payment Code"
                            className="max-w-[256px]"
                        />
                    </div>

                    <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Cara Pembayaran:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Buka aplikasi e-wallet atau mobile banking</li>
                            <li>Pilih menu Scan QR atau QRIS</li>
                            <li>Arahkan kamera ke QR code di atas</li>
                            <li>Konfirmasi pembayaran</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // GoPay Payment
    if (paymentMethod === 'gopay') {
        const qrImageUrl = paymentData.qr_url
            ? (backendUrl
                ? `${backendUrl}/api/v1/payment/qr-proxy/?url=${encodeURIComponent(paymentData.qr_url)}`
                : paymentData.qr_url)
            : null;

        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 bg-green-100 dark:bg-green-900/30 rounded-full w-fit mb-2">
                        <Smartphone className="h-6 w-6 text-green-600" />
                    </div>
                    <CardTitle className="text-foreground">Pembayaran GoPay</CardTitle>
                    <CardDescription>Bayar dengan aplikasi Gojek/GoPay</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderPaymentHeader()}

                    {paymentData.deeplink_url && (
                        <Button
                            className="w-full mb-4 bg-green-500 hover:bg-green-600 text-white"
                            onClick={() => window.open(paymentData.deeplink_url, '_blank')}
                        >
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Buka Aplikasi GoPay
                        </Button>
                    )}

                    {qrImageUrl && (
                        <>
                            <div className="relative my-4">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t border-border" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-card px-2 text-muted-foreground">
                                        atau scan QR code
                                    </span>
                                </div>
                            </div>
                            <div className="bg-white p-4 rounded-lg border flex items-center justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={qrImageUrl} alt="GoPay QR Code" width={200} height={200} />
                            </div>
                        </>
                    )}

                    <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Cara Pembayaran:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Klik tombol &quot;Buka Aplikasi GoPay&quot; di atas</li>
                            <li>Atau scan QR code dengan aplikasi Gojek</li>
                            <li>Konfirmasi pembayaran di aplikasi</li>
                            <li>Pembayaran akan otomatis terverifikasi</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // ShopeePay Payment
    if (paymentMethod === 'shopeepay') {
        const qrImageUrl = paymentData.qr_url
            ? (backendUrl
                ? `${backendUrl}/api/v1/payment/qr-proxy/?url=${encodeURIComponent(paymentData.qr_url)}`
                : paymentData.qr_url)
            : null;

        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full w-fit mb-2">
                        <Smartphone className="h-6 w-6 text-orange-600" />
                    </div>
                    <CardTitle className="text-foreground">Pembayaran ShopeePay</CardTitle>
                    <CardDescription>Bayar dengan aplikasi Shopee</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderPaymentHeader()}

                    {paymentData.deeplink_url && (
                        <Button
                            className="w-full mb-4 bg-orange-500 hover:bg-orange-600 text-white"
                            onClick={() => window.open(paymentData.deeplink_url, '_blank')}
                        >
                            <ExternalLink className="mr-2 h-4 w-4" />
                            Buka Aplikasi Shopee
                        </Button>
                    )}

                    {qrImageUrl && (
                        <div className="bg-white p-4 rounded-lg border flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={qrImageUrl} alt="ShopeePay QR Code" width={200} height={200} />
                        </div>
                    )}

                    <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Cara Pembayaran:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Klik tombol &quot;Buka Aplikasi Shopee&quot; di atas</li>
                            <li>Anda akan diarahkan ke aplikasi Shopee</li>
                            <li>Konfirmasi pembayaran dengan ShopeePay</li>
                            <li>Pembayaran akan otomatis terverifikasi</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Bank Transfer / Virtual Account
    if (paymentMethod === 'bank_transfer' && (paymentData.va_numbers || paymentData.permata_va_number)) {
        const vaInfo = paymentData.va_numbers?.[0] || {
            bank: 'Permata',
            va_number: paymentData.permata_va_number
        };

        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full w-fit mb-2">
                        <Building2 className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-foreground">Transfer Bank</CardTitle>
                    <CardDescription>Virtual Account {vaInfo.bank?.toUpperCase()}</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderPaymentHeader()}

                    <div className="bg-muted p-4 rounded-lg space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Bank</span>
                            <Badge>{vaInfo.bank?.toUpperCase()}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Nomor VA</span>
                            <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-foreground">{vaInfo.va_number}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => copyToClipboard(vaInfo.va_number || '', 'Nomor VA')}
                                >
                                    {copied === 'Nomor VA' ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Jumlah</span>
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-foreground">{formatCurrency(paymentData.amount || 0)}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => copyToClipboard(String(paymentData.amount || 0), 'Jumlah')}
                                >
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Cara Pembayaran:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Buka aplikasi mobile banking atau ATM</li>
                            <li>Pilih menu Transfer ke Virtual Account</li>
                            <li>Masukkan nomor VA di atas</li>
                            <li>Konfirmasi jumlah dan selesaikan pembayaran</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Retail (Indomaret, Alfamart)
    if (paymentMethod === 'retail' && paymentData.payment_code) {
        const store = (paymentData.store as string) || 'Indomaret';
        const isIndomaret = store.toLowerCase() === 'indomaret';
        const merchantId = (paymentData.merchant_id as string) || 'MIDTRANS';

        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full w-fit mb-2">
                        <ShoppingBag className="h-6 w-6 text-orange-600" />
                    </div>
                    <CardTitle className="text-foreground">Bayar di {store}</CardTitle>
                    <CardDescription>Tunjukkan kode pembayaran di kasir</CardDescription>
                </CardHeader>
                <CardContent>
                    {renderPaymentHeader()}

                    <div className="bg-muted p-4 rounded-lg space-y-4">
                        {isIndomaret && (
                            <div className="text-center border-b border-border pb-3">
                                <p className="text-sm text-muted-foreground mb-1">Merchant ID</p>
                                <div className="flex items-center justify-center gap-2">
                                    <span className="font-mono text-lg font-bold tracking-wider" style={{ color: accentColor }}>
                                        {merchantId}
                                    </span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => copyToClipboard(merchantId, 'Merchant ID')}
                                    >
                                        {copied === 'Merchant ID' ? (
                                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="text-center">
                            <p className="text-sm text-muted-foreground mb-2">Kode Pembayaran</p>
                            <div className="flex items-center justify-center gap-2">
                                <span className="font-mono text-2xl font-bold tracking-wider text-foreground">
                                    {paymentData.payment_code}
                                </span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => copyToClipboard(paymentData.payment_code || '', 'Kode Pembayaran')}
                                >
                                    {copied === 'Kode Pembayaran' ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <Copy className="h-4 w-4" />
                                    )}
                                </Button>
                            </div>
                        </div>

                        <div className="text-center border-t border-border pt-3">
                            <p className="text-sm text-muted-foreground mb-1">Jumlah Bayar</p>
                            <span className="font-bold text-lg text-foreground">{formatCurrency(paymentData.amount || 0)}</span>
                        </div>
                    </div>

                    <div className="mt-6 space-y-3 text-sm text-muted-foreground">
                        <p className="font-medium text-foreground">Cara Pembayaran di {store}:</p>
                        <ol className="list-decimal list-inside space-y-1">
                            <li>Kunjungi gerai {store} terdekat</li>
                            {isIndomaret ? (
                                <>
                                    <li>Sebutkan <strong>&quot;Bayar Midtrans&quot;</strong> kepada kasir</li>
                                    <li>Berikan <strong>Merchant ID: {merchantId}</strong></li>
                                    <li>Berikan kode pembayaran di atas</li>
                                </>
                            ) : (
                                <>
                                    <li>Sebutkan <strong>&quot;Bayar tagihan Midtrans&quot;</strong> kepada kasir</li>
                                    <li>Berikan kode pembayaran di atas</li>
                                </>
                            )}
                            <li>Bayar sesuai jumlah tagihan</li>
                            <li>Simpan struk sebagai bukti pembayaran</li>
                        </ol>
                    </div>
                </CardContent>
            </Card>
        );
    }

    // Credit Card - show waiting message with redirect link
    if (paymentMethod === 'credit_card') {
        return (
            <Card className="max-w-md mx-auto bg-card border-border">
                <CardHeader className="text-center">
                    <div className="mx-auto p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full w-fit mb-2">
                        <CreditCard className="h-6 w-6 text-purple-600" />
                    </div>
                    <CardTitle className="text-foreground">Pembayaran Kartu Kredit</CardTitle>
                    <CardDescription>Pembayaran sedang diproses</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                    {renderPaymentHeader()}

                    {paymentData.redirect_url ? (
                        <>
                            <Button
                                className="w-full mb-4"
                                style={{ backgroundColor: accentColor }}
                                onClick={() => window.open(paymentData.redirect_url, '_blank')}
                            >
                                <ExternalLink className="mr-2 h-4 w-4" />
                                Lanjutkan Pembayaran 3DS
                            </Button>
                            <p className="text-sm text-muted-foreground">
                                Jika halaman verifikasi tidak terbuka otomatis, klik tombol di atas.
                            </p>
                        </>
                    ) : (
                        <>
                            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4" style={{ color: accentColor }} />
                            <p className="text-muted-foreground">
                                Pembayaran kartu kredit Anda sedang diproses.
                                Anda akan menerima konfirmasi segera.
                            </p>
                        </>
                    )}
                </CardContent>
            </Card>
        );
    }

    // Fallback - show error or generic instructions
    console.warn('⚠️ No matching payment method or missing payment data:', {
        paymentMethod,
        availableData: Object.keys(paymentData)
    });

    return (
        <Card className="max-w-md mx-auto bg-card border-border">
            <CardContent className="pt-6 text-center">
                <div className="text-yellow-500 mb-4">
                    <AlertCircle className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-foreground">
                    Instruksi Pembayaran Tidak Lengkap
                </h3>
                <p className="text-muted-foreground mb-4">
                    Data pembayaran dari sistem tidak lengkap. 
                    Silakan cek detail booking Anda atau hubungi administrator.
                </p>
                <div className="bg-muted p-3 rounded-lg mb-4">
                    <p className="text-sm text-foreground">
                        Kode Booking: <span className="font-bold">{bookingCode}</span>
                    </p>
                    {paymentData.amount && (
                        <p className="text-sm text-foreground mt-1">
                            Total: <span className="font-bold">{formatCurrency(paymentData.amount)}</span>
                        </p>
                    )}
                </div>
                <Button
                    variant="outline"
                    onClick={() => router.push(`/track?code=${bookingCode}`)}
                    className="w-full"
                >
                    Lihat Detail Booking
                </Button>
                {paymentData && Object.keys(paymentData).length > 0 && (
                    <details className="mt-4 text-left">
                        <summary className="text-sm text-muted-foreground cursor-pointer">
                            Debug Info (untuk developer)
                        </summary>
                        <pre className="text-xs bg-muted p-2 rounded mt-2 overflow-auto">
                            {JSON.stringify(paymentData, null, 2)}
                        </pre>
                    </details>
                )}
            </CardContent>
        </Card>
    );
}

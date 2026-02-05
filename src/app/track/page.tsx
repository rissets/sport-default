'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useConfig } from '@/components/providers/ConfigProvider';
import { apiClient } from '@/lib/api';
import { formatPrice, formatDate } from '@/lib/utils';
import { siteConfig } from '@/lib/config';
import { BookingResult } from '@/types/sport';
import { QRCodeSVG } from 'qrcode.react';
import {
    Trophy, ArrowLeft, Search, Calendar, Clock,
    MapPin, User, Phone, Mail, Check, XCircle,
    Loader2, AlertCircle, Download, Share2,
    CreditCard, RefreshCw, PartyPopper, Copy
} from 'lucide-react';

function TrackPageContent() {
    const searchParams = useSearchParams();
    const { config } = useConfig();

    // Get accent color from theme
    const accentColor = config?.theme?.accent_color || '#84CC16';
    const venueName = config?.venue?.name || siteConfig.name;

    // Check if coming from payment success
    const codeFromUrl = searchParams.get('code');
    const isFromPayment = !!codeFromUrl;

    // Form state
    const [bookingCode, setBookingCode] = useState(codeFromUrl || '');
    const [phone, setPhone] = useState(searchParams.get('phone') || '');

    // Booking data
    const [booking, setBooking] = useState<BookingResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showSuccessBanner, setShowSuccessBanner] = useState(isFromPayment);
    const [copied, setCopied] = useState(false);

    // Fetch booking by code only (for post-payment redirect)
    const fetchBookingByCode = useCallback(async (code: string) => {
        setIsLoading(true);
        setError(null);
        try {
            // Try the detail endpoint first (doesn't require phone)
            const response = await apiClient.get(`/booking/detail/${code}/`);
            if (response.data.success) {
                setBooking(response.data.data);
            } else {
                setError(response.data.message || 'Booking not found');
            }
        } catch (err: unknown) {
            console.error(err);
            // Fallback: try the track endpoint without phone
            try {
                const fallbackResponse = await apiClient.get('/booking/track/', {
                    params: { code: code }
                });
                if (fallbackResponse.data.success) {
                    setBooking(fallbackResponse.data.data);
                } else {
                    setError('Booking not found');
                }
            } catch {
                setError('Unable to load booking details');
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Search with both code and phone
    const searchBooking = async (code: string, phoneNumber: string) => {
        if (!code) {
            setError('Please enter a booking code');
            return;
        }

        setIsLoading(true);
        setError(null);
        setBooking(null);

        try {
            // Use generic booking track endpoint
            const response = await apiClient.get('/booking/track/', {
                params: {
                    code,
                    phone: phoneNumber
                }
            });

            if (response.data.success) {
                setBooking(response.data.data);
            } else {
                setError(response.data.message || 'Booking not found');
            }
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string }, status?: number } };
            if (error.response?.status === 404) {
                setError('Booking not found. Please check your booking code and phone number.');
            } else {
                setError(error.response?.data?.message || 'Failed to find booking');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Auto-fetch if code is in URL (from payment redirect)
    useEffect(() => {
        if (codeFromUrl) {
            fetchBookingByCode(codeFromUrl);
        }
    }, [codeFromUrl, fetchBookingByCode]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        searchBooking(bookingCode, phone);
    };

    const handleCopyCode = () => {
        if (booking) {
            navigator.clipboard.writeText(booking.booking_code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status?.toUpperCase()) {
            case 'CONFIRMED':
            case 'PAID':
                return (
                    <Badge
                        className="text-black"
                        style={{ backgroundColor: accentColor }}
                    >
                        Confirmed
                    </Badge>
                );
            case 'PENDING':
                return <Badge className="bg-yellow-500 text-black">Pending Payment</Badge>;
            case 'CANCELLED':
                return <Badge variant="destructive">Cancelled</Badge>;
            case 'COMPLETED':
                return <Badge className="bg-blue-500 text-white">Completed</Badge>;
            default:
                return <Badge variant="outline">{status}</Badge>;
        }
    };

    const handleShare = async () => {
        if (!booking) return;

        const shareData = {
            title: `Booking ${booking.booking_code}`,
            text: `My booking at ${venueName} on ${formatDate(booking.date)}`,
            url: window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch {
                // User cancelled sharing
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
        }
    };

    const handleDownloadInvoice = () => {
        if (typeof window !== 'undefined' && booking) {
            const origin = window.location.origin.replace(':3000', ':8000');
            const url = `${origin}/api/v1/booking/invoice/${booking.booking_code}/`;
            window.open(url, '_blank');
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="bg-card border-b border-border">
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
                            Back to Home
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto">
                    {/* Success Banner for Post-Payment */}
                    {showSuccessBanner && booking && (
                        <Card className="mb-6 border-2" style={{ borderColor: accentColor, backgroundColor: `${accentColor}10` }}>
                            <CardContent className="p-6 text-center">
                                <PartyPopper className="h-12 w-12 mx-auto mb-3" style={{ color: accentColor }} />
                                <h2 className="text-xl font-bold text-foreground mb-2">
                                    Booking Confirmed!
                                </h2>
                                <p className="text-muted-foreground mb-4">
                                    Thank you for your booking. Your reservation has been confirmed.
                                </p>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setShowSuccessBanner(false)}
                                >
                                    Dismiss
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">
                        Track Your Booking
                    </h1>
                    <p className="text-muted-foreground text-center mb-8">
                        Enter your booking code and phone number to view your reservation
                    </p>

                    {/* Search Form */}
                    <Card className="bg-card border-border mb-8">
                        <CardContent className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="bookingCode">Booking Code</Label>
                                        <Input
                                            id="bookingCode"
                                            placeholder="e.g., SP-XXXXXX"
                                            value={bookingCode}
                                            onChange={(e) => setBookingCode(e.target.value.toUpperCase())}
                                            className="uppercase"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone Number</Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            placeholder="+62812xxxxxxx"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full text-black font-semibold"
                                    style={{ backgroundColor: accentColor }}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                            Searching...
                                        </>
                                    ) : (
                                        <>
                                            <Search className="h-4 w-4 mr-2" />
                                            Find Booking
                                        </>
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Error */}
                    {error && (
                        <Card className="bg-destructive/10 border-destructive/30 mb-8">
                            <CardContent className="p-6 text-center">
                                <XCircle className="h-10 w-10 text-destructive mx-auto mb-3" />
                                <p className="text-destructive font-medium">{error}</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Loading State */}
                    {isLoading && !booking && (
                        <Card className="bg-card border-border mb-8">
                            <CardContent className="p-8 text-center">
                                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" style={{ color: accentColor }} />
                                <p className="text-muted-foreground">Loading booking details...</p>
                            </CardContent>
                        </Card>
                    )}

                    {/* Booking Result */}
                    {booking && (
                        <div className="space-y-6">
                            {/* Status Card */}
                            <Card className="bg-card border-border overflow-hidden">
                                <div
                                    className="p-6 text-center border-b border-border"
                                    style={{ backgroundColor: `${accentColor}10` }}
                                >
                                    <div
                                        className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4"
                                        style={{ backgroundColor: `${accentColor}20` }}
                                    >
                                        {booking.status?.toUpperCase() === 'CONFIRMED' || booking.status?.toUpperCase() === 'PAID' ? (
                                            <Check className="h-8 w-8" style={{ color: accentColor }} />
                                        ) : booking.status?.toUpperCase() === 'CANCELLED' ? (
                                            <XCircle className="h-8 w-8 text-destructive" />
                                        ) : (
                                            <Clock className="h-8 w-8 text-yellow-500" />
                                        )}
                                    </div>
                                    <div className="flex items-center justify-center gap-2 mb-2">
                                        <h2 className="text-xl font-bold text-foreground">
                                            {booking.booking_code}
                                        </h2>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={handleCopyCode}
                                            className="h-8 w-8"
                                        >
                                            {copied ? (
                                                <Check className="h-4 w-4 text-green-500" />
                                            ) : (
                                                <Copy className="h-4 w-4" />
                                            )}
                                        </Button>
                                    </div>
                                    {getStatusBadge(booking.status)}
                                </div>

                                <CardContent className="p-6 space-y-4">
                                    {/* QR Code */}
                                    {(booking.status?.toUpperCase() === 'CONFIRMED' || booking.status?.toUpperCase() === 'PAID') && (
                                        <div className="flex justify-center mb-6">
                                            <div className="p-4 bg-white rounded-xl shadow-sm">
                                                <QRCodeSVG
                                                    value={booking.booking_code}
                                                    size={150}
                                                    level="H"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Booking Details */}
                                    <div className="grid gap-4">
                                        <div className="flex items-start gap-3">
                                            <Calendar className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Date</p>
                                                <p className="font-medium text-foreground">{formatDate(booking.date)}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Clock className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Time</p>
                                                <p className="font-medium text-foreground">
                                                    {booking.start_time} - {booking.end_time}
                                                </p>
                                            </div>
                                        </div>

                                        {booking.field?.name && (
                                            <div className="flex items-start gap-3">
                                                <MapPin className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Field</p>
                                                    <p className="font-medium text-foreground">{booking.field.name}</p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start gap-3">
                                            <User className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Customer</p>
                                                <p className="font-medium text-foreground">{booking.customer_name}</p>
                                            </div>
                                        </div>

                                        {booking.customer_phone && (
                                            <div className="flex items-start gap-3">
                                                <Phone className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Phone</p>
                                                    <p className="font-medium text-foreground">{booking.customer_phone}</p>
                                                </div>
                                            </div>
                                        )}

                                        {booking.customer_email && (
                                            <div className="flex items-start gap-3">
                                                <Mail className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Email</p>
                                                    <p className="font-medium text-foreground">{booking.customer_email}</p>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex items-start gap-3">
                                            <CreditCard className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                            <div>
                                                <p className="text-sm text-muted-foreground">Total</p>
                                                <p className="font-bold text-lg" style={{ color: accentColor }}>
                                                    {formatPrice(booking.total_price)}
                                                </p>
                                            </div>
                                        </div>

                                        {booking.payment && (
                                            <div className="flex items-start gap-3">
                                                <CreditCard className="h-5 w-5 mt-0.5" style={{ color: accentColor }} />
                                                <div>
                                                    <p className="text-sm text-muted-foreground">Payment Method</p>
                                                    <p className="font-medium text-foreground">
                                                        {booking.payment.payment_method?.toUpperCase().replace('_', ' ')}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3 pt-4 border-t border-border">
                                        <Button
                                            variant="outline"
                                            onClick={handleShare}
                                            className="flex-1"
                                        >
                                            <Share2 className="h-4 w-4 mr-2" />
                                            Share
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => fetchBookingByCode(booking.booking_code)}
                                            className="flex-1"
                                        >
                                            <RefreshCw className="h-4 w-4 mr-2" />
                                            Refresh
                                        </Button>
                                        {(booking.status?.toUpperCase() === 'CONFIRMED' || booking.status?.toUpperCase() === 'PAID') && (
                                            <Button
                                                variant="outline"
                                                onClick={handleDownloadInvoice}
                                                className="flex-1"
                                            >
                                                <Download className="h-4 w-4 mr-2" />
                                                Invoice
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Check-in Status */}
                            {booking.checked_in && (
                                <Card style={{ backgroundColor: `${accentColor}10`, borderColor: `${accentColor}30` }}>
                                    <CardContent className="p-4 flex items-center gap-3">
                                        <Check className="h-5 w-5" style={{ color: accentColor }} />
                                        <div>
                                            <p className="font-medium text-foreground">Checked In</p>
                                            <p className="text-sm text-muted-foreground">
                                                {booking.checked_in_at ? `at ${booking.checked_in_at}` : 'Successfully checked in'}
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Notes */}
                            {booking.notes && (
                                <Card className="bg-card border-border">
                                    <CardContent className="p-4">
                                        <p className="text-sm text-muted-foreground mb-1">Notes</p>
                                        <p className="text-foreground">{booking.notes}</p>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function TrackPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-lime-500" />
            </div>
        }>
            <TrackPageContent />
        </Suspense>
    );
}

/**
 * Booking Summary Component
 * Displays the booking details in checkout (Sport-specific)
 */
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin } from 'lucide-react';
import { BookingDraft } from '@/store/cartStore';
import { formatPrice, formatDate } from '@/lib/utils';

interface BookingSummaryProps {
    booking: BookingDraft;
    accentColor?: string;
}

export function BookingSummary({ booking, accentColor = '#84CC16' }: BookingSummaryProps) {
    return (
        <Card className="bg-card border-border">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span className="text-foreground">Ringkasan Booking</span>
                    <Badge
                        variant="outline"
                        className="capitalize"
                        style={{ borderColor: accentColor, color: accentColor }}
                    >
                        Sport
                    </Badge>
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Field Name */}
                {booking.fieldName && (
                    <div className="p-4 bg-muted/50 rounded-lg">
                        <h3 className="font-semibold text-foreground text-lg mb-3">
                            {booking.fieldName}
                        </h3>

                        <div className="space-y-2 text-sm">
                            {/* Date */}
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" style={{ color: accentColor }} />
                                <span className="font-medium text-foreground">
                                    {formatDate(booking.date)}
                                </span>
                            </div>

                            {/* Time Slots */}
                            {booking.slots && booking.slots.length > 0 && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Clock className="h-4 w-4" style={{ color: accentColor }} />
                                    <span className="font-medium text-foreground">
                                        {Array.isArray(booking.slots)
                                            ? booking.slots.join(', ')
                                            : String(booking.slots)
                                        }
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Price Breakdown */}
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            {Array.isArray(booking.slots)
                                ? `${booking.slots.length} slot × ${formatPrice(booking.price || booking.totalPrice / (booking.slots.length || 1))}`
                                : '1 slot'
                            }
                        </span>
                        <span className="text-foreground">
                            {formatPrice(booking.totalPrice)}
                        </span>
                    </div>
                </div>

                {/* Total */}
                <div className="border-t border-border pt-4">
                    <div className="flex justify-between">
                        <span className="font-semibold text-foreground">Total</span>
                        <span className="font-bold text-lg" style={{ color: accentColor }}>
                            {formatPrice(booking.totalPrice)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

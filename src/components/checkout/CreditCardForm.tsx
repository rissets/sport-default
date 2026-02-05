/**
 * Credit Card Form Component
 * Secure credit card input with test card hints for sandbox
 */
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CreditCard } from 'lucide-react';

export interface CardFormData {
    number: string;
    expiry_month: string;
    expiry_year: string;
    cvv: string;
}

interface CreditCardFormProps {
    cardData: CardFormData;
    onChange: (data: CardFormData) => void;
    disabled?: boolean;
    isSandbox?: boolean;
    accentColor?: string;
}

export function CreditCardForm({
    cardData,
    onChange,
    disabled,
    isSandbox = true,
    accentColor = '#84CC16'
}: CreditCardFormProps) {
    const handleChange = (field: keyof CardFormData, value: string) => {
        // Format card number with spaces
        if (field === 'number') {
            value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
        }
        // Limit expiry fields
        if (field === 'expiry_month') {
            value = value.slice(0, 2);
        }
        if (field === 'expiry_year') {
            value = value.slice(0, 4);
        }
        if (field === 'cvv') {
            value = value.slice(0, 4);
        }

        onChange({ ...cardData, [field]: value });
    };

    return (
        <Card className="bg-card border-border border-dashed">
            <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-foreground">
                    <CreditCard className="h-5 w-5" style={{ color: accentColor }} />
                    Data Kartu
                </CardTitle>
                <CardDescription>Masukkan detail kartu kredit/debit Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="card_number">Nomor Kartu</Label>
                    <Input
                        id="card_number"
                        placeholder="1234 5678 9012 3456"
                        value={cardData.number}
                        onChange={(e) => handleChange('number', e.target.value)}
                        disabled={disabled}
                        maxLength={19}
                        className="font-mono"
                    />
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2">
                        <Label htmlFor="expiry_month">Bulan</Label>
                        <Input
                            id="expiry_month"
                            placeholder="MM"
                            value={cardData.expiry_month}
                            onChange={(e) => handleChange('expiry_month', e.target.value.replace(/\D/g, ''))}
                            disabled={disabled}
                            maxLength={2}
                            className="font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="expiry_year">Tahun</Label>
                        <Input
                            id="expiry_year"
                            placeholder="YYYY"
                            value={cardData.expiry_year}
                            onChange={(e) => handleChange('expiry_year', e.target.value.replace(/\D/g, ''))}
                            disabled={disabled}
                            maxLength={4}
                            className="font-mono"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                            id="cvv"
                            type="password"
                            placeholder="123"
                            value={cardData.cvv}
                            onChange={(e) => handleChange('cvv', e.target.value.replace(/\D/g, ''))}
                            disabled={disabled}
                            maxLength={4}
                            className="font-mono"
                        />
                    </div>
                </div>

                {/* Sandbox test card hints */}
                {isSandbox && (
                    <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                        <div className="flex gap-2 text-sm text-amber-800 dark:text-amber-200">
                            <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="font-medium">Mode Sandbox</p>
                                <p className="text-xs mt-1 opacity-80">
                                    Success: 4811 1111 1111 1114<br />
                                    Exp: 01/2030, CVV: 123
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

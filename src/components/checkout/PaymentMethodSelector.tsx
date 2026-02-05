/**
 * Payment Method Selector Component
 * Displays available payment methods based on tenant config
 */
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PaymentMethod } from '@/types/checkout';
import { QrCode, Smartphone, Building2, CreditCard, ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils';

// Default payment methods - synced with backend PaymentConfig choices
export const PAYMENT_METHODS: PaymentMethod[] = [
    {
        id: 'qris',
        label: 'QRIS',
        icon: QrCode,
        description: 'Scan & bayar dengan app apapun',
        methods: ['qris'],
        integrated: true
    },
    {
        id: 'gopay',
        label: 'GoPay',
        icon: Smartphone,
        description: 'Bayar dengan GoPay',
        methods: ['gopay'],
        integrated: true
    },
    {
        id: 'shopeepay',
        label: 'ShopeePay',
        icon: Smartphone,
        description: 'Bayar dengan ShopeePay',
        methods: ['shopeepay'],
        integrated: true
    },
    {
        id: 'bank_transfer',
        label: 'Transfer Bank',
        icon: Building2,
        description: 'BCA, BNI, BRI, Mandiri VA',
        methods: ['bca_va', 'bni_va', 'bri_va', 'permata_va', 'bank_transfer'],
        integrated: true
    },
    {
        id: 'credit_card',
        label: 'Kartu Kredit',
        icon: CreditCard,
        description: 'Visa, Mastercard, JCB',
        methods: ['credit_card'],
        integrated: true
    },
    {
        id: 'retail',
        label: 'Gerai Retail',
        icon: ShoppingBag,
        description: 'Indomaret, Alfamart',
        methods: ['indomaret', 'alfamart', 'retail'],
        integrated: true
    },
];

interface PaymentMethodSelectorProps {
    selectedMethod: string;
    onSelect: (methodId: string) => void;
    enabledMethods?: string[];
    disabled?: boolean;
    accentColor?: string;
}

export function PaymentMethodSelector({
    selectedMethod,
    onSelect,
    enabledMethods,
    disabled,
    accentColor = '#84CC16'
}: PaymentMethodSelectorProps) {
    // Filter methods based on enabled list (if provided)
    const availableMethods = enabledMethods
        ? PAYMENT_METHODS.filter(m => m.methods.some(method => enabledMethods.includes(method)))
        : PAYMENT_METHODS;

    return (
        <Card className="bg-card border-border">
            <CardHeader>
                <CardTitle>Metode Pembayaran</CardTitle>
                <CardDescription>Pilih cara pembayaran yang Anda inginkan</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid gap-3">
                    {availableMethods.map((method) => {
                        const Icon = method.icon;
                        const isSelected = selectedMethod === method.id;

                        return (
                            <button
                                key={method.id}
                                type="button"
                                onClick={() => onSelect(method.id)}
                                disabled={disabled}
                                className={cn(
                                    "flex items-center gap-4 p-4 rounded-lg border text-left transition-all",
                                    "hover:bg-muted/30",
                                    isSelected
                                        ? "bg-opacity-5 ring-1"
                                        : "border-border",
                                    disabled && "opacity-50 cursor-not-allowed"
                                )}
                                style={{
                                    borderColor: isSelected ? accentColor : undefined,
                                    backgroundColor: isSelected ? `${accentColor}10` : undefined,
                                }}
                            >
                                <div
                                    className={cn(
                                        "p-2 rounded-full",
                                        isSelected ? "text-black" : "bg-muted"
                                    )}
                                    style={{
                                        backgroundColor: isSelected ? accentColor : undefined
                                    }}
                                >
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium text-foreground">{method.label}</div>
                                    <div className="text-sm text-muted-foreground">
                                        {method.description}
                                    </div>
                                </div>
                                <div
                                    className={cn(
                                        "w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center",
                                        !isSelected && "border-muted-foreground/30"
                                    )}
                                    style={{
                                        borderColor: isSelected ? accentColor : undefined,
                                        backgroundColor: isSelected ? accentColor : undefined
                                    }}
                                >
                                    {isSelected && (
                                        <div className="w-2 h-2 rounded-full bg-white" />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

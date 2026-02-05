/**
 * Customer Form Component
 * Collects customer information for booking
 */
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { User, Mail, Phone, MessageSquare } from 'lucide-react';

export interface CustomerFormData {
    name: string;
    phone: string;
    email: string;
    notes: string;
}

interface CustomerFormProps {
    formData: CustomerFormData;
    onChange: (data: CustomerFormData) => void;
    disabled?: boolean;
    accentColor?: string;
}

export function CustomerForm({
    formData,
    onChange,
    disabled,
    accentColor = '#84CC16'
}: CustomerFormProps) {
    const handleChange = (field: keyof CustomerFormData, value: string) => {
        onChange({ ...formData, [field]: value });
    };

    return (
        <Card className="bg-card border-border">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-foreground">
                    <User className="h-5 w-5" style={{ color: accentColor }} />
                    Data Pemesan
                </CardTitle>
                <CardDescription>Masukkan informasi kontak Anda</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Nama Lengkap *</Label>
                    <Input
                        id="name"
                        placeholder="Masukkan nama lengkap"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        disabled={disabled}
                        required
                    />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email *</Label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="email"
                                type="email"
                                placeholder="email@example.com"
                                value={formData.email}
                                onChange={(e) => handleChange('email', e.target.value)}
                                disabled={disabled}
                                required
                                className="pl-10"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone">Nomor WhatsApp *</Label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="phone"
                                type="tel"
                                placeholder="08xxxxxxxxxx"
                                value={formData.phone}
                                onChange={(e) => handleChange('phone', e.target.value)}
                                disabled={disabled}
                                required
                                className="pl-10"
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="notes">Catatan (opsional)</Label>
                    <Textarea
                        id="notes"
                        placeholder="Catatan tambahan untuk booking..."
                        value={formData.notes}
                        onChange={(e) => handleChange('notes', e.target.value)}
                        disabled={disabled}
                        rows={3}
                    />
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * Checkout Types
 */

export interface BookingDraft {
    type: 'SPORT';
    fieldId?: string;
    fieldName?: string;
    date: string;
    slots?: { time: string; formattedTime: string; price: number }[];
    totalPrice: number;
}

export interface PaymentMethod {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    description: string;
    methods: string[];
    integrated: boolean;
}

export interface PaymentData {
    // Common fields
    booking_code?: string;
    amount?: number;
    transaction_id?: string;
    order_id?: string;
    midtrans_order_id?: string;
    payment_type?: string;
    transaction_status?: string;
    transaction_time?: string;
    expires_at?: string;
    expiry_time?: string;
    
    // Snap API
    snap_token?: string;
    redirect_url?: string;
    
    // QRIS
    qr_url?: string;
    qr_string?: string;
    
    // E-Money (GoPay, ShopeePay, etc)
    deeplink_url?: string;
    actions?: Array<{ name: string; method: string; url: string }>;
    
    // Virtual Account
    va_numbers?: Array<{ bank: string; va_number: string }>;
    va_number?: string;
    permata_va_number?: string;
    bill_key?: string;
    biller_code?: string;
    
    // Over the Counter (Indomaret, Alfamart)
    payment_code?: string;
    store?: string;
    merchant_id?: string;
    
    // Credit Card
    masked_card?: string;
    bank?: string;
    card_type?: string;
    
    // Status
    status_code?: string;
    status_message?: string;
    
    // Fraud detection
    fraud_status?: string;
    
    // Allow any additional fields from Midtrans
    [key: string]: unknown;
}

export interface CustomerFormData {
    name: string;
    phone: string;
    email: string;
    notes: string;
}

export interface PaymentConfig {
    client_key: string;
    environment: 'sandbox' | 'production';
    enabled_payment_methods: string[];
    invoicing_enabled: boolean;
    is_configured: boolean;
}

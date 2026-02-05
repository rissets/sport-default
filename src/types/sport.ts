/**
 * Sport Types
 */

export interface SportField {
    id: string;
    name: string;
    category: string;
    category_display?: string;
    surface_type?: string;
    surface_display?: string;
    base_price_per_hour: number;
    is_indoor?: boolean;
    capacity?: number;
    description?: string;
    facilities?: string[];
    images?: string[];
    cover_image?: string;
}

export interface TimeSlot {
    start_time: string;
    end_time: string;
    price: number;
    status: 'AVAILABLE' | 'BOOKED' | 'LOCKED';
}

export interface BookingResult {
    booking_code: string;
    status: string;
    customer_name: string;
    customer_phone?: string;
    customer_email?: string;
    field?: { name: string };
    date: string;
    start_time: string;
    end_time: string;
    total_price: number;
    payment?: {
        status: string;
        payment_method: string;
    };
    checked_in?: boolean;
    checked_in_at?: string;
    notes?: string;
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Sport Booking Draft
 * Simplified cart for sport-only bookings
 */
export interface BookingDraft {
    date: string;
    fieldId: string;
    fieldName: string;
    slots: string[]; // times ["10:00", "11:00"]
    price: number;
    totalPrice: number;
}

interface CartState {
    bookingDraft: BookingDraft | null;
    setBookingDraft: (draft: BookingDraft) => void;
    clearCart: () => void;
}

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            bookingDraft: null,
            setBookingDraft: (draft) => set({ bookingDraft: draft }),
            clearCart: () => set({ bookingDraft: null }),
        }),
        {
            name: 'sport-cart-storage',
        }
    )
);

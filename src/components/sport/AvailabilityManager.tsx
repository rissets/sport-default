'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { format, addDays } from 'date-fns';
import { TimeSlot } from '@/types/sport';
import { Loader2, RefreshCw } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils';

interface AvailabilityManagerProps {
    fieldId: string;
    fieldName: string;
}

export function AvailabilityManager({ fieldId, fieldName }: AvailabilityManagerProps) {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [selectedSlots, setSelectedSlots] = useState<TimeSlot[]>([]);

    const router = useRouter();
    const setBookingDraft = useCartStore((state) => state.setBookingDraft);

    const formattedDate = date ? format(date, 'yyyy-MM-dd') : '';

    const { data: slots, isLoading, refetch } = useQuery({
        queryKey: ['sportAvailability', fieldId, formattedDate],
        queryFn: async () => {
            if (!fieldId || !formattedDate) return null;
            const response = await apiClient.get(`/sport/availability/`, {
                params: { field_id: fieldId, date: formattedDate }
            });
            return response.data.data as TimeSlot[];
        },
        enabled: !!fieldId && !!date,
    });

    const toggleSlot = (slot: TimeSlot) => {
        setSelectedSlots(prev => {
            const exists = prev.find(s => s.start_time === slot.start_time);
            if (exists) {
                return prev.filter(s => s.start_time !== slot.start_time);
            } else {
                return [...prev, slot];
            }
        });
    };

    const handleBookNow = () => {
        if (!date || selectedSlots.length === 0) return;

        const totalPrice = selectedSlots.reduce((sum, slot) => sum + Number(slot.price), 0);

        setBookingDraft({
            date: format(date, 'yyyy-MM-dd'),
            fieldId,
            fieldName,
            slots: selectedSlots.map(s => s.start_time).sort(),
            price: totalPrice,
            totalPrice,
        });

        router.push('/checkout');
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Calendar Section */}
            <div className="space-y-4">
                <h3 className="text-xl font-semibold flex items-center gap-2 text-foreground">
                    <span className="w-1 h-6 bg-lime-500 rounded-full"></span>
                    Select Date
                </h3>
                <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group bg-card/50 border-border">
                    <CardContent className="p-4">
                        <Calendar
                            mode="single"
                            selected={date}
                            onSelect={(d) => { setDate(d); setSelectedSlots([]); }}
                            className="rounded-lg w-full text-foreground [--cell-size:2.5rem]"
                            disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                            classNames={{
                                months: "flex flex-col",
                                month: "space-y-4",
                                month_caption: "flex justify-center pt-1 relative items-center mb-2",
                                caption_label: "text-sm font-medium text-foreground",
                                nav: "flex items-center justify-between absolute inset-x-0 top-0",
                                button_previous: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-foreground",
                                button_next: "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100 text-foreground",
                                table: "w-full border-collapse",
                                weekdays: "flex",
                                weekday: "text-muted-foreground rounded-md w-10 font-normal text-[0.8rem] flex-1 text-center",
                                week: "flex w-full mt-2",
                                day: "relative p-0 text-center text-sm flex-1 flex items-center justify-center",
                                outside: "text-muted-foreground opacity-50",
                                disabled: "text-muted-foreground opacity-50",
                                hidden: "invisible",
                                today: "bg-lime-500/20 text-lime-400 rounded-md",
                            }}
                            components={{
                                DayButton: ({ day, modifiers, ...props }) => (
                                    <button
                                        {...props}
                                        className={`
                                            h-10 w-10 p-0 font-normal rounded-full transition-all duration-200
                                            hover:bg-lime-500/20 hover:text-lime-400
                                            focus:outline-none focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:ring-offset-background
                                            ${modifiers.selected
                                                ? 'bg-lime-500 text-black font-bold hover:bg-lime-400 hover:text-black shadow-md'
                                                : 'text-foreground'
                                            }
                                            ${modifiers.today && !modifiers.selected
                                                ? 'bg-lime-500/20 text-lime-400'
                                                : ''
                                            }
                                            ${modifiers.disabled
                                                ? 'text-muted-foreground opacity-50 pointer-events-none'
                                                : ''
                                            }
                                            ${modifiers.outside
                                                ? 'text-muted-foreground opacity-50'
                                                : ''
                                            }
                                        `}
                                    >
                                        {day.date.getDate()}
                                    </button>
                                ),
                            }}
                        />
                    </CardContent>
                </Card>
            </div>

            {/* Slots Section */}
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-xl font-semibold flex items-center gap-2 mb-2 text-foreground">
                            <span className="w-1 h-6 bg-lime-500 rounded-full"></span>
                            Available Slots
                        </h3>
                        <p className="text-muted-foreground text-sm">
                            {date ? format(date, 'EEEE, d MMMM yyyy') : 'Please select a date first'}
                        </p>
                    </div>
                    {/* Refresh Button */}
                    <Button
                        onClick={() => {
                            refetch();
                            setSelectedSlots([]);
                        }}
                        variant="outline"
                        size="sm"
                        disabled={isLoading || !date}
                        className="gap-2 border-border bg-zinc-800 text-white hover:bg-zinc-700"
                    >
                        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-card/50 rounded-xl border-2 border-dashed border-border">
                        <Loader2 className="h-10 w-10 animate-spin text-lime-500 mb-3" />
                        <p className="text-sm text-muted-foreground font-medium">Checking availability...</p>
                    </div>
                ) : !date ? (
                    <div className="text-center p-12 bg-card/50 rounded-xl border-2 border-dashed border-border">
                        <p className="text-muted-foreground">Pick a date to see available courts</p>
                    </div>
                ) : slots && slots.length === 0 ? (
                    <div className="text-center p-12 bg-red-900/10 rounded-xl border border-red-900/30 text-red-500">
                        <p className="font-medium">Fully Booked!</p>
                        <p className="text-sm mt-1">Please try another date or field.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                            {slots?.map((slot) => {
                                const isSelected = selectedSlots.some(s => s.start_time === slot.start_time);
                                const isLocked = slot.status === 'LOCKED' || slot.status === 'BOOKED';

                                return (
                                    <button
                                        key={slot.start_time}
                                        onClick={() => !isLocked && toggleSlot(slot)}
                                        disabled={isLocked}
                                        className={`
                                            relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200
                                            ${isLocked
                                                ? 'bg-muted text-muted-foreground border-border cursor-not-allowed opacity-60'
                                                : isSelected
                                                    ? 'bg-lime-500 text-black border-lime-500 shadow-lg shadow-lime-500/20 scale-105 ring-2 ring-lime-500/30'
                                                    : 'bg-card hover:border-lime-500/50 hover:bg-lime-500/10 border-border text-foreground hover:text-lime-400'
                                            }
                                        `}
                                    >
                                        <span className="font-bold text-lg">{slot.start_time}</span>
                                        <span className={`text-[10px] uppercase tracking-wider mt-1 font-semibold ${isLocked
                                            ? 'text-muted-foreground'
                                            : isSelected
                                                ? 'text-black/70'
                                                : 'text-muted-foreground'
                                            }`}>
                                            {isLocked ? 'BOOKED' : formatPrice(slot.price)}
                                        </span>
                                        {isSelected && !isLocked && (
                                            <div className="absolute -top-2 -right-2 bg-black text-lime-500 rounded-full p-0.5 shadow-md border border-lime-500">
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                        )}
                                        {isLocked && (
                                            <div className="absolute -top-1 -right-1 bg-muted-foreground/20 text-muted-foreground rounded-full p-0.5">
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Summary & Action */}
                        <div className={`
                            transform transition-all duration-300 ease-in-out
                            ${selectedSlots.length > 0 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'}
                         `}>
                            <Card className="bg-card border-0 shadow-xl overflow-hidden relative">
                                {/* Decorative background pattern */}
                                <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-lime-500/10 rounded-full blur-2xl"></div>
                                <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 bg-lime-500/5 rounded-full blur-2xl"></div>

                                <CardContent className="p-4 sm:p-6 relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-muted-foreground text-sm font-medium mb-1">Total Payment</p>
                                        <div className="flex flex-wrap items-baseline gap-2">
                                            <h4 className="text-2xl sm:text-3xl font-bold font-mono text-foreground">
                                                {formatPrice(Number(selectedSlots.reduce((sum, s) => sum + s.price, 0)))}
                                            </h4>
                                            <span className="text-xs text-lime-500 bg-lime-500/10 px-2 py-1 rounded-full border border-lime-500/20 font-semibold whitespace-nowrap">
                                                {selectedSlots.length} Slots
                                            </span>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={handleBookNow}
                                        size="lg"
                                        className="w-full sm:w-auto bg-lime-500 hover:bg-lime-400 text-black font-bold px-6 sm:px-8 h-12 rounded-xl shadow-lg shadow-lime-500/20 transition-all hover:scale-105 active:scale-95 border-0"
                                    >
                                        Book Now
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

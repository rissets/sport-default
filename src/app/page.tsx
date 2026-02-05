'use client';

import { useState, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { Header } from '@/components/base/Header';
import { Footer } from '@/components/base/Footer';
import { GallerySection } from '@/components/base/GallerySection';
import { AvailabilityManager } from '@/components/sport/AvailabilityManager';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useConfig } from '@/components/providers/ConfigProvider';
import { siteConfig } from '@/lib/config';
import { formatPrice } from '@/lib/utils';
import { DynamicIcon } from '@/lib/icons';
import { SportField } from '@/types/sport';
import {
    ChevronRight,
    Trophy,
    Play,
    Calendar,
    MapPin,
    Phone,
    Clock,
    ArrowLeft
} from 'lucide-react';

export default function HomePage() {
    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [showBooking, setShowBooking] = useState(false);
    const bookingRef = useRef<HTMLDivElement>(null);

    // Get config from API
    const { config, isLoading: configLoading } = useConfig();

    // Get venue details - from API or fallback to static config
    const venue = useMemo(() => ({
        name: config?.venue?.name || siteConfig.name,
        tagline: config?.venue?.tagline || siteConfig.tagline,
        description: config?.venue?.description || siteConfig.description,
        address: config?.venue?.address || siteConfig.address,
        phone: config?.venue?.phone || siteConfig.phone,
        email: config?.venue?.email || siteConfig.email,
        cover_image: config?.venue?.cover_image || null,
        open_hours: config?.venue?.open_hours || siteConfig.openHours,
    }), [config]);

    // Get accent color from theme
    const accentColor = config?.theme?.accent_color || '#84CC16';

    // Get facilities - from API or fallback
    const facilities = useMemo(() => {
        if (config?.landing?.generated_content?.facilities && config.landing.generated_content.facilities.length > 0) {
            return config.landing.generated_content.facilities;
        }
        return siteConfig.facilities;
    }, [config]);

    // Get gallery images from API
    const galleryImages = useMemo(() => {
        if (config?.gallery && config.gallery.length > 0) {
            return config.gallery.map(img => ({ url: img.url, caption: img.caption || '' }));
        }
        if (config?.venue?.cover_image) {
            return [{ url: config.venue.cover_image, caption: 'Main View' }];
        }
        return [];
    }, [config]);

    // Get stats from landing config
    const stats = useMemo(() => {
        if (config?.landing?.stats_enabled && config.landing.stats?.length > 0) {
            return config.landing.stats;
        }
        return [
            { icon: 'layout-grid', value: '5+', label: 'Fields' },
            { icon: 'star', value: '4.8', label: 'Rating' },
            { icon: 'calendar-check', value: '1250+', label: 'Bookings' },
            { icon: 'trophy', value: '50+', label: 'Events' },
        ];
    }, [config]);

    // Get hero config
    const heroConfig = config?.landing?.hero || {};
    const ctaConfig = config?.landing?.cta;

    // Fetch Fields
    const { data: fields, isLoading: fieldsLoading } = useQuery({
        queryKey: ['sportFields'],
        queryFn: async () => {
            const response = await apiClient.get('/sport/fields/');
            return response.data.data as SportField[];
        },
    });

    // Handle booking
    const handleBookField = (fieldId: string) => {
        setSelectedFieldId(fieldId);
        setShowBooking(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const scrollToBooking = () => {
        bookingRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Show booking view
    if (showBooking && selectedFieldId) {
        const selectedField = fields?.find(f => f.id === selectedFieldId);
        return (
            <div className="min-h-screen bg-background">
                <Header />

                <div className="pt-24 pb-12">
                    <div className="container mx-auto px-4">
                        <Button
                            variant="ghost"
                            onClick={() => setShowBooking(false)}
                            className="mb-6 text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to All Fields
                        </Button>

                        <div className="mb-8">
                            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                                Book {selectedField?.name || 'Field'}
                            </h1>
                            <p className="text-muted-foreground">
                                Select your preferred date and time slots
                            </p>
                        </div>

                        <AvailabilityManager
                            fieldId={selectedFieldId}
                            fieldName={selectedField?.name || 'Field'}
                        />
                    </div>
                </div>

                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <Header />

            {/* Hero Section */}
            <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-background to-background" />
                {venue.cover_image && (
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20"
                        style={{ backgroundImage: `url(${venue.cover_image})` }}
                    />
                )}
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
                <div
                    className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l to-transparent"
                    style={{ background: `linear-gradient(to left, ${accentColor}10, transparent)` }}
                />

                <div className="relative container mx-auto px-4">
                    <div className="max-w-3xl">
                        {/* Badge */}
                        <div
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6 border"
                            style={{
                                backgroundColor: `${accentColor}10`,
                                borderColor: `${accentColor}30`
                            }}
                        >
                            <Trophy className="h-4 w-4" style={{ color: accentColor }} />
                            <span className="text-sm font-medium" style={{ color: accentColor }}>
                                {heroConfig.badge_text || 'Premium Sport Facilities'}
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
                            {heroConfig.title_line1 || venue.tagline}
                            <span className="block" style={{ color: accentColor }}>
                                {heroConfig.title_line2 || venue.name}
                            </span>
                        </h1>

                        {/* Description */}
                        <p className="text-lg text-muted-foreground mb-8 max-w-xl">
                            {heroConfig.description || venue.description}
                        </p>

                        {/* CTAs */}
                        <div className="flex flex-wrap gap-4">
                            <Button
                                size="lg"
                                onClick={scrollToBooking}
                                style={{ backgroundColor: accentColor }}
                                className="text-black font-semibold h-12 px-8 hover:opacity-90"
                            >
                                <Calendar className="h-5 w-5 mr-2" />
                                {heroConfig.cta_primary_text || 'Book Now'}
                            </Button>
                            <Button
                                size="lg"
                                variant="outline"
                                onClick={() => document.getElementById('facilities')?.scrollIntoView({ behavior: 'smooth' })}
                                className="border-border text-foreground hover:bg-zinc-800 h-12 px-8"
                            >
                                <Play className="h-5 w-5 mr-2" />
                                {heroConfig.cta_secondary_text || 'Explore'}
                            </Button>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
                            {stats.map((stat, index) => (
                                <div key={index} className="text-center">
                                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-zinc-800 mb-2">
                                        <DynamicIcon name={stat.icon} className="h-5 w-5" style={{ color: accentColor }} />
                                    </div>
                                    <p className="text-2xl font-bold text-foreground">{stat.value}{stat.suffix || ''}</p>
                                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Facilities Section */}
            <section id="facilities" className="py-16 md:py-24 bg-card/50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <Badge
                            className="mb-4"
                            style={{
                                backgroundColor: `${accentColor}10`,
                                color: accentColor,
                                borderColor: `${accentColor}30`
                            }}
                        >
                            ⭐ Our Facilities
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            World-Class <span style={{ color: accentColor }}>Amenities</span>
                        </h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Everything you need for the perfect game experience
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {facilities.map((facility, index) => (
                            <Card key={index} className="bg-card/50 border-border hover:border-opacity-50 transition-colors group" style={{ '--hover-border': accentColor } as React.CSSProperties}>
                                <CardContent className="p-6 text-center">
                                    <div
                                        className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-3 transition-colors"
                                        style={{ backgroundColor: `${accentColor}10` }}
                                    >
                                        <DynamicIcon name={facility.icon} className="h-6 w-6" style={{ color: accentColor }} />
                                    </div>
                                    <p className="font-medium text-foreground">{facility.label}</p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* Gallery Section - Only show if we have images */}
            {galleryImages.length > 0 && (
                <GallerySection
                    images={galleryImages}
                    accentColor={accentColor}
                    title="Our"
                    subtitle="Gallery"
                />
            )}

            {/* Booking Section */}
            <section id="booking" ref={bookingRef} className="py-16 md:py-24 bg-background">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <Badge
                            className="mb-4"
                            style={{
                                backgroundColor: `${accentColor}10`,
                                color: accentColor,
                                borderColor: `${accentColor}30`
                            }}
                        >
                            🎯 Reserve Your Slot
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Book Your <span style={{ color: accentColor }}>Game</span>
                        </h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">
                            Select your preferred field, date, and time slot. Quick booking with instant confirmation.
                        </p>
                    </div>

                    <div className="max-w-5xl mx-auto">
                        <h3 className="text-xl font-semibold mb-6 text-foreground">Select a Field</h3>
                        {fieldsLoading ? (
                            <div className="grid md:grid-cols-2 gap-4">
                                {[1, 2].map((i) => (
                                    <Card key={i} className="bg-card/50 border-border overflow-hidden">
                                        <Skeleton className="aspect-video w-full" />
                                        <CardContent className="p-5 space-y-3">
                                            <Skeleton className="h-6 w-3/4" />
                                            <Skeleton className="h-4 w-1/2" />
                                            <Skeleton className="h-10 w-full" />
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : fields && fields.length > 0 ? (
                            <div className="grid md:grid-cols-2 gap-6">
                                {fields.map((field) => (
                                    <Card
                                        key={field.id}
                                        onClick={() => handleBookField(field.id)}
                                        className="bg-card/50 border-border hover:border-opacity-50 transition-all cursor-pointer group overflow-hidden"
                                    >
                                        <div className="aspect-video relative overflow-hidden">
                                            {field.images && field.images.length > 0 ? (
                                                <img
                                                    src={field.images[0]}
                                                    alt={field.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            ) : field.cover_image ? (
                                                <img
                                                    src={field.cover_image}
                                                    alt={field.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
                                                    <Trophy className="h-16 w-16 text-zinc-700" />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                                            <Badge
                                                className="absolute top-3 left-3 text-black"
                                                style={{ backgroundColor: accentColor }}
                                            >
                                                {field.category_display || field.category}
                                            </Badge>
                                        </div>

                                        <CardContent className="p-5">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h4 className="font-bold text-xl text-foreground group-hover:opacity-80 transition-colors">
                                                        {field.name}
                                                    </h4>
                                                    <p className="text-sm text-muted-foreground">
                                                        {field.surface_display || 'Premium Surface'} • {field.is_indoor ? 'Indoor' : 'Outdoor'}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="font-bold text-xl" style={{ color: accentColor }}>
                                                        {formatPrice(field.base_price_per_hour)}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">/hour</p>
                                                </div>
                                            </div>

                                            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                                                {field.description || 'Premium field with world-class facilities. Great for practice.'}
                                            </p>

                                            <div className="flex items-center justify-between">
                                                <div className="flex flex-wrap gap-2">
                                                    {field.facilities?.slice(0, 3).map((facility, idx) => (
                                                        <Badge key={idx} variant="outline" className="text-xs border-border text-muted-foreground">
                                                            {facility}
                                                        </Badge>
                                                    ))}
                                                </div>
                                                <Button
                                                    size="sm"
                                                    style={{ backgroundColor: accentColor }}
                                                    className="text-black hover:opacity-90"
                                                >
                                                    Select <ChevronRight className="h-4 w-4 ml-1" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <Card className="bg-card/50 border-border">
                                <CardContent className="p-12 text-center">
                                    <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No fields available at the moment.</p>
                                    <p className="text-sm text-muted-foreground mt-2">Please check back later or contact us for more information.</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-16 md:py-24 bg-card/50">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <Badge
                            className="mb-4"
                            style={{
                                backgroundColor: `${accentColor}10`,
                                color: accentColor,
                                borderColor: `${accentColor}30`
                            }}
                        >
                            📍 Find Us
                        </Badge>
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Visit <span style={{ color: accentColor }}>Our Venue</span>
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                        <Card className="bg-card/50 border-border">
                            <CardContent className="p-6 text-center">
                                <div
                                    className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4"
                                    style={{ backgroundColor: `${accentColor}10` }}
                                >
                                    <MapPin className="h-6 w-6" style={{ color: accentColor }} />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Address</h3>
                                <p className="text-muted-foreground text-sm">{venue.address}</p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border">
                            <CardContent className="p-6 text-center">
                                <div
                                    className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4"
                                    style={{ backgroundColor: `${accentColor}10` }}
                                >
                                    <Clock className="h-6 w-6" style={{ color: accentColor }} />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Opening Hours</h3>
                                <p className="text-muted-foreground text-sm">
                                    {typeof venue.open_hours === 'object' && venue.open_hours !== null ? (
                                        <>
                                            Weekday: {(venue.open_hours as Record<string, string>).weekday || '08:00 - 22:00'}<br />
                                            Weekend: {(venue.open_hours as Record<string, string>).weekend || '08:00 - 23:00'}
                                        </>
                                    ) : (
                                        'Open daily'
                                    )}
                                </p>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/50 border-border">
                            <CardContent className="p-6 text-center">
                                <div
                                    className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4"
                                    style={{ backgroundColor: `${accentColor}10` }}
                                >
                                    <Phone className="h-6 w-6" style={{ color: accentColor }} />
                                </div>
                                <h3 className="font-semibold text-foreground mb-2">Contact</h3>
                                <p className="text-muted-foreground text-sm">
                                    {venue.phone}<br />
                                    {venue.email}
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            {(ctaConfig?.enabled !== false) && (
                <section className="py-16 md:py-20" style={{ backgroundColor: accentColor }}>
                    <div className="container mx-auto px-4">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-bold text-black mb-2">
                                    {ctaConfig?.title || 'Ready to Play?'}
                                </h2>
                                <p className="text-black/70 max-w-xl">
                                    {ctaConfig?.description || 'Book your slot now and experience the best sport facilities in town.'}
                                </p>
                            </div>
                            <Button
                                size="lg"
                                onClick={scrollToBooking}
                                className="bg-black hover:bg-black/80 text-white h-14 px-8"
                            >
                                <Calendar className="mr-2 h-5 w-5" />
                                {ctaConfig?.button_text || 'Book Now'}
                            </Button>
                        </div>
                    </div>
                </section>
            )}

            <Footer />
        </div>
    );
}

/**
 * Site Configuration
 * Static configuration for the sport venue template
 * Customize these values for your venue
 */

export const siteConfig = {
    // Venue Info
    name: "Sport Arena",
    tagline: "Book Your Game",
    description: "Premium sport facilities with world-class fields. Book your favorite court and enjoy the best playing experience.",

    // Contact
    address: "Jl. Olahraga No. 123, Jakarta",
    phone: "+62 812-3456-7890",
    email: "info@sportarena.com",
    whatsapp: "6281234567890",

    // Social Media
    social: {
        instagram: "https://instagram.com/sportarena",
        facebook: "https://facebook.com/sportarena",
        twitter: "https://twitter.com/sportarena",
    },

    // Opening Hours
    openHours: {
        weekday: "06:00 - 23:00",
        weekend: "07:00 - 23:00",
    },

    // Theme
    theme: {
        accentColor: "#84CC16", // Lime green
        mode: "dark" as const,
    },

    // Features/Facilities
    facilities: [
        { icon: "car", label: "Free Parking", description: "Spacious parking area for 50+ cars" },
        { icon: "wifi", label: "Free WiFi", description: "High-speed internet throughout the venue" },
        { icon: "coffee", label: "Cafeteria", description: "Snacks and beverages available" },
        { icon: "shower", label: "Shower Room", description: "Clean shower and changing rooms" },
        { icon: "air-vent", label: "Air Conditioned", description: "Indoor courts with AC" },
        { icon: "lamp", label: "Night Lighting", description: "Professional LED lighting" },
    ],

    // SEO
    seo: {
        title: "Sport Arena - Book Your Game",
        description: "Premium sport facilities with world-class fields. Easy online booking.",
        keywords: "sport booking, futsal, badminton, basketball, venue rental",
    },
};

export type SiteConfig = typeof siteConfig;

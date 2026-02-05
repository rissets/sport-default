// Config types from API

export interface ThemeConfig {
    primary_color: string;
    secondary_color: string;
    accent_color: string;
    font: string;
    mode: 'light' | 'dark';
}

export interface VenueConfig {
    name: string;
    tagline?: string;
    description?: string;
    address: string;
    phone: string;
    email?: string;
    logo?: string | null;
    cover_image?: string | null;
    gmaps_url?: string | null;
    social_media?: Record<string, string>;
    open_hours?: Record<string, unknown>;
    facilities?: string[];
}

export interface HeroConfig {
    badge_text?: string;
    title_line1?: string;
    title_line2?: string;
    description?: string;
    cta_primary_text?: string;
    cta_secondary_text?: string;
    background_image?: string | null;
}

export interface CTAConfig {
    enabled: boolean;
    title: string;
    description?: string;
    button_text: string;
}

export interface SectionConfig {
    enabled: boolean;
    order: number;
    title?: string;
    subtitle?: string;
}

export interface StatItem {
    icon: string;
    value: string;
    label: string;
    suffix?: string;
}

export interface GalleryImage {
    url: string;
    caption?: string;
    order?: number;
}

export interface FacilityItem {
    icon: string;
    label: string;
    description?: string;
}

export interface ReviewItem {
    id: string;
    author: string;
    rating: number;
    text: string;
    verified?: boolean;
    date?: string;
}

export interface ContactConfig {
    email?: string;
    phone?: string;
    whatsapp?: string;
    address?: string;
    social_media?: {
        instagram?: string;
        facebook?: string;
        twitter?: string;
        tiktok?: string;
    };
}

export interface LandingConfig {
    hero: HeroConfig;
    stats_enabled: boolean;
    stats: StatItem[];
    sections: Record<string, SectionConfig>;
    cta: CTAConfig;
    nav_items?: { label: string; href: string }[];
    generated_content?: {
        facilities?: FacilityItem[];
        gallery?: GalleryImage[];
        reviews?: ReviewItem[];
        contact?: ContactConfig;
    };
    custom_css?: string;
}

export interface TenantConfig {
    tenant: {
        name: string;
        schema_name: string;
        category: 'SPORT' | 'FNB' | 'SERVICE';
    };
    venue: VenueConfig;
    gallery: GalleryImage[];
    theme: ThemeConfig;
    landing: LandingConfig;
    modules: {
        booking: boolean;
        ecommerce: boolean;
    };
}

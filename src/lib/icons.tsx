/**
 * Dynamic Icon Component
 * Maps icon names to Lucide React icons
 */

import * as LucideIcons from 'lucide-react';
import React from 'react';

// Map of common icon names to their Lucide component names
const iconNameMap: Record<string, keyof typeof LucideIcons> = {
    // Navigation & Actions
    'calendar': 'Calendar',
    'calendar-check': 'CalendarCheck',
    'play': 'Play',
    'phone': 'Phone',
    'mail': 'Mail',
    'message-circle': 'MessageCircle',
    'search': 'Search',
    'menu': 'Menu',
    'x': 'X',
    'check': 'Check',
    'arrow-right': 'ArrowRight',
    'arrow-left': 'ArrowLeft',
    'chevron-right': 'ChevronRight',
    'chevron-left': 'ChevronLeft',
    'external-link': 'ExternalLink',

    // Stats & Numbers
    'layout-grid': 'LayoutGrid',
    'star': 'Star',
    'trophy': 'Trophy',
    'users': 'Users',
    'clock': 'Clock',
    'timer': 'Timer',
    'trending-up': 'TrendingUp',
    'bar-chart': 'BarChart',

    // Facilities
    'car': 'Car',
    'parking': 'ParkingCircle',
    'wifi': 'Wifi',
    'coffee': 'Coffee',
    'utensils': 'Utensils',
    'shower': 'ShowerHead',
    'air-vent': 'AirVent',
    'lamp': 'Lamp',

    // Social
    'instagram': 'Instagram',
    'facebook': 'Facebook',
    'twitter': 'Twitter',
    'youtube': 'Youtube',
    'globe': 'Globe',

    // Location
    'map-pin': 'MapPin',
    'navigation': 'Navigation',
    'compass': 'Compass',

    // Misc
    'heart': 'Heart',
    'share': 'Share',
    'info': 'Info',
    'help-circle': 'HelpCircle',
    'settings': 'Settings',
    'image': 'Image',
    'camera': 'Camera',
    'sparkles': 'Sparkles',
    'zap': 'Zap',
    'shield': 'Shield',
    'award': 'Award',
};

interface DynamicIconProps {
    name: string;
    className?: string;
    size?: number;
    style?: React.CSSProperties;
}

/**
 * DynamicIcon component that renders Lucide icons based on string name
 */
export function DynamicIcon({ name, className = '', size = 24, style }: DynamicIconProps) {
    // Normalize the icon name
    const normalizedName = name.toLowerCase().replace(/_/g, '-');

    // Try to find the icon in our map
    const lucideIconName = iconNameMap[normalizedName];

    if (lucideIconName) {
        const IconComponent = LucideIcons[lucideIconName] as React.ComponentType<{
            className?: string;
            size?: number;
            style?: React.CSSProperties;
        }>;
        if (IconComponent) {
            return <IconComponent className={className} size={size} style={style} />;
        }
    }

    // Try direct PascalCase lookup
    const pascalCase = name
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join('');

    const DirectIcon = LucideIcons[pascalCase as keyof typeof LucideIcons] as React.ComponentType<{
        className?: string;
        size?: number;
        style?: React.CSSProperties;
    }>;
    if (DirectIcon) {
        return <DirectIcon className={className} size={size} style={style} />;
    }

    // Fallback to a default icon
    const FallbackIcon = LucideIcons.HelpCircle;
    return <FallbackIcon className={className} size={size} style={style} />;
}

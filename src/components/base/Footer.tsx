'use client';

import Link from 'next/link';
import { Trophy, Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react';
import { siteConfig } from '@/lib/config';
import { useConfig } from '@/components/providers/ConfigProvider';

export function Footer() {
    const currentYear = new Date().getFullYear();
    const { config } = useConfig();

    // Get venue details from config or fallback
    const venueName = config?.venue?.name || siteConfig.name;
    const venueDescription = config?.venue?.description || siteConfig.description;
    const venueAddress = config?.venue?.address || siteConfig.address;
    const venuePhone = config?.venue?.phone || siteConfig.phone;
    const venueEmail = config?.venue?.email || siteConfig.email;

    // Get social links from API or fallback
    const social = config?.venue?.social_media || siteConfig.social;

    // Get accent color
    const accentColor = config?.theme?.accent_color || '#84CC16';

    return (
        <footer className="bg-card border-t border-border">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="md:col-span-2">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <div
                                className="p-2 rounded-lg"
                                style={{ backgroundColor: `${accentColor}10` }}
                            >
                                <Trophy className="h-5 w-5" style={{ color: accentColor }} />
                            </div>
                            <span className="font-bold text-xl text-foreground">
                                {venueName}
                            </span>
                        </Link>
                        <p className="text-muted-foreground max-w-md mb-4">
                            {venueDescription}
                        </p>
                        {/* Social Links */}
                        <div className="flex gap-3">
                            {social.instagram && (
                                <a
                                    href={social.instagram}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 bg-zinc-800 rounded-lg text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    <Instagram className="h-5 w-5" />
                                </a>
                            )}
                            {social.facebook && (
                                <a
                                    href={social.facebook}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 bg-zinc-800 rounded-lg text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    <Facebook className="h-5 w-5" />
                                </a>
                            )}
                            {social.twitter && (
                                <a
                                    href={social.twitter}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 bg-zinc-800 rounded-lg text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    <Twitter className="h-5 w-5" />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-semibold text-foreground mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="#fields"
                                    className="text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    Our Fields
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#booking"
                                    className="text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    Book Now
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#facilities"
                                    className="text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    Facilities
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/track"
                                    className="text-muted-foreground transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    Track Booking
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold text-foreground mb-4">Contact Us</h3>
                        <ul className="space-y-3">
                            <li className="flex items-start gap-2 text-muted-foreground">
                                <MapPin className="h-4 w-4 mt-1 flex-shrink-0" style={{ color: accentColor }} />
                                <span>{venueAddress}</span>
                            </li>
                            <li className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="h-4 w-4 flex-shrink-0" style={{ color: accentColor }} />
                                <a
                                    href={`tel:${venuePhone}`}
                                    className="transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    {venuePhone}
                                </a>
                            </li>
                            <li className="flex items-center gap-2 text-muted-foreground">
                                <Mail className="h-4 w-4 flex-shrink-0" style={{ color: accentColor }} />
                                <a
                                    href={`mailto:${venueEmail}`}
                                    className="transition-colors"
                                    onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                    onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                >
                                    {venueEmail}
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
                    <p className="text-muted-foreground text-sm">
                        © {currentYear} {venueName}. All rights reserved.
                    </p>
                    <div className="flex gap-4 text-sm">
                        <Link
                            href="/privacy"
                            className="text-muted-foreground transition-colors"
                            onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                        >
                            Privacy Policy
                        </Link>
                        <Link
                            href="/terms"
                            className="text-muted-foreground transition-colors"
                            onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                            onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                        >
                            Terms of Service
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

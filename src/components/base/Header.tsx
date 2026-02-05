'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Trophy, Moon, Sun, User } from 'lucide-react';
import { useTheme } from 'next-themes';
import { siteConfig } from '@/lib/config';
import { useConfig } from '@/components/providers/ConfigProvider';
import { useAuthStore } from '@/store/authStore';

interface NavItem {
    label: string;
    href: string;
}

interface HeaderProps {
    navItems?: NavItem[];
}

export function Header({ navItems }: HeaderProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { theme, setTheme } = useTheme();
    const { isAuthenticated, user, logout } = useAuthStore();
    const { config } = useConfig();

    // Get venue name from config or fallback
    const venueName = config?.venue?.name || siteConfig.name;

    // Get accent color from theme config
    const accentColor = config?.theme?.accent_color || '#84CC16';

    const defaultNavItems: NavItem[] = [
        { label: 'Fields', href: '#fields' },
        { label: 'Booking', href: '#booking' },
        { label: 'Facilities', href: '#facilities' },
        { label: 'Contact', href: '#contact' },
    ];

    const items = navItems || (config?.landing?.nav_items?.length ? config.landing.nav_items : defaultNavItems);

    const scrollToSection = (href: string) => {
        if (href.startsWith('#')) {
            const element = document.getElementById(href.slice(1));
            element?.scrollIntoView({ behavior: 'smooth' });
            setIsOpen(false);
        }
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div
                            className="p-2 rounded-lg"
                            style={{ backgroundColor: `${accentColor}10` }}
                        >
                            <Trophy className="h-5 w-5" style={{ color: accentColor }} />
                        </div>
                        <span className="font-bold text-lg text-foreground">
                            {venueName}
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-6">
                        {items.map((item) => (
                            <button
                                key={item.label}
                                onClick={() => scrollToSection(item.href)}
                                className="text-sm font-medium text-muted-foreground transition-colors"
                                style={{ '--hover-color': accentColor } as React.CSSProperties}
                                onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                        {/* Theme Toggle */}
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        </Button>

                        {/* Auth */}
                        {isAuthenticated ? (
                            <div className="hidden md:flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">{user?.name}</span>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={logout}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    Logout
                                </Button>
                            </div>
                        ) : (
                            <Link href="/login" className="hidden md:block">
                                <Button variant="ghost" size="sm" className="gap-2">
                                    <User className="h-4 w-4" />
                                    Login
                                </Button>
                            </Link>
                        )}

                        {/* Book Now CTA */}
                        <Button
                            onClick={() => scrollToSection('#booking')}
                            className="hidden md:flex text-black font-semibold"
                            style={{ backgroundColor: accentColor }}
                        >
                            Book Now
                        </Button>

                        {/* Mobile Menu */}
                        <Sheet open={isOpen} onOpenChange={setIsOpen}>
                            <SheetTrigger asChild className="md:hidden">
                                <Button variant="ghost" size="icon">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[300px] bg-background border-border">
                                <div className="flex flex-col gap-6 mt-8">
                                    {items.map((item) => (
                                        <button
                                            key={item.label}
                                            onClick={() => scrollToSection(item.href)}
                                            className="text-lg font-medium text-foreground transition-colors text-left"
                                            onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                                            onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                    <hr className="border-border" />
                                    {isAuthenticated ? (
                                        <>
                                            <p className="text-muted-foreground">Hello, {user?.name}</p>
                                            <Button variant="outline" onClick={logout}>
                                                Logout
                                            </Button>
                                        </>
                                    ) : (
                                        <Link href="/login">
                                            <Button variant="outline" className="w-full">
                                                Login
                                            </Button>
                                        </Link>
                                    )}
                                    <Button
                                        onClick={() => scrollToSection('#booking')}
                                        className="text-black font-semibold"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        Book Now
                                    </Button>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </header>
    );
}

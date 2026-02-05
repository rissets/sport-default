'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';

interface GalleryImage {
    url: string;
    caption?: string;
}

interface GallerySectionProps {
    images?: GalleryImage[];
    accentColor?: string;
    title?: string;
    subtitle?: string;
}

// Check if color is a hex color
const isHexColor = (color: string) => color.startsWith('#');

export function GallerySection({
    images = [],
    accentColor = '#84CC16', // lime-500
    title = 'Gallery',
    subtitle = ''
}: GallerySectionProps) {
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    const isHex = isHexColor(accentColor);
    const textStyle = isHex ? { color: accentColor } : {};
    const bgStyle = isHex ? { backgroundColor: accentColor } : {};

    const openLightbox = (index: number) => {
        setSelectedIndex(index);
    };

    const closeLightbox = () => {
        setSelectedIndex(null);
    };

    const nextImage = () => {
        if (selectedIndex !== null) {
            setSelectedIndex((selectedIndex + 1) % images.length);
        }
    };

    const prevImage = () => {
        if (selectedIndex !== null) {
            setSelectedIndex((selectedIndex - 1 + images.length) % images.length);
        }
    };

    if (!images || images.length === 0) {
        return null;
    }

    return (
        <section id="gallery" className="py-16 md:py-24 bg-background">
            <div className="container mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
                        {title} {subtitle && <span style={textStyle}>{subtitle}</span>}
                    </h2>
                    <p className="text-muted-foreground max-w-2xl mx-auto">
                        Take a look at our world-class facilities
                    </p>
                </div>

                {/* Gallery Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {images.map((image, idx) => (
                        <div
                            key={idx}
                            onClick={() => openLightbox(idx)}
                            className={`relative aspect-video rounded-xl overflow-hidden cursor-pointer group ${idx === 0 && images.length > 2 ? 'md:col-span-2 md:row-span-2' : ''
                                }`}
                        >
                            <img
                                src={image.url}
                                alt={image.caption || `Gallery ${idx + 1}`}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                            {/* Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                    <p className="text-white font-medium">{image.caption || `Image ${idx + 1}`}</p>
                                </div>
                                <div className="absolute top-4 right-4">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center"
                                        style={bgStyle}
                                    >
                                        <Expand className="h-5 w-5 text-black" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Lightbox Dialog */}
                <Dialog open={selectedIndex !== null} onOpenChange={closeLightbox}>
                    <DialogContent className="max-w-[95vw] md:max-w-screen-xl max-h-[95vh] w-full bg-black/95 border-none p-0 overflow-hidden text-white sm:max-w-none">
                        <DialogTitle className="sr-only">
                            {selectedIndex !== null && images[selectedIndex].caption ? images[selectedIndex].caption : 'Gallery Image'}
                        </DialogTitle>

                        <div className="relative flex flex-col items-center justify-center w-full h-[85vh] md:h-[90vh]">
                            {/* Close Button */}
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={closeLightbox}
                                className="absolute top-4 right-4 z-50 bg-black/20 hover:bg-white/20 text-white rounded-full h-10 w-10 backdrop-blur-sm"
                            >
                                <X className="h-6 w-6" />
                            </Button>

                            {/* Navigation */}
                            {images.length > 1 && (
                                <>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={prevImage}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 z-40 bg-black/20 hover:bg-white/20 text-white rounded-full h-12 w-12 backdrop-blur-sm"
                                    >
                                        <ChevronLeft className="h-8 w-8" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={nextImage}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 z-40 bg-black/20 hover:bg-white/20 text-white rounded-full h-12 w-12 backdrop-blur-sm"
                                    >
                                        <ChevronRight className="h-8 w-8" />
                                    </Button>
                                </>
                            )}

                            {/* Image Container */}
                            {selectedIndex !== null && (
                                <div className="w-full h-full flex flex-col items-center justify-center p-4 md:p-12 relative">
                                    <img
                                        src={images[selectedIndex].url}
                                        alt={images[selectedIndex].caption || ''}
                                        className="max-w-full max-h-full object-contain shadow-2xl"
                                    />

                                    {/* Caption Overlay */}
                                    {images[selectedIndex].caption && (
                                        <div className="absolute bottom-8 left-0 right-0 text-center pointer-events-none">
                                            <div className="inline-block bg-black/60 backdrop-blur-md px-6 py-3 rounded-full text-white/90 font-medium text-lg pointer-events-auto">
                                                {images[selectedIndex].caption}
                                                <span className="text-white/50 text-sm ml-3 border-l border-white/30 pl-3">
                                                    {selectedIndex + 1} / {images.length}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
}

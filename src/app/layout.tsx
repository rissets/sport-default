import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import Providers from "@/components/providers/Providers";
import { siteConfig } from "@/lib/config";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    keywords: siteConfig.seo.keywords,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <head>
                {/* Allow Midtrans domains for payment processing and localhost for development */}
                <meta httpEquiv="Content-Security-Policy" content="
          default-src 'self';
          script-src 'self' 'unsafe-inline' 'unsafe-eval' https://app.sandbox.midtrans.com https://api.sandbox.midtrans.com;
          style-src 'self' 'unsafe-inline';
          img-src 'self' data: https: blob: http:;
          font-src 'self' data:;
          connect-src 'self' https://app.sandbox.midtrans.com https://api.sandbox.midtrans.com https://*.midtrans.com http://localhost:* http://*.localhost:* ws://localhost:* ws://*.localhost:*;
          frame-src 'self' https://app.sandbox.midtrans.com https://api.sandbox.midtrans.com;
        " />
            </head>
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased`}
            >
                <ThemeProvider>
                    <Providers>
                        {children}
                    </Providers>
                </ThemeProvider>
                <Toaster />
            </body>
        </html>
    );
}

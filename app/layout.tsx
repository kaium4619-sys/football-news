import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import Script from "next/script"; // 1. Imported the Next.js Script component

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.footballpulse.online"),
  title: {
    default: "Football Pulse | Live Football Scores, News & Stats",
    template: "%s | Football Pulse"
  },
  description: "The ultimate football platform for real-time live scores, breaking news, detailed match stats, and league tables from around the world.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Football Pulse | Live Football Scores, News & Stats",
    description: "The ultimate football platform for real-time live scores, breaking news, detailed match stats, and league tables from around the world.",
    url: "https://www.footballpulse.online",
    siteName: "Football Pulse",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://www.footballpulse.online/logo.png",
        width: 512,
        height: 512,
        alt: "Football Pulse",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Football Pulse | Live Football Scores, News & Stats",
    description: "The ultimate football platform for real-time live scores, breaking news, detailed match stats, and league tables from around the world.",
    creator: "@FootballPulse",
    images: ["https://www.footballpulse.online/logo.png"],
  },

};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        {/* Force clean dark default if user had old light theme stored */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.getItem('theme') === 'light' && !localStorage.getItem('football-pulse-theme')) {
                  localStorage.removeItem('theme');
                }
              } catch (_) {}
            `,
          }}
        />
        {/* Google AdSense Auto Ads (plain script tag, no data-nscript) */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2787814744586061"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground pb-20 md:pb-0">
        {/* Google Analytics */}
        <Script
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtag/js?id=G-79JX4X7W7K"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-79JX4X7W7K');
            `,
          }}
        />
        {/* Social Bar */}
        <Script
          id="social-bar"
          strategy="afterInteractive"
          src="https://pl30533575.profitableratecpmnetwork.com/cd/4e/0d/cd4e0d0de3561b67b26102602258d9fb.js"
        />
        {/* Abscloud Ad Script (loaded afterInteractive so document.body exists) */}
        <Script
          id="abscloud-init"
          strategy="afterInteractive"
          data-cfasync="false"
          src="https://abscloud.org/1/4c13e611166379f53a119921ddab2e01"
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          storageKey="football-pulse-theme"
          disableTransitionOnChange
        >
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "Football Pulse",
                "url": "https://www.footballpulse.online",
                "potentialAction": {
                  "@type": "SearchAction",
                  "target": "https://www.footballpulse.online/search?q={search_term_string}",
                  "query-input": "required name=search_term_string"
                }
              })
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Football Pulse",
                "url": "https://www.footballpulse.online",
                "logo": "https://www.footballpulse.online/logo.png",
                "image": "https://www.footballpulse.online/logo.png"
              })
            }}
          />
          <Navbar />
          <main className="flex-1 flex flex-col w-full">
            {children}
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
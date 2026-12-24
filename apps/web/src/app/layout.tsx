import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { StickyContactBar } from "@/components/layout/StickyContactBar";
import { NavbarWrapper } from "@/components/layout/navbar-wrapper";
import { CompareFloatingButton } from "@/components/properties/CompareFloatingButton";
import { UrlToasts } from "@/components/layout/UrlToasts";
import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { LocationProvider } from "@/components/layout/LocationContext";
import NextTopLoader from 'nextjs-toploader';
import { SITE_CONFIG } from "@/config/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  title: {
    default: "Nestara Estates — Verified Plots, Land & Homes in Bengaluru",
    template: "%s | Nestara Estates",
  },
  description:
    "Explore verified residential plots, agricultural & converted land, villas, and homes across Whitefield, Sarjapur Road, Electronic City, Hebbal, Devanahalli, and Hoskote.",
  keywords: [
    "Bengaluru real estate",
    "plots for sale in Bengaluru",
    "verified land Bengaluru",
    "villas in Sarjapur Road",
    "Whitefield properties",
    "Devanahalli plots",
    "Hoskote plots",
    "Nestara Estates",
  ],
  authors: [{ name: "Nestara Estates" }],
  creator: "Nestara Estates",
  publisher: "Nestara Estates",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Nestara Estates — Verified Plots, Land & Homes in Bengaluru",
    description:
      "Explore verified plots, land, villas, and homes across Bengaluru with transparent verification checks and direct advisor support.",
    url: SITE_CONFIG.siteUrl,
    siteName: 'Nestara Estates',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Nestara Estates — Verified Plots, Land & Homes in Bengaluru",
    description:
      "Explore verified plots, land, villas, and homes across Bengaluru.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let accountStatus = 'ACTIVE';
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('account_status')
      .eq('id', user.id)
      .single();
    if (profile?.account_status) {
      accountStatus = profile.account_status;
    }
  }

  if (accountStatus === 'SUSPENDED' || accountStatus === 'BANNED') {
    return (
      <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable}`}>
        <body className="font-sans antialiased min-h-screen flex items-center justify-center bg-surface-50">
          <div className="max-w-md p-6 bg-white border border-surface-200 rounded-2xl shadow-sm text-center">
            <h1 className="font-serif-display text-2xl font-semibold text-red-600 mb-2">
              Account {accountStatus.charAt(0) + accountStatus.slice(1).toLowerCase()}
            </h1>
            <p className="text-surface-600 mb-4">
              Your account has been {accountStatus.toLowerCase()}. Please contact support for more assistance.
            </p>
            <div className="bg-surface-100 rounded-xl py-3 px-4 mb-6">
              <span className="text-sm font-medium text-surface-500">Logged in as:</span>
              <p className="font-medium text-surface-900 mt-0.5 break-all">{user?.email}</p>
            </div>
            <form action={async () => {
              'use server'
              const supabase = await createClient()
              await supabase.auth.signOut()
            }}>
              <button type="submit" className="px-5 py-2.5 bg-surface-900 text-white rounded-xl font-medium hover:bg-surface-800 transition-colors">
                Sign Out
              </button>
            </form>
          </div>
        </body>
      </html>
    )
  }

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${playfairDisplay.variable}`}>
      <body
        className="font-sans antialiased min-h-screen flex flex-col bg-background text-foreground"
      >
        <NextTopLoader
          color="#0b4f3e"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #0b4f3e,0 0 5px #b08435"
        />
        <LocationProvider>
          <NavbarWrapper>
            <Navbar />
          </NavbarWrapper>
          <Suspense fallback={null}>
            <UrlToasts />
          </Suspense>
          <main className="flex-1 flex flex-col pb-36 md:pb-0">
            {children}
          </main>
          <Footer />
          <StickyContactBar />
          <CompareFloatingButton />
        </LocationProvider>
      </body>
    </html>
  );
}

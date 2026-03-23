import "@/styles/globals.css";
import { env } from "@/env";
import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { TRPCReactProvider } from "@/trpc/react";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ServiceWorkerProvider } from "@/components/service-worker-provider";

export const metadata: Metadata = {
  title: "Računica - Zaboravi na neplaćene račune | NBS IPS QR Skener",
  description:
    "Skeniraj NBS IPS QR kod sa računa i sačuvaj. Kopiraj podatke direktno u e-Banking, prati troškove i dobijaj obaveštenja za neplaćene račune. Kontroliši troškove, pametna obaveštenja, brzo skeniranje.",
  keywords: [
    "NBS IPS QR skener",
    "QR kod računi",
    "plaćanje računa Srbija",
    "komunalni računi",
    "struja voda grejanje računi",
    "upravljanje troškovima",
    "praćenje troškova",
    "e-banking kopiraj podatke",
    "mobilni skener računa",
    "automatski podsetnici računi",
    "kontrola troškova",
    "računi aplikacija",
    "PWA aplikacija računi",
    "mesečni troškovi analiza",
    "zaboravljeni računi obaveštenja",
    "brzo skeniranje QR",
    "digitalni računi",
    "finansijska organizacija"
  ],
  authors: [{ name: "Shommey" }],
  creator: "Shommey",
  publisher: "Računica",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "sr_Latn_RS",
    url: env.NEXT_PUBLIC_BASE_URL,
    title: "Računica - Zaboravi na neplaćene račune",
    description:
      "Skeniraj NBS IPS QR kod sa računa i sačuvaj. Kontroliši troškove i dobijaj obaveštenja za neplaćene račune.",
    siteName: "Računica",
    images: [
      {
        url: `${env.NEXT_PUBLIC_BASE_URL}/assets/img/og.jpg`,
        width: 1200,
        height: 630,
        alt: "Računica aplikacija - NBS IPS QR skener za račune",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Računica - Zaboravi na neplaćene račune",
    description: "Skeniraj NBS IPS QR kod sa računa i kontroliši troškove",
    images: [`${env.NEXT_PUBLIC_BASE_URL}/assets/img/og.jpg`],
  },
  icons: [
    { rel: "icon", url: "/favicon.ico" },
    { rel: "apple-touch-icon", url: "/icon-192.png" },
  ],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Računica",
  },
  other: {
    "theme-color": "#22c55e",
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Računica",
    "msapplication-TileColor": "#22c55e",
    "msapplication-config": "none",
  },
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="sr-Latn-RS" className={`${geist.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ServiceWorkerProvider>
            <TRPCReactProvider>{children}</TRPCReactProvider>
            <Toaster />
          </ServiceWorkerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

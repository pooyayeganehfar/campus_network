import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";
import { PWAInstaller } from "@/components/pwa-installer";
import { OnlineStatus } from "@/components/online-status";

const vazir = localFont({
  src: [
    {
      path: "../public/fonts/Vazir.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/VazirBold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-vazir",
});

export const metadata: Metadata = {
  title: "همسو - شبکه اجتماعی دانشگاهی",
  description: "شبکه اجتماعی مخصوص دانشجویان",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "همسو",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: "همسو",
    title: "همسو - شبکه اجتماعی دانشگاهی",
    description: "شبکه اجتماعی مخصوص دانشجویان",
  },
  twitter: {
    card: "summary",
    title: "همسو - شبکه اجتماعی دانشگاهی",
    description: "شبکه اجتماعی مخصوص دانشجویان",
  },
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  other: {
    charset: "utf-8",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon0.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="همسو" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={`${vazir.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <PWAInstaller />
          <OnlineStatus />
        </Providers>
      </body>
    </html>
  );
}

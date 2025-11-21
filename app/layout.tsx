import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";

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
  description: "شبکه اجتماعی مخصوص دانشگاه",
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
      <meta name="apple-mobile-web-app-title" content="Hamsue" />
    </head>
      <body className={`${vazir.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

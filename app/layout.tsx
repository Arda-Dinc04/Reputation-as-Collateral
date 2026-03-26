import type { Metadata } from "next";
import { IBM_Plex_Mono, VT323 } from "next/font/google";
import { ReactNode } from "react";

import { Navbar } from "@/components/navbar";
import { Providers } from "@/components/providers";

import "./globals.css";

const display = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display"
});

const body = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body"
});

export const metadata: Metadata = {
  title: "RAC MVP",
  description: "Cross-protocol reputation demo: the Trading Protocol builds a Trading Reputation Bond that unlocks better borrowing terms."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-sand font-body text-ink antialiased">
        <Providers>
          <div className="relative min-h-screen overflow-hidden">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(circle_at_top,rgba(245,215,106,0.22),transparent_55%)]" />
            <Navbar />
            <main className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-8">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}

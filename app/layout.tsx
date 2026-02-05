import { auth } from "@/lib/auth";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins, Bruno_Ace } from "next/font/google";
import { headers } from "next/headers";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  weight: "400",
  subsets: ["latin"],
});

const brunoAce = Bruno_Ace({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bruno-ace",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} ${geistMono.variable} ${brunoAce.variable} antialiased flex flex-col h-screen overflow-hidden`}>
        <Navigation session={session} />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
        <Footer session={session} />
      </body>
    </html>
  );

}

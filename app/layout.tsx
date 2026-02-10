import { auth } from "@/lib/auth";
import { Geist_Mono, Poppins, Bruno_Ace } from "next/font/google";
import { headers } from "next/headers";
import Navigation from "./components/Navigation";
import Footer from "./components/Footer";
import "./globals.css";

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
  
  if (session) {
    console.log(session);
  } else {
    console.log("Session doesn't exist");
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className} ${geistMono.variable} ${brunoAce.variable} antialiased flex flex-col min-h-screen overflow-hidden`}>

      {/* Background Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[60%] bg-blue-900/20 blur-[120px] rounded-full animate-glow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[70%] h-[60%] bg-indigo-900/20 blur-[120px] rounded-full animate-glow" />
      </div>

        <Navigation session={session} />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
        <Footer session={session} />
      </body>
    </html>
  );

}

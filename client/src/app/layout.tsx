import type { Metadata } from "next";
import { Bangers, Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { GoogleOAuthProvider } from "@react-oauth/google";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SiteBackdrop } from "@/components/layout/SiteBackdrop";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/providers/AuthProvider";
import { MotionProvider } from "@/providers/MotionProvider";
import { QueryProvider } from "@/providers/QueryProvider";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display font for headings only. Body text stays Geist, so the page still reads easily.
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

// Comic-book style font, only for the big page and section titles (h1, h2).
const bangers = Bangers({
  variable: "--font-bangers",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "KhelaGhor | Book turfs in Dhaka",
    template: "%s | KhelaGhor",
  },
  description: "Find and book football, cricket and badminton turfs in Dhaka. Pay online with SSLCommerz.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${jakarta.variable} ${bangers.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ""}>
          <QueryProvider>
            <AuthProvider>
              <MotionProvider>
                <SiteBackdrop />
                <ScrollProgress />
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
                <Toaster richColors position="top-center" />
              </MotionProvider>
            </AuthProvider>
          </QueryProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";


const barlowCondensed = Barlow_Condensed({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-barlow",
  display: "swap",
});

const inter = Inter({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.haba.in"),
  title: "HABA — Hruitvik Ambekar Badminton Academy | Pune",
  description:
    "Pune's premier badminton academy coached by BWF international player Hruitvik Ambekar. Join Kids, Junior, Intermediate, or Corporate batches at Level8 Sports, Balewadi.",
  openGraph: {
    title: "HABA — Hruitvik Ambekar Badminton Academy | Pune",
    description:
      "Pune's premier badminton academy coached by BWF international player Hruitvik Ambekar.",
    images: ["/images/hero-hruitvik.jpg"],
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsActivityLocation",
  name: "Hruitvik Ambekar Badminton Academy",
  sport: "Badminton",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Level8 Sports Academy, Balewadi",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    postalCode: "411045",
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlowCondensed.variable} ${inter.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased bg-dark text-textLight">
        <Navbar />
        <main>{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}

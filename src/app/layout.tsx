import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Alex_Brush } from "next/font/google";
import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const alexBrush = Alex_Brush({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Kesar Indian Bistro | Delicious Traditions, Unforgettable Taste",
  description: "Experience royal luxury dining at Kesar Indian Bistro. Savor our authentic saffron biryani, paneer tikka, and Mughlai delicacies.",
  keywords: ["Kesar Bistro", "Kesar Indian Cafe", "Indian Fine Dining", "Luxury Indian Restaurant", "Saffron Biryani", "Chef Rajeev"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${manrope.variable} ${alexBrush.variable} antialiased`}
    >
      <body className="min-h-screen bg-brand-bg text-brand-text font-sans">
        {children}
      </body>
    </html>
  );
}

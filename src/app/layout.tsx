import type { Metadata } from "next";
import { Playfair_Display, Cormorant_Garamond, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../context/ThemeContext";
import { AuthProvider } from "../context/AuthContext";
import { AmbienceProvider } from "../context/AmbienceContext";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "Whispers of the Library - A Literary Sanctuary",
  description: "A home for poems, reflections, stories, and the emotions we struggle to put into words.",
  keywords: ["poetry", "prose", "blog", "reflections", "stories", "letters", "quotes"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg-base text-text-primary font-inter">
        <ThemeProvider>
          <AuthProvider>
            <AmbienceProvider>
              {children}
            </AmbienceProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

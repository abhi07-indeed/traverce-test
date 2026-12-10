import "./globals.css";

import { Archivo_Black, Space_Grotesk } from "next/font/google";
import type { Metadata } from "next";
import { ThemeProvider } from "@wrksz/themes";
import AppHeader from "@/components/ui/custom/AppHeader";
import { Toaster } from "@/components/ui/sonner";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-head",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Traverce",
  description: "Indoor Campus Traversal for BMSCE",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${archivoBlack.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="h-dvh overflow-hidden flex flex-col scroll-shadow-scope">
        <ThemeProvider attribute="class" defaultTheme="light">
          <header className="shrink-0 z-40 border-b-0 bg-background scroll-shadow-header">
            <AppHeader className="px-5 py-4" />
          </header>
          <main className="flex-1 overflow-y-auto flex flex-col px-5 pt-1 pb-5 scroll-shadow-target">{children}</main>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

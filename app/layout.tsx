import "./globals.css";

import { Archivo_Black, Space_Grotesk } from "next/font/google";
import type { Metadata } from "next";
import { ThemeProvider } from "@wrksz/themes";
import AppHeader from "@/components/ui/custom/AppHeader";
import { Separator } from "@/components/ui/separator";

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
      <body className="min-h-dvh flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="light">
          <header className="sticky top-0 z-40 bg-background">
            <AppHeader className="px-5 py-4" />
            <div className="px-5">
              <Separator />
            </div>
          </header>
          <main className="flex-1 flex flex-col p-5">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}

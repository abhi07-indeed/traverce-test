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
      lang="en"
      className={`${archivoBlack.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className={"min-h-full flex flex-col p-5"}>
        <ThemeProvider attribute="class" defaultTheme="dark">
          <AppHeader />
          <Separator className={"my-4"}/>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

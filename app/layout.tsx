import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { AgeNotice } from "@/components/layout/age-notice";

export const metadata: Metadata = {
  title: "EncuentroX — Marketplace +18",
  description: "Marketplace moderno de perfiles y anuncios para adultos +18."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark" data-scroll-behavior="smooth">
      <body>
        <AgeNotice />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

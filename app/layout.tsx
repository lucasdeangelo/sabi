import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";

import { Andamento } from "@/components/andamento";
import { AvisoEnvios, Frescor } from "@/components/envios";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Saber Fácil", template: "%s · Saber Fácil" },
  description: "Trilhas de estudo organizadas, revisão no dia certo e um tutor para tirar dúvidas.",
  applicationName: "Saber Fácil",
  appleWebApp: { capable: true, title: "Saber Fácil", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#f3f7f6", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="font-sans">
        <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-fundo shadow-[0_0_40px_rgb(16_42_46/0.08)]">{children}</div>
        <AvisoEnvios />
        <Frescor />
        <Suspense><Andamento /></Suspense>
      </body>
    </html>
  );
}

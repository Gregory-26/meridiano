import type { Metadata, Viewport } from "next";
import { Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";

const meridiano = Space_Mono({ subsets: ["latin"], variable: "--font-meridiano", preload: false, weight: "400" });

export const metadata: Metadata = { title: "Meridiano" };

export const viewport: Viewport = { themeColor: "#14181a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={[meridiano.variable].join(" ")}
    >
      <body>
        <a
          href="#conteudo"
          className="sr-only z-[100] rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Pular para o conteúdo
        </a>
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

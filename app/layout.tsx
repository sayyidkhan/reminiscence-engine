import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageTransition } from "./page-transition";
import { SiteHeader } from "./site-header";
import "./globals.css";
import "./archive.css";

export const metadata: Metadata = {
  title: "Reminiscence Engine",
  icons: { icon: { url: "/cassette-ghost.svg", type: "image/svg+xml", sizes: "any" } },
  description: "Explore nostalgic themes for seasonal campaigns.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body><PageTransition><div className="archive-page" id="top"><SiteHeader />{children}</div></PageTransition></body>
    </html>
  );
}

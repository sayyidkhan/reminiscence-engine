import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Reminiscence Engine",
  icons: { icon: { url: "/cassette-ghost.svg", type: "image/svg+xml", sizes: "any" } },
  description: "Explore nostalgic themes for seasonal campaigns.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  { label: "Timeline", href: "/#timeline" },
  { label: "Analytics", href: "/analytics" },
  { label: "My campaigns", href: "/seasons" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return <header className="archive-topbar"><div className="archive-shell topbar-inner">
    <Link className="wordmark" href="/">
      <Image src="/cassette-ghost.webp" alt="" width={48} height={52} className="archive-brand-mascot" />
      <span>Reminiscence<span className="wordmark-second"> Engine</span></span>
    </Link>
    <nav aria-label="Main navigation">
      {sections.map(({ label, href }) => <Link key={href} href={href}
        aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") || (href === "/#timeline" && pathname === "/") ? "location" : undefined}>{label}</Link>)}
    </nav>
    <Link href="/assistant" className="topbar-action" aria-current={pathname === "/assistant" ? "page" : undefined}>Chat <span aria-hidden="true">↗</span></Link>
  </div></header>;
}

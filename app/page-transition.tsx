"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { TrendLoading } from "./trend-loading";

const minimumDuration = 1500;
const coverDuration = 240;
const NavigateContext = createContext<((href: string) => void) | null>(null);

export function PageLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const navigate = useContext(NavigateContext);
  return (
    <Link href={href} className={className} onNavigate={event => {
      if (!navigate) return;
      event.preventDefault();
      navigate(href);
    }}>
      {children}
    </Link>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [holding, setHolding] = useState(true);
  const [routing, startTransition] = useTransition();
  const holdTimer = useRef<number | undefined>(undefined);
  const departureTimer = useRef<number | undefined>(undefined);
  const currentPage = useRef("");

  const hold = useCallback(() => {
    window.clearTimeout(holdTimer.current);
    setHolding(true);
    holdTimer.current = window.setTimeout(() => setHolding(false), minimumDuration);
  }, []);

  useEffect(() => {
    currentPage.current = window.location.pathname + window.location.search;
  }, [pathname]);

  useEffect(() => {
    hold();
    function onHistoryChange() {
      const nextPage = window.location.pathname + window.location.search;
      if (currentPage.current === nextPage) return;
      currentPage.current = nextPage;
      window.clearTimeout(departureTimer.current);
      hold();
    }
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) hold();
    }
    window.addEventListener("popstate", onHistoryChange);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("popstate", onHistoryChange);
      window.removeEventListener("pageshow", onPageShow);
      window.clearTimeout(holdTimer.current);
      window.clearTimeout(departureTimer.current);
    };
  }, [hold]);

  function navigate(href: string) {
    window.clearTimeout(departureTimer.current);
    hold();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Let the canopy cover the outgoing page before the router replaces its content.
    departureTimer.current = window.setTimeout(() => {
      startTransition(() => router.push(href));
    }, reducedMotion ? 0 : coverDuration);
  }

  return (
    <NavigateContext.Provider value={navigate}>
      <div className="page-entry" data-covered={holding || routing}>
        <div className="page-entry-content">{children}</div>
        <div className="page-entry-screen"><TrendLoading /></div>
      </div>
      <noscript><style>{".page-entry > .page-entry-content { visibility: visible !important } .page-entry > .page-entry-screen { display: none }"}</style></noscript>
    </NavigateContext.Provider>
  );
}

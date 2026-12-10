"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { TrendLoading } from "./trend-loading";

export default function PageTemplate({ children }: { children: ReactNode }) {
  const entry = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      // A back/forward cache restore reuses the DOM instead of remounting this template.
      for (const child of entry.current?.children ?? []) {
        for (const animation of child.getAnimations()) {
          animation.currentTime = 0;
          animation.play();
        }
      }
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <div className="page-entry" ref={entry}>
      <div className="page-entry-content">{children}</div>
      <div className="page-entry-screen"><TrendLoading /></div>
    </div>
  );
}

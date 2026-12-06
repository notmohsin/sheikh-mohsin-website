"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Section wrapper that stays opacity-100 in SSR and without JS, and plays a
 * subtle entrance animation when scrolled into view on the client.
 */
export default function CvRevealSection({
  id,
  ariaLabelledBy,
  className,
  children,
}: {
  id: string;
  ariaLabelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || revealed) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "cv-section scroll-mt-28 space-y-6 sm:scroll-mt-24 print:space-y-1",
        revealed &&
          "animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none print:animate-none",
        className,
      )}
    >
      {children}
    </section>
  );
}

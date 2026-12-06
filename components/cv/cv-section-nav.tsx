"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export const CV_NAV_SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "education", label: "Education" },
  { id: "experience", label: "Experience" },
  { id: "research", label: "Research" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "leadership", label: "Leadership" },
  { id: "awards", label: "Awards" },
] as const;

/**
 * Sticky horizontal jump bar + scrollspy for `/cv` sections.
 * Horizontally scrollable on narrow viewports so mobile never overflows.
 */
export default function CvSectionNav() {
  const [activeId, setActiveId] = useState<string>(CV_NAV_SECTIONS[0].id);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRatios.set(entry.target.id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(entry.target.id);
          }
        }

        let bestId: string | undefined;
        let bestRatio = -1;
        for (const section of CV_NAV_SECTIONS) {
          const ratio = visibleRatios.get(section.id);
          if (ratio !== undefined && ratio > bestRatio) {
            bestRatio = ratio;
            bestId = section.id;
          }
        }

        if (bestId) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-110px 0px -55% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const section of CV_NAV_SECTIONS) {
      const element = document.getElementById(section.id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="CV sections"
      className="sticky top-[3.25rem] z-30 -mx-4 border-y border-input/70 bg-card/95 px-4 py-2 backdrop-blur-xs sm:-mx-8 sm:px-8 md:-mx-10 md:px-10 print:hidden"
    >
      <ul className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
        {CV_NAV_SECTIONS.map((section) => {
          const active = activeId === section.id;
          return (
            <li
              key={section.id}
              className="shrink-0"
            >
              <a
                href={`#${section.id}`}
                aria-current={active ? "location" : undefined}
                onClick={() => setActiveId(section.id)}
                className={cn(
                  "block whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active ?
                    "bg-primary/15 text-primary-readable ring-1 ring-primary/40"
                  : "text-subtext hover:bg-input/30 hover:text-foreground",
                )}
              >
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { usePrefersReducedMotion } from "./cv-hooks";

/**
 * Wraps the Experience list with a left vertical progress track (`bg-border`)
 * and accent bar (`bg-accent`) that fills smoothly from 0% to 100% as the
 * user scrolls through the section (`print:hidden`).
 */
export default function CvExperienceTimeline({
  children,
}: {
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const bar = progressBarRef.current;
    const container = containerRef.current;
    if (!bar || !container) {
      return;
    }

    if (prefersReducedMotion) {
      bar.style.transform = "scaleY(1)";
      return;
    }

    let frameId = 0;

    const updateProgress = () => {
      frameId = 0;
      const rect = container.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const start = viewportHeight * 0.72;
      const total = Math.max(rect.height, 1);
      const passed = start - rect.top;
      const ratio = Math.min(1, Math.max(0, passed / total));
      bar.style.transform = `scaleY(${ratio.toFixed(4)})`;
    };

    const scheduleUpdate = () => {
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(updateProgress);
      }
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative pl-4 sm:pl-5 print:pl-0"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-0.5 w-0.5 overflow-hidden rounded-full bg-border print:hidden"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-top bg-accent will-change-transform"
          style={{
            transform: prefersReducedMotion ? "scaleY(1)" : "scaleY(0)",
          }}
        />
      </div>
      {children}
    </div>
  );
}

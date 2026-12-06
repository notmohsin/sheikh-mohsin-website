"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import type { CvRoleTag } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export type CvFilterValue = "all" | CvRoleTag;

const FILTER_OPTIONS: readonly { value: CvFilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "research", label: "Research" },
  { value: "software", label: "Software" },
  { value: "business", label: "Business" },
];

type CvFilterContextValue = {
  activeTag: CvFilterValue;
  setActiveTag: (tag: CvFilterValue) => void;
};

const CvFilterContext = createContext<CvFilterContextValue>({
  activeTag: "all",
  setActiveTag: () => {},
});

export function CvFilterProvider({ children }: { children: ReactNode }) {
  const [activeTag, setActiveTag] = useState<CvFilterValue>("all");

  return (
    <CvFilterContext.Provider value={{ activeTag, setActiveTag }}>
      {children}
    </CvFilterContext.Provider>
  );
}

export function useCvFilter() {
  return useContext(CvFilterContext);
}

export function matchesCvFilter(
  tags: readonly CvRoleTag[] | undefined,
  activeTag: CvFilterValue,
) {
  if (activeTag === "all") {
    return true;
  }

  return tags?.includes(activeTag) ?? false;
}

/** Keyboard-operable role filter chips for screen viewing (`print:hidden`). */
export function CvFilterBar() {
  const { activeTag, setActiveTag } = useCvFilter();

  return (
    <div
      role="group"
      aria-label="Filter CV entries by role"
      className="flex flex-wrap items-center gap-2 print:hidden"
    >
      <span className="text-xs text-muted-foreground">Filter:</span>
      {FILTER_OPTIONS.map((option) => {
        const selected = activeTag === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => setActiveTag(option.value)}
            className={cn(
              "cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
              selected ?
                "border-primary bg-primary text-primary-foreground"
              : "border-input/70 bg-card/70 text-subtext hover:border-accent hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Hides non-matching items on screen via CSS (`.cv-filter-hidden`) without
 * unmounting them, so `@media print` always prints every CV entry unfiltered.
 */
export function CvFilterGate({
  tags,
  as = "div",
  className,
  children,
}: {
  tags?: readonly CvRoleTag[];
  as?: "div" | "li";
  className?: string;
  children: ReactNode;
}) {
  const { activeTag } = useCvFilter();
  const visible = matchesCvFilter(tags, activeTag);
  const Tag = as;

  return (
    <Tag className={cn(className, !visible && "cv-filter-hidden")}>
      {children}
    </Tag>
  );
}

/** Shown on screen only when a filter leaves zero matching entries in a section. */
export function CvFilterEmptyState({
  allTags,
  sectionName,
}: {
  allTags: readonly (readonly CvRoleTag[] | undefined)[];
  sectionName: string;
}) {
  const { activeTag, setActiveTag } = useCvFilter();

  if (activeTag === "all") {
    return null;
  }

  const hasMatch = allTags.some((tags) => matchesCvFilter(tags, activeTag));
  if (hasMatch) {
    return null;
  }

  return (
    <p className="text-xs text-muted-foreground print:hidden">
      No {sectionName} entries tagged &ldquo;{activeTag}&rdquo;.{" "}
      <button
        type="button"
        onClick={() => setActiveTag("all")}
        className="cursor-pointer text-accent-readable underline decoration-accent-readable/40 underline-offset-4 hover:decoration-accent-readable"
      >
        Show all
      </button>
    </p>
  );
}

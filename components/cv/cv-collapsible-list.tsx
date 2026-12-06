"use client";

import { useState, type ReactNode } from "react";

import { useIsClient } from "./cv-hooks";
import { cn } from "@/lib/utils";

export type CollapsibleBulletItem = {
  key: string;
  node: ReactNode;
};

/**
 * Renders all bullets in SSR and print (`hidden print:list-item`), collapsing
 * bullets beyond `initialCount` on the client until expanded.
 */
export default function CvCollapsibleList({
  items,
  initialCount = 2,
  listClassName,
}: {
  items: readonly CollapsibleBulletItem[];
  initialCount?: number;
  listClassName?: string;
}) {
  const isClient = useIsClient();
  const [expanded, setExpanded] = useState(false);

  if (items.length === 0) {
    return null;
  }

  const canCollapse = items.length > initialCount;
  const hiddenCount = items.length - initialCount;

  return (
    <>
      <ul className={listClassName}>
        {items.map((item, index) => {
          const isHiddenOnScreen =
            isClient && canCollapse && !expanded && index >= initialCount;

          return (
            <li
              key={item.key}
              className={cn(isHiddenOnScreen && "hidden print:list-item")}
            >
              {item.node}
            </li>
          );
        })}
      </ul>
      {isClient && canCollapse && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-sm text-xs text-accent-readable underline decoration-accent-readable/40 underline-offset-4 transition-colors hover:decoration-accent-readable print:hidden"
        >
          {expanded ? "Show fewer" : `Show ${hiddenCount} more`}
        </button>
      )}
    </>
  );
}

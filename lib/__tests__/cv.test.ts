import { describe, expect, it } from "vitest";

import { buildSitemapEntries } from "@/app/sitemap";
import {
  EXPERIENCE,
  LEADERSHIP,
  PROJECTS,
  RESEARCH,
  SEO,
} from "../content/site";
import type { CvRoleTag } from "../content/types";
import { CV_PATH, PRIMARY_RESUME_PATH, WEB_CV_PATH } from "../cv";
import { dateStringToUtcDate } from "../diary/metadata";

const VALID_ROLE_TAGS: ReadonlySet<CvRoleTag> = new Set([
  "research",
  "software",
  "business",
]);

describe("cv configuration and metadata", () => {
  it("defines valid public PDF paths", () => {
    expect(WEB_CV_PATH).toBe("/cv-web.pdf");
    expect(CV_PATH).toBe("/cv.pdf");
    expect(PRIMARY_RESUME_PATH).toMatch(/^\/resumes\/.+\.pdf$/);
  });

  it("uses only valid, non-empty role tags in site content", () => {
    const taggedEntries = [
      ...EXPERIENCE.map((item) => ({
        label: `${item.company} — ${item.role}`,
        tags: item.tags,
      })),
      ...PROJECTS.map((item) => ({
        label: item.title,
        tags: item.tags,
      })),
      ...RESEARCH.map((item) => ({
        label: item.title,
        tags: item.tags,
      })),
      ...LEADERSHIP.map((item) => ({
        label: item.organization,
        tags: item.tags,
      })),
    ];

    expect(taggedEntries.some((entry) => Boolean(entry.tags?.length))).toBe(
      true,
    );

    for (const entry of taggedEntries) {
      if (!entry.tags) {
        continue;
      }
      expect(entry.tags.length, entry.label).toBeGreaterThan(0);
      expect(new Set(entry.tags).size, entry.label).toBe(entry.tags.length);
      for (const tag of entry.tags) {
        expect(VALID_ROLE_TAGS.has(tag), `${entry.label}: ${tag}`).toBe(true);
      }
    }
  });

  it("includes /cv in the generated sitemap with SEO.updatedAt", () => {
    const entries = buildSitemapEntries({
      diaryEntries: [],
      cvLastModified: new Date("2026-06-14T12:34:56.000Z"),
    });
    const cvEntry = entries.find((entry) => entry.url === `${SEO.url}/cv`);

    expect(cvEntry).toBeDefined();
    expect(cvEntry?.lastModified).toEqual(dateStringToUtcDate(SEO.updatedAt));
  });
});

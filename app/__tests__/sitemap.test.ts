import { describe, expect, it } from "vitest";

import {
  getAllDiaryEntries,
  getPublishedDiaryEntries,
} from "@/lib/diary/entries";
import { SEO } from "@/lib/content/site";
import { dateStringToUtcDate } from "@/lib/diary/metadata";

import sitemap, { buildSitemapEntries } from "../sitemap";

describe("sitemap", () => {
  it("includes published diary entries and excludes drafts", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    const allEntries = await getAllDiaryEntries();
    const publishedEntries = await getPublishedDiaryEntries();

    for (const entry of publishedEntries) {
      expect(urls).toContain(`${SEO.url}/diary/${entry.slug}`);
    }

    for (const entry of allEntries.filter((entry) => entry.draft)) {
      expect(urls).not.toContain(`${SEO.url}/diary/${entry.slug}`);
    }
  });

  it("uses content update dates for generated sitemap entries", () => {
    const cvLastModified = new Date("2026-06-14T12:34:56.000Z");
    const entries = buildSitemapEntries({
      cvLastModified,
      diaryEntries: [
        {
          slug: "published-entry",
          updatedAt: "2026-06-08",
          tags: ["home", "kashmir"],
        },
        {
          slug: "older-entry",
          updatedAt: "2026-06-02",
          tags: ["home"],
        },
      ],
    });
    const urls = entries.map((entry) => entry.url);
    const diaryIndex = entries.find(
      (entry) => entry.url === `${SEO.url}/diary`,
    );
    const publishedEntry = entries.find(
      (entry) => entry.url === `${SEO.url}/diary/published-entry`,
    );
    const cvPage = entries.find((entry) => entry.url === `${SEO.url}/cv`);
    const cvPdf = entries.find((entry) => entry.url === `${SEO.url}/cv.pdf`);

    expect(urls).toEqual(
      expect.arrayContaining([
        SEO.url,
        `${SEO.url}/experience`,
        `${SEO.url}/projects`,
        `${SEO.url}/credits`,
        `${SEO.url}/now`,
        `${SEO.url}/uses`,
        `${SEO.url}/music`,
        `${SEO.url}/guestbook`,
        `${SEO.url}/cv`,
        `${SEO.url}/cv.pdf`,
        `${SEO.url}/diary`,
        `${SEO.url}/diary/published-entry`,
        `${SEO.url}/diary/older-entry`,
        `${SEO.url}/diary/tags`,
        `${SEO.url}/diary/tags/home`,
        `${SEO.url}/diary/tags/kashmir`,
      ]),
    );
    expect(
      entries.find((entry) => entry.url === `${SEO.url}/diary/tags/home`)
        ?.lastModified,
    ).toEqual(dateStringToUtcDate("2026-06-08"));
    expect(urls).not.toContain(`${SEO.url}/pdf`);
    expect(urls).not.toContain(`${SEO.url}/terminal`);
    expect(urls).not.toContain(`${SEO.url}/resumes`);
    expect(diaryIndex?.lastModified).toEqual(dateStringToUtcDate("2026-06-08"));
    expect(publishedEntry?.lastModified).toEqual(
      dateStringToUtcDate("2026-06-08"),
    );
    expect(cvPage?.lastModified).toEqual(dateStringToUtcDate(SEO.updatedAt));
    expect(cvPdf?.lastModified).toEqual(cvLastModified);
  });
});

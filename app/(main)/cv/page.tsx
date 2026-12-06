import type { Metadata } from "next";

import CvActions from "@/components/cv/cv-actions";
import {
  CvFilterBar,
  CvFilterProvider,
} from "@/components/cv/cv-filter-context";
import CvHeader from "@/components/cv/cv-header";
import CvSectionNav from "@/components/cv/cv-section-nav";
import {
  CvAwardsSection,
  CvEducationSection,
  CvExperienceSection,
  CvLeadershipSection,
  CvProjectsSection,
  CvResearchSection,
  CvSkillsSection,
  CvSummarySection,
} from "@/components/cv/cv-sections";
import {
  ABOUT,
  AWARDS,
  EDUCATION,
  EXPERIENCE,
  PRIOR_EDUCATION,
  SEO,
  SKILLS,
  SOCIALS,
} from "@/lib/content/site";
import { dateStringToIsoDateTime } from "@/lib/diary/metadata";

const description = `Curriculum Vitae of ${ABOUT.name} — ${ABOUT.role} at ${EDUCATION[0]?.institution ?? "FLAME University"}. ${SEO.description}`;

export const metadata: Metadata = {
  title: "CV",
  description,
  alternates: { canonical: "/cv" },
  robots: { index: true, follow: true },
  openGraph: {
    title: `CV | ${ABOUT.name}`,
    description,
    url: "/cv",
    type: "profile",
  },
};

function buildStructuredData() {
  const emailLink = SOCIALS.find((link) => link.href.startsWith("mailto:"));
  const email = emailLink ? emailLink.href.slice("mailto:".length) : undefined;
  const sameAs = SOCIALS.filter(
    (link) =>
      link.href.startsWith("http://") || link.href.startsWith("https://"),
  ).map((link) => link.href);

  const [currentEducation, ...otherEducation] = EDUCATION;
  const affiliation =
    currentEducation ?
      {
        "@type": "CollegeOrUniversity",
        name: currentEducation.institution,
      }
    : undefined;

  const alumniOf = [
    ...otherEducation.map((entry) => ({
      "@type": "CollegeOrUniversity",
      name: entry.institution,
    })),
    ...PRIOR_EDUCATION.map((entry) => ({
      "@type": "EducationalOrganization",
      name: entry.institution,
    })),
  ];

  const worksFor = [
    ...new Set(
      EXPERIENCE.filter((item) => item.period.includes("Present")).map(
        (item) => item.company,
      ),
    ),
  ].map((company) => ({
    "@type": "Organization",
    name: company,
  }));

  const knowsAbout = [
    ...new Set([...Object.values(SKILLS).flat(), ...SEO.areas]),
  ];

  const awards = AWARDS.map(
    (award) => `${award.title} (${award.year}): ${award.result}`,
  );

  const personSchema = {
    "@type": "Person",
    "@id": `${SEO.url}/#person`,
    name: ABOUT.name,
    url: SEO.url,
    ...(email ? { email } : {}),
    jobTitle: ABOUT.role,
    description: SEO.description,
    sameAs,
    homeLocation: {
      "@type": "Place",
      name: ABOUT.location,
    },
    ...(affiliation ? { affiliation } : {}),
    ...(alumniOf.length > 0 ? { alumniOf } : {}),
    ...(worksFor.length > 0 ? { worksFor } : {}),
    knowsAbout,
    ...(awards.length > 0 ? { award: awards } : {}),
  };

  const profilePageSchema = {
    "@type": "ProfilePage",
    "@id": `${SEO.url}/cv#profile-page`,
    url: `${SEO.url}/cv`,
    name: `CV | ${ABOUT.name}`,
    description,
    dateModified: dateStringToIsoDateTime(SEO.updatedAt),
    mainEntity: {
      "@id": `${SEO.url}/#person`,
    },
  };

  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [personSchema, profilePageSchema],
  }).replace(/</g, "\\u003c");
}

export default function CvPage() {
  const structuredData = buildStructuredData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <div className="cv-document space-y-8 print:space-y-1.5">
        <CvActions />
        <CvHeader />
        <CvSectionNav />

        <CvFilterProvider>
          <div className="space-y-12 print:space-y-1.5">
            <CvFilterBar />
            <CvSummarySection />
            <CvEducationSection />
            <CvExperienceSection />
            <CvResearchSection />
            <CvProjectsSection />
            <CvSkillsSection />
            <CvLeadershipSection />
            <CvAwardsSection />
          </div>
        </CvFilterProvider>
      </div>
    </>
  );
}

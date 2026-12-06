import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";

import CvCollapsibleList from "./cv-collapsible-list";
import CvExperienceTimeline from "./cv-experience-timeline";
import { CvFilterEmptyState, CvFilterGate } from "./cv-filter-context";
import CvRevealSection from "./cv-reveal";
import ExperienceDescription from "@/components/experience-description";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { renderInline } from "@/components/ui/inline-text";
import OrgMark, { OrgName } from "@/components/ui/org-mark";
import {
  formatPeriod,
  sectionMetaClassName,
  sectionRowClassName,
  timelineBodyClassName,
  timelineCellClassName,
  timelineTailClassName,
  wireHeadingClassName,
} from "@/components/ui/section";
import {
  ABOUT,
  AWARDS,
  COURSEWORK,
  EDUCATION,
  EXPERIENCE,
  LEADERSHIP,
  PRIOR_EDUCATION,
  PROJECTS,
  RESEARCH,
  SKILLS,
} from "@/lib/content/site";
import type {
  CvRoleTag,
  ExperienceItem,
  LeadershipItem,
  ProjectItem,
  ResearchItem,
} from "@/lib/content/types";
import { groupExperienceByCompany } from "@/lib/experience";
import { cn, externalLinkProps } from "@/lib/utils";

const KIND_LABELS: Record<ResearchItem["kind"], string> = {
  preprint: "preprint",
  thesis: "thesis",
  presentation: "talk",
  interest: "interest",
};

const STATUS_LABELS: Record<NonNullable<ResearchItem["status"]>, string> = {
  preprint: "preprint",
  completed: "completed",
  presented: "presented",
  "in-progress": "in progress",
};

const cvRowClassName = cn(sectionRowClassName, "print:block");

const cvRowContentClassName = "min-w-0 xl:col-start-2 xl:row-start-1";

const cvRowMetaClassName = cn(
  sectionMetaClassName,
  "xl:order-none xl:col-start-1 xl:row-start-1 print:float-right print:ml-4 print:whitespace-nowrap print:pt-0 print:text-right print:text-[7.25pt] print:leading-snug",
);

const cvCardLiftClassName =
  "transition-[transform,border-color] duration-200 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 print:transform-none";

function CvSectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2
      id={id}
      className={cn(
        wireHeadingClassName,
        "cv-section-heading text-lg sm:text-xl print:text-[10pt]",
      )}
    >
      {title}
    </h2>
  );
}

function Authors({ authors }: { authors: string }) {
  return authors.split(ABOUT.name).map((part, index) => (
    <span key={`${part}-${index}`}>
      {index > 0 && (
        <span className="font-semibold text-foreground print:text-black">
          {ABOUT.name}
        </span>
      )}
      {part}
    </span>
  ));
}

function periodNamesRoles(entry: LeadershipItem) {
  return entry.roles.some((role) => entry.period.includes(role));
}

function buildExperienceBullets(job: ExperienceItem) {
  return job.description.map((item) => ({
    key: `${job.company}-${job.role}-${item}`,
    node: (
      <ExperienceDescription
        text={item}
        links={job.textLinks}
      />
    ),
  }));
}

export function CvSummarySection() {
  return (
    <CvRevealSection
      id="summary"
      ariaLabelledBy="summary-heading"
    >
      <CvSectionHeading
        id="summary-heading"
        title="Summary"
      />
      <div className="max-w-[74ch] space-y-3 text-sm leading-relaxed text-foreground sm:text-[0.9375rem] print:max-w-none print:space-y-0.5 print:text-[7.5pt] print:leading-snug">
        <p>{renderInline(ABOUT.bio)}</p>
        {ABOUT.intro?.map((paragraph) => (
          <p key={paragraph}>{renderInline(paragraph)}</p>
        ))}
      </div>
    </CvRevealSection>
  );
}

export function CvEducationSection() {
  return (
    <CvRevealSection
      id="education"
      ariaLabelledBy="education-heading"
    >
      <CvSectionHeading
        id="education-heading"
        title="Education & Coursework"
      />

      <ol className="space-y-8 print:space-y-1.5">
        {EDUCATION.map((edu) => (
          <li
            key={`${edu.institution}-${edu.period}`}
            className={cn("cv-entry group/tl", cvRowClassName)}
          >
            <p className={cn(cvRowMetaClassName, "xl:pt-1")}>
              {formatPeriod(edu.period)}
            </p>

            <div
              className={cn(
                cvRowContentClassName,
                timelineCellClassName,
                timelineTailClassName[8],
                "cv-timeline-cell",
              )}
            >
              <div className="flex items-start gap-3 print:gap-0">
                <OrgMark
                  name={edu.institution}
                  className="mt-0.5 print:hidden"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold leading-snug text-primary-readable sm:text-lg print:text-[8.25pt]">
                    <OrgName name={edu.institution} />
                  </h3>
                  <p className="text-sm leading-6 text-foreground print:text-[7.5pt] print:leading-tight">
                    {edu.degree}
                    <span className="hidden text-muted-foreground print:inline">
                      {" "}
                      — {edu.location}
                    </span>
                  </p>
                  <p className="text-xs leading-5 text-muted-foreground print:hidden">
                    {edu.location}
                  </p>
                </div>
              </div>

              <CvCollapsibleList
                items={edu.details.map((detail) => ({
                  key: detail,
                  node: detail,
                }))}
                listClassName={cn(
                  timelineBodyClassName,
                  "mt-3 max-w-[72ch] list-outside list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-foreground marker:text-muted-foreground print:ml-0 print:mt-0.5 print:max-w-none print:space-y-0 print:pl-4 print:text-[7.1pt] print:leading-[1.18]",
                )}
              />
            </div>
          </li>
        ))}

        {PRIOR_EDUCATION.map((edu) => (
          <li
            key={`${edu.institution}-${edu.period}`}
            className={cn("cv-entry group/tl", cvRowClassName)}
          >
            <p className={cn(cvRowMetaClassName, "xl:pt-1")}>
              {formatPeriod(edu.period)}
            </p>

            <div
              className={cn(
                cvRowContentClassName,
                timelineCellClassName,
                timelineTailClassName[8],
                "cv-timeline-cell",
              )}
            >
              <div className="flex items-start gap-3 print:gap-0">
                <OrgMark
                  name={edu.institution}
                  className="mt-0.5 print:hidden"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-bold leading-snug text-primary-readable print:text-[8.25pt]">
                    <OrgName name={edu.institution} />
                  </h3>
                  <p className="text-sm leading-6 text-foreground print:text-[7.5pt] print:leading-tight">
                    {edu.degree}
                  </p>
                </div>
              </div>

              <CvCollapsibleList
                items={edu.details.map((detail) => ({
                  key: detail,
                  node: detail,
                }))}
                listClassName={cn(
                  timelineBodyClassName,
                  "mt-3 max-w-[72ch] list-outside list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-foreground marker:text-muted-foreground print:ml-0 print:mt-0.5 print:max-w-none print:space-y-0 print:pl-4 print:text-[7.1pt] print:leading-[1.18]",
                )}
              />
            </div>
          </li>
        ))}
      </ol>

      {COURSEWORK.length > 0 && (
        <div className={cn("cv-entry", cvRowClassName, "print:block")}>
          <h3
            className={cn(
              sectionMetaClassName,
              "xl:order-none xl:col-start-1 xl:row-start-1 text-sm font-bold text-primary-readable print:mb-0.5 print:text-left print:text-[7.5pt]",
            )}
          >
            Selected coursework
          </h3>
          <ul
            className={cn(
              cvRowContentClassName,
              "grid min-w-0 grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 print:block print:space-y-0.5",
            )}
          >
            {COURSEWORK.map((course) => (
              <li
                key={`${course.code}-${course.title}`}
                className="space-y-1 print:space-y-0"
              >
                <h4 className="text-sm font-bold leading-snug text-primary-readable print:inline print:text-[7pt]">
                  {course.link ?
                    <Link
                      href={course.link}
                      {...externalLinkProps(course.link)}
                      className="inline-flex items-baseline gap-1 underline decoration-primary-readable/30 underline-offset-4 hover:decoration-primary-readable"
                    >
                      {course.title}
                      <IconArrowUpRight
                        className="size-3 self-center text-accent-readable print:hidden"
                        aria-hidden="true"
                      />
                    </Link>
                  : course.title}
                </h4>
                <span className="hidden print:inline print:text-[7pt]">
                  {" "}
                  —{" "}
                </span>
                <p className="text-xs leading-relaxed text-subtext print:inline print:text-[6.8pt] print:leading-[1.15]">
                  <span className="font-semibold text-muted-foreground print:text-black">
                    ({course.code})
                  </span>{" "}
                  {course.artifact}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </CvRevealSection>
  );
}

export function CvExperienceSection() {
  const groups = groupExperienceByCompany(EXPERIENCE);
  const allExperienceTags = EXPERIENCE.map((item) => item.tags);

  return (
    <CvRevealSection
      id="experience"
      ariaLabelledBy="experience-heading"
    >
      <CvSectionHeading
        id="experience-heading"
        title="Experience"
      />

      <CvFilterEmptyState
        allTags={allExperienceTags}
        sectionName="experience"
      />

      <CvExperienceTimeline>
        <ol className="space-y-8 print:space-y-1.5">
          {groups.map((group) => {
            if (group.roles.length === 1) {
              const job = group.roles[0];
              return (
                <CvFilterGate
                  key={`${group.company}-${group.period}`}
                  as="li"
                  tags={job.tags}
                  className={cn(
                    "cv-entry group/tl rounded-md px-2 py-1 -mx-2 hover:bg-card/60 print:m-0 print:p-0",
                    cvCardLiftClassName,
                    cvRowClassName,
                  )}
                >
                  <p className={cn(cvRowMetaClassName, "xl:pt-1")}>
                    {formatPeriod(job.period)}
                  </p>

                  <div
                    className={cn(
                      cvRowContentClassName,
                      timelineCellClassName,
                      timelineTailClassName[8],
                      "cv-timeline-cell",
                    )}
                  >
                    <div className="flex items-start gap-3 print:gap-0">
                      <OrgMark
                        name={job.company}
                        className="mt-0.5 print:hidden"
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold leading-snug text-primary-readable sm:text-lg print:text-[8.25pt]">
                          <OrgName name={job.company} />
                        </h3>
                        <p className="text-sm leading-6 text-subtext print:text-[7.5pt] print:font-medium print:leading-tight">
                          {job.role}
                        </p>
                      </div>
                    </div>

                    <CvCollapsibleList
                      items={buildExperienceBullets(job)}
                      listClassName={cn(
                        timelineBodyClassName,
                        "mt-3 max-w-[72ch] list-outside list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-foreground marker:text-muted-foreground print:ml-0 print:mt-0.5 print:max-w-none print:space-y-0 print:pl-4 print:text-[7.1pt] print:leading-[1.18]",
                      )}
                    />
                  </div>
                </CvFilterGate>
              );
            }

            const groupTags: CvRoleTag[] = [
              ...new Set(group.roles.flatMap((role) => role.tags ?? [])),
            ];

            return (
              <CvFilterGate
                key={`${group.company}-${group.period}`}
                as="li"
                tags={groupTags}
                className={cn(
                  "group/tl rounded-md px-2 py-1 -mx-2 hover:bg-card/60 print:m-0 print:p-0",
                  cvCardLiftClassName,
                  cvRowClassName,
                )}
              >
                <p className={cn(cvRowMetaClassName, "xl:pt-1")}>
                  {formatPeriod(group.period)}
                </p>

                <div
                  className={cn(
                    cvRowContentClassName,
                    timelineCellClassName,
                    timelineTailClassName[8],
                    "cv-timeline-cell",
                  )}
                >
                  <div className="flex items-start gap-3 print:gap-0 print:break-after-avoid">
                    <OrgMark
                      name={group.company}
                      className="mt-0.5 print:hidden"
                    />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold leading-snug text-primary-readable sm:text-lg print:text-[8.25pt]">
                        <OrgName name={group.company} />
                      </h3>
                      <p className="text-xs leading-5 text-subtext print:hidden">
                        {group.roles.length} roles
                      </p>
                    </div>
                  </div>

                  <ol
                    className={cn(
                      "mt-4 space-y-6 print:mt-0.5 print:space-y-1",
                      timelineBodyClassName,
                      "print:ml-0",
                    )}
                  >
                    {group.roles.map((job) => (
                      <CvFilterGate
                        key={`${job.role}-${job.period}`}
                        as="li"
                        tags={job.tags}
                        className="cv-entry relative"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[31px] top-1.5 size-2.5 rounded-full border-2 border-accent bg-card print:hidden"
                        />
                        <div className="print:flex print:items-baseline print:justify-between print:gap-4">
                          <h4 className="text-[0.9375rem] font-semibold leading-snug text-foreground print:text-[7.5pt]">
                            {job.role}
                          </h4>
                          <p className="text-xs leading-6 text-muted-foreground print:shrink-0 print:text-[7.25pt] print:leading-tight">
                            {formatPeriod(job.period)}
                          </p>
                        </div>

                        <CvCollapsibleList
                          items={buildExperienceBullets(job)}
                          listClassName="mt-2 max-w-[72ch] list-outside list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-foreground marker:text-muted-foreground print:mt-0.5 print:max-w-none print:space-y-0 print:pl-4 print:text-[7.1pt] print:leading-[1.18]"
                        />
                      </CvFilterGate>
                    ))}
                  </ol>
                </div>
              </CvFilterGate>
            );
          })}
        </ol>
      </CvExperienceTimeline>
    </CvRevealSection>
  );
}

export function CvResearchSection() {
  const allResearchTags = RESEARCH.map((item) => item.tags);

  return (
    <CvRevealSection
      id="research"
      ariaLabelledBy="research-heading"
    >
      <CvSectionHeading
        id="research-heading"
        title="Research"
      />

      <CvFilterEmptyState
        allTags={allResearchTags}
        sectionName="research"
      />

      <ol className="space-y-6 print:space-y-1">
        {RESEARCH.map((paper) => (
          <CvFilterGate
            key={`${paper.kind}-${paper.title}-${paper.year}`}
            as="li"
            tags={paper.tags}
            className={cn(
              "cv-entry rounded-md border border-transparent px-2 py-1.5 -mx-2 hover:border-border/80 hover:bg-card/60 print:m-0 print:block print:border-0 print:p-0",
              cvCardLiftClassName,
              cvRowClassName,
            )}
          >
            <div
              className={cn(
                cvRowContentClassName,
                "max-w-[72ch] space-y-1.5 print:max-w-none print:space-y-0",
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 print:flex-nowrap print:gap-2">
                <div className="flex flex-wrap items-baseline gap-2 print:gap-1">
                  <h3 className="text-[0.9375rem] font-bold leading-snug text-primary-readable print:text-[7.5pt]">
                    {paper.title}
                  </h3>
                  {paper.status && (
                    <Badge
                      variant="status"
                      size="xs"
                      className="print:border print:border-black/40 print:bg-transparent print:px-1 print:py-0 print:text-[6pt] print:text-black"
                    >
                      {STATUS_LABELS[paper.status]}
                    </Badge>
                  )}
                  {paper.citationAuthors && (
                    <span className="hidden text-[7pt] text-subtext print:inline">
                      — <Authors authors={paper.citationAuthors} />
                    </span>
                  )}
                </div>
                <span className="hidden shrink-0 text-[7pt] text-muted-foreground print:inline">
                  {paper.year} · {KIND_LABELS[paper.kind]}
                </span>
              </div>

              {paper.citationAuthors && (
                <p className="text-xs text-subtext print:hidden">
                  <Authors authors={paper.citationAuthors} />
                </p>
              )}

              <p className="text-sm leading-relaxed text-foreground print:text-[6.8pt] print:leading-[1.14]">
                {renderInline(paper.summary)}
                {paper.links && paper.links.length > 0 && (
                  <span className="hidden print:inline">
                    {" "}
                    {paper.links.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        {...externalLinkProps(link.href)}
                        className="ml-1 font-semibold underline"
                      >
                        [{link.label}]
                      </Link>
                    ))}
                  </span>
                )}
              </p>

              {paper.links && paper.links.length > 0 && (
                <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5 text-xs font-semibold print:hidden">
                  {paper.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        {...externalLinkProps(link.href)}
                        className="inline-flex items-center gap-1 rounded-sm text-accent-readable underline decoration-accent-readable/30 underline-offset-4 transition-colors hover:decoration-accent-readable"
                      >
                        {link.label}
                        <IconArrowUpRight
                          className="size-3.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <p
              className={cn(
                cvRowMetaClassName,
                "flex gap-3 xl:flex-col xl:gap-0 print:hidden",
              )}
            >
              <span>{paper.year}</span>
              <span>{KIND_LABELS[paper.kind]}</span>
            </p>
          </CvFilterGate>
        ))}
      </ol>
    </CvRevealSection>
  );
}

function CvProjectCard({ project }: { project: ProjectItem }) {
  const [primaryLink, ...extraLinks] = project.links;

  return (
    <Card
      variant="content"
      className={cn(
        "cv-entry gap-2.5 border border-border/70 bg-card/70 p-4 ring-0 hover:border-accent print:gap-0 print:rounded-none print:border-0 print:bg-transparent print:p-0",
        cvCardLiftClassName,
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 print:gap-3">
        <div className="flex flex-wrap items-baseline gap-2 print:gap-1.5">
          <h3 className="text-base font-bold leading-snug text-primary-readable print:text-[7.5pt]">
            {primaryLink ?
              <Link
                href={primaryLink.href}
                {...externalLinkProps(primaryLink.href)}
                className="inline-flex items-baseline gap-1 underline decoration-primary-readable/30 underline-offset-4 transition-colors hover:decoration-primary-readable"
              >
                {project.title}
                <IconArrowUpRight
                  className="size-4 self-center print:hidden"
                  aria-hidden="true"
                />
              </Link>
            : project.title}
          </h3>
          {project.stack && project.stack.length > 0 && (
            <span className="hidden text-[6.75pt] text-muted-foreground print:inline">
              [{project.stack.join(", ")}]
            </span>
          )}
        </div>

        {project.highlights && project.highlights.length > 0 && (
          <p className="text-xs text-muted-foreground print:text-[6.75pt]">
            {project.highlights.join(", ")}
          </p>
        )}
      </div>

      {project.summary && (
        <p className="text-sm font-medium leading-snug text-foreground print:hidden">
          {project.summary}
        </p>
      )}

      <p className="text-[0.8125rem] leading-relaxed text-subtext print:text-[6.8pt] print:leading-[1.14]">
        {project.summary && (
          <span className="hidden font-medium text-foreground print:inline">
            {project.summary}{" "}
          </span>
        )}
        {project.description}
        {extraLinks.length > 0 && (
          <span className="hidden print:inline">
            {" "}
            {extraLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                {...externalLinkProps(link.href)}
                className="ml-1 font-semibold underline"
              >
                [{link.label}]
              </Link>
            ))}
          </span>
        )}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 print:hidden">
        {project.stack && project.stack.length > 0 && (
          <ul
            aria-label="Built with"
            className="flex flex-wrap gap-1.5"
          >
            {project.stack.map((item) => (
              <li key={`${project.title}-${item}`}>
                <Badge className="bg-input/25 px-1.5 py-0.5 text-[11px]">
                  {item}
                </Badge>
              </li>
            ))}
          </ul>
        )}

        {extraLinks.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-accent-readable">
            {extraLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  {...externalLinkProps(link.href)}
                  className="inline-flex items-center gap-1 underline decoration-accent-readable/30 underline-offset-4 hover:decoration-accent-readable"
                >
                  {link.label}
                  <IconArrowUpRight
                    className="size-3.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

export function CvProjectsSection() {
  const allProjectTags = PROJECTS.map((item) => item.tags);

  return (
    <CvRevealSection
      id="projects"
      ariaLabelledBy="projects-heading"
    >
      <CvSectionHeading
        id="projects-heading"
        title="Projects"
      />

      <CvFilterEmptyState
        allTags={allProjectTags}
        sectionName="projects"
      />

      <ul className="space-y-4 print:space-y-1">
        {PROJECTS.map((project) => (
          <CvFilterGate
            key={project.title}
            as="li"
            tags={project.tags}
          >
            <CvProjectCard project={project} />
          </CvFilterGate>
        ))}
      </ul>
    </CvRevealSection>
  );
}

export function CvSkillsSection() {
  const categories = Object.entries(SKILLS);

  return (
    <CvRevealSection
      id="skills"
      ariaLabelledBy="skills-heading"
    >
      <CvSectionHeading
        id="skills-heading"
        title="Skills"
      />

      <dl className="-mt-2 divide-y divide-border print:mt-0 print:space-y-0.5 print:divide-y-0">
        {categories.map(([name, items]) => (
          <div
            key={name}
            className={cn(
              "cv-entry",
              sectionRowClassName,
              "gap-y-2 py-3.5 print:block print:py-0",
            )}
          >
            <dt
              className={cn(
                sectionMetaClassName,
                "text-sm font-bold text-primary-readable print:inline print:text-[7.5pt] print:after:content-[':_']",
              )}
            >
              {name}
            </dt>
            <dd className="min-w-0 print:inline">
              <ul className="flex flex-wrap gap-1.5 print:inline print:text-[7.25pt]">
                {items.map((skill, index) => (
                  <li
                    key={skill}
                    className="rounded-sm border border-border bg-card/70 px-2 py-0.5 text-xs leading-5 text-foreground transition-colors hover:border-accent hover:text-primary-readable print:inline print:rounded-none print:border-0 print:bg-transparent print:p-0 print:text-[6.8pt] print:leading-[1.15]"
                  >
                    {skill}
                    {index < items.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="hidden print:inline"
                      >
                        ,{" "}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </CvRevealSection>
  );
}

export function CvLeadershipSection() {
  const allLeadershipTags = LEADERSHIP.map((item) => item.tags);

  return (
    <CvRevealSection
      id="leadership"
      ariaLabelledBy="leadership-heading"
    >
      <CvSectionHeading
        id="leadership-heading"
        title="Leadership"
      />

      <CvFilterEmptyState
        allTags={allLeadershipTags}
        sectionName="leadership"
      />

      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-x-5 print:gap-y-1.5">
        {LEADERSHIP.map((entry) => (
          <CvFilterGate
            key={`${entry.organization}-${entry.period}`}
            as="li"
            tags={entry.tags}
            className={cn(
              "cv-entry rounded-md border border-border/70 bg-card/70 p-4 hover:border-accent print:rounded-none print:border-0 print:bg-transparent print:p-0",
              cvCardLiftClassName,
            )}
          >
            <div className="space-y-1.5 print:space-y-0.5">
              <div className="flex items-start gap-3 print:gap-0">
                <OrgMark
                  name={entry.organization}
                  className="print:hidden"
                />
                <div className="min-w-0 flex-1">
                  <div className="print:flex print:items-baseline print:justify-between print:gap-2">
                    <h3 className="text-[0.9375rem] font-bold leading-snug text-primary-readable print:text-[7.75pt]">
                      <OrgName name={entry.organization} />
                    </h3>
                    <p className="hidden text-[7pt] text-muted-foreground print:block print:shrink-0">
                      {formatPeriod(entry.period)}
                    </p>
                  </div>
                  <p className="text-xs leading-5 text-subtext print:text-[7.25pt] print:leading-tight">
                    <span className="print:hidden">
                      {periodNamesRoles(entry) ?
                        formatPeriod(entry.period)
                      : `${entry.roles.join(", ")}, ${formatPeriod(entry.period)}`
                      }
                    </span>
                    <span className="hidden print:inline">
                      {entry.roles.join(", ")}
                    </span>
                  </p>
                </div>
              </div>
              {entry.description && (
                <p className="pt-1 text-sm leading-relaxed text-foreground print:pt-0 print:text-[6.8pt] print:leading-[1.14]">
                  {entry.description}
                </p>
              )}
            </div>
          </CvFilterGate>
        ))}
      </ul>
    </CvRevealSection>
  );
}

export function CvAwardsSection() {
  return (
    <CvRevealSection
      id="awards"
      ariaLabelledBy="awards-heading"
    >
      <CvSectionHeading
        id="awards-heading"
        title="Awards & Scholarships"
      />

      <ul className="space-y-4 print:grid print:grid-cols-2 print:gap-x-5 print:gap-y-1 print:space-y-0">
        {AWARDS.map((award) => (
          <li
            key={`${award.title}-${award.year}`}
            className={cn(
              "cv-entry rounded-md px-2 py-1 -mx-2 hover:bg-card/60 print:m-0 print:block print:p-0",
              cvCardLiftClassName,
              cvRowClassName,
            )}
          >
            <div
              className={cn(cvRowContentClassName, "space-y-1 print:space-y-0")}
            >
              <div className="print:flex print:items-baseline print:justify-between print:gap-2">
                <h3 className="text-[0.9375rem] font-bold leading-snug text-primary-readable print:text-[7.75pt]">
                  {award.link ?
                    <Link
                      href={award.link.href}
                      {...externalLinkProps(award.link.href)}
                      className="inline-flex items-center gap-1 underline decoration-primary-readable/30 underline-offset-4 hover:decoration-primary-readable"
                    >
                      {award.title}
                      <IconArrowUpRight
                        className="size-3.5 print:hidden"
                        aria-hidden="true"
                      />
                    </Link>
                  : award.title}
                </h3>
                <span className="hidden text-[7pt] text-muted-foreground print:inline">
                  {award.year}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-foreground print:text-[7.25pt] print:leading-[1.2]">
                {award.result}
              </p>
            </div>
            <p className={cn(cvRowMetaClassName, "print:hidden")}>
              {award.year}
            </p>
          </li>
        ))}
      </ul>
    </CvRevealSection>
  );
}

import Link from "next/link";
import { IconMapPin, IconWorld } from "@tabler/icons-react";

import { ABOUT, SEO, SOCIALS } from "@/lib/content/site";
import { externalLinkProps } from "@/lib/utils";

function formatSocialDisplay(label: string, href: string) {
  if (href.startsWith("mailto:")) {
    return href.slice("mailto:".length);
  }
  if (href.includes("github.com/")) {
    return href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  }
  return label;
}

export default function CvHeader() {
  const email = SOCIALS.find((link) => link.href.startsWith("mailto:"));
  const otherSocials = SOCIALS.filter(
    (link) => !link.href.startsWith("mailto:"),
  );
  const portfolioHost = SEO.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const contactLinks = [
    ...(email ?
      [
        {
          label: formatSocialDisplay(email.label, email.href),
          href: email.href,
          Icon: email.icon,
        },
      ]
    : []),
    ...otherSocials.map((link) => ({
      label: formatSocialDisplay(link.label, link.href),
      href: link.href,
      Icon: link.icon,
    })),
    {
      label: portfolioHost,
      href: SEO.url,
      Icon: IconWorld,
    },
  ];

  return (
    <header className="space-y-3 border-l-2 border-accent pl-4 print:space-y-0.5 print:border-b print:border-l-0 print:border-black print:pb-1.5 print:pl-0">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between print:flex-row print:items-baseline print:justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl print:text-[14pt] print:leading-tight print:text-black">
          {ABOUT.name}
        </h1>
        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground print:text-[8pt]">
          <IconMapPin
            className="size-3.5 shrink-0 print:hidden"
            aria-hidden="true"
          />
          <span>{ABOUT.location}</span>
        </p>
      </div>

      <p className="text-sm font-medium text-foreground print:text-[8.25pt] print:leading-snug">
        {ABOUT.role}
      </p>

      <ul
        aria-label="Contact and profile links"
        className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-subtext print:flex print:flex-wrap print:gap-x-3 print:gap-y-0 print:text-[7.5pt]"
      >
        {contactLinks.map((item) => {
          const Icon = item.Icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                {...externalLinkProps(item.href)}
                className="inline-flex items-center gap-1.5 rounded-sm text-accent-readable underline decoration-accent-readable/35 underline-offset-4 transition-colors hover:decoration-accent-readable print:text-black"
              >
                <Icon
                  className="size-3.5 shrink-0 print:hidden"
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </header>
  );
}

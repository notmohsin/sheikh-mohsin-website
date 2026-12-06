"use client";

import Link from "next/link";
import { IconDownload, IconPrinter } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { CV_DOWNLOAD_FILENAME, WEB_CV_PATH } from "@/lib/cv";

/** Top utility row for `/cv`: back link, PDF download, and browser print. */
export default function CvActions() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
      <Button
        nativeButton={false}
        render={<Link href="/" />}
        variant="link"
        className="text-xs"
      >
        <span aria-hidden="true">←</span>
        <span className="underline">../home</span>
      </Button>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          nativeButton={false}
          render={
            <a
              href={WEB_CV_PATH}
              download={CV_DOWNLOAD_FILENAME}
            />
          }
          variant="default"
          size="sm"
        >
          <IconDownload
            className="size-3.5"
            aria-hidden="true"
          />
          <span>Download PDF</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => window.print()}
        >
          <IconPrinter
            className="size-3.5"
            aria-hidden="true"
          />
          <span>Print</span>
        </Button>
      </div>
    </div>
  );
}

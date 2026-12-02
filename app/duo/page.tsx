import type { Metadata } from "next";
import { DuoClient } from "components/duo/duo-client";

// The Black Friday 2026 offer page, now an "offer has ended" page. Four sent
// emails still link here. Kept out of search and out of the sitemap.
export const metadata: Metadata = {
  title: "The Daily Ritual Duo",
  description:
    "The Daily Ritual Duo offer has ended. The Ritual and the Protein Powder are both still here at their normal prices.",
  robots: { index: false, follow: false },
};

export default function DuoPage() {
  return <DuoClient />;
}

import { IbmProjectDetails } from "@/components";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/projects/plagiarism-detection",
  title: "Plagiarism Detection Platform at IBM",
  description:
    "Ranj Sidhu leads the team at IBM behind a public sector platform that detects plagiarism with lexical, semantic and discrepancy analysis.",
});

export default function PlagiarismDetectionPage() {
  return <IbmProjectDetails slug="plagiarism-detection" />;
}

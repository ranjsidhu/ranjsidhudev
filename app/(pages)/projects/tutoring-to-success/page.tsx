import { ProjectDetails } from "@/components";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/projects/tutoring-to-success",
  title: "Tutoring To Success: Tutoring Agency Website",
  description:
    "How Ranj Sidhu designed and built a mobile-friendly Next.js website for a local tutoring agency, to showcase its services and help families get in touch.",
});

export default function TutoringToSuccessPage() {
  return (
    <ProjectDetails
      slug="tutoring-to-success"
      tagline="Empowering students through personalised education."
      description="A custom website for a local tutoring agency, designed to build trust, showcase success stories, and make it easy for families to connect with qualified tutors."
      benefits={[
        "Professional, trustworthy online presence",
        "Easy-to-use booking and contact system",
        "Showcases student success stories and testimonials",
        "Mobile-friendly design for parents on the go",
        "Clear presentation of services and expertise",
      ]}
      work="I designed and developed a website that reflects the agency's commitment to quality education, making it easy for families to find the right tutor for their needs."
    />
  );
}

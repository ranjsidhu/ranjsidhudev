import { ProjectDetails } from "@/components";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/projects/stellar-recruitment",
  title: "Stellar Recruitment: Bespoke Recruitment System",
  description:
    "How Ranj Sidhu designed and built a bespoke recruitment system in Next.js and PostgreSQL, with candidate management and admin and recruiter dashboards.",
});

export default function StellarRecruitmentPage() {
  return (
    <ProjectDetails
      slug="stellar-recruitment"
      tagline="Bespoke recruitment software, crafted for business impact."
      description="A custom recruitment system, designed and developed from the ground up for a client in the recruitment industry. Every feature, workflow, and interface was tailored to their unique business processes and goals."
      benefits={[
        "Built to match the client's exact requirements and branding",
        "Streamlines hiring and candidate management for their team",
        "Secure, reliable, and easy to use for all staff",
        "Enables better decision-making with clear dashboards and reporting",
        "Scalable foundation for future growth",
      ]}
      work="I worked closely with the client to understand their needs, map out workflows, and deliver a robust, user-friendly solution. The result: a system that fits seamlessly into their business and delivers real value every day."
    />
  );
}

import { IbmProjectDetails } from "@/components";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/projects/generative-ai-chatbot",
  title: "Public Sector Generative AI Chatbot at IBM",
  description:
    "How Ranj Sidhu helped take a public sector generative AI chatbot at IBM from its first days to nationwide delivery, part of the way as its only developer.",
});

export default function GenerativeAiChatbotPage() {
  return <IbmProjectDetails slug="generative-ai-chatbot" />;
}

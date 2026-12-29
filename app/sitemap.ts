import type { MetadataRoute } from "next";
import { IBM_PROJECTS, PROJECTS, SITE_URL } from "@/constants";

/** Every page. Only the fields Google reads, and only when they're true. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/about",
    "/projects",
    ...[...IBM_PROJECTS, ...PROJECTS].map(({ slug }) => `/projects/${slug}`),
    "/contact",
    "/security",
  ].map((path) => ({ url: new URL(path, SITE_URL).href }));
}

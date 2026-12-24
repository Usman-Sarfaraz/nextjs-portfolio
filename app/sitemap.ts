import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/metadata";
import { workProjects } from "@/lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteConfig.url, changeFrequency: "monthly", priority: 1 },
    { url: new URL("/playground", siteConfig.url).toString(), changeFrequency: "monthly", priority: 0.6 },
    ...workProjects.map((project) => ({ url: new URL(`/work/${project.id}`, siteConfig.url).toString(), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}

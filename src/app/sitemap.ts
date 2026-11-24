import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.haba.in";

  const routes = [
    "/",
    "/about",
    "/programs",
    "/coaches",
    "/gallery",
    "/testimonials",
    "/location",
    "/book-trial",
    "/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "/" ? 1 : 0.8,
  }));
}

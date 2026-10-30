import { cacheLife, cacheTag } from "next/cache";
import { newsFeed } from "@/lib/seo/rss";
import { withFallback } from "@/lib/strapi/fallback";
import { getLatestNews } from "@/services/news.service";

/** Últimas 20 por fecha (sin anteponer las fijadas). Prerenderizado; el webhook lo regenera. */
async function feed(): Promise<string> {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  return newsFeed(await withFallback(() => getLatestNews(20), [], "noticias (RSS)"));
}

export async function GET() {
  return new Response(await feed(), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

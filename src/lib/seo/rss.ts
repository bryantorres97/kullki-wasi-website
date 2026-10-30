import { absoluteUrl, ORGANIZATION } from "./metadata";
import type { NewsItem } from "@/types/domain/news";

/** Escapa texto para XML (títulos y resúmenes llegan del CMS). */
export const xmlEscape = (s: string) =>
  s.replace(
    /[<>&'"]/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!,
  );

/** `YYYY-MM-DD` → fecha RFC 822 a mediodía de Ecuador (evita que cambie de día por zona). */
const rfc822 = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00-05:00`).toUTCString();

/** RSS 2.0 de noticias, para que la radio y las redes lo consuman. */
export function newsFeed(items: readonly NewsItem[]): string {
  const channelUrl = absoluteUrl("/noticias");
  const entries = items
    .map((item) => {
      const url = absoluteUrl(item.href);
      return [
        "    <item>",
        `      <title>${xmlEscape(item.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${rfc822(item.publishedOn)}</pubDate>`,
        `      <category>${xmlEscape(item.categoryLabel)}</category>`,
        item.excerpt ? `      <description>${xmlEscape(item.excerpt)}</description>` : null,
        item.cover
          ? `      <enclosure url="${xmlEscape(item.cover.src)}" type="${item.cover.mime ?? "image/jpeg"}" length="0" />`
          : null,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Noticias · ${xmlEscape(ORGANIZATION.shortName)}</title>
    <link>${channelUrl}</link>
    <description>Campañas, comunicados y eventos de la ${xmlEscape(ORGANIZATION.name.replace(/\.$/, ""))}.</description>
    <language>es-EC</language>
    <atom:link href="${absoluteUrl("/noticias/feed.xml")}" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>
`;
}

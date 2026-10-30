import { describe, expect, it } from "vitest";
import type { NewsItem } from "@/types/domain/news";
import { newsFeed, xmlEscape } from "./rss";

const item = (over: Partial<NewsItem> = {}): NewsItem => ({
  id: "1",
  slug: "becas",
  title: "Becas & premios <2026>",
  href: "/noticias/becas",
  excerpt: 'Participa "ya"',
  body: "",
  category: "campana",
  categoryLabel: "Campaña",
  publishedOn: "2026-07-15",
  pinned: false,
  attachments: [],
  seo: {},
  ...over,
});

describe("xmlEscape", () => {
  it("escapa los cinco caracteres reservados", () => {
    expect(xmlEscape(`<a href="x">&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&apos;&lt;/a&gt;",
    );
  });
});

describe("newsFeed", () => {
  const xml = newsFeed([
    item(),
    item({ slug: "otra", href: "/noticias/otra", excerpt: undefined }),
  ]);

  it("es RSS 2.0 con canal y self link", () => {
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('rel="self"');
    expect(xml).toContain("<language>es-EC</language>");
  });

  it("un item por noticia, con texto escapado y URL absoluta", () => {
    expect(xml.match(/<item>/g)).toHaveLength(2);
    expect(xml).toContain("<title>Becas &amp; premios &lt;2026&gt;</title>");
    expect(xml).toMatch(/<link>https?:\/\/[^<]+\/noticias\/becas<\/link>/);
    expect(xml).toContain("<description>Participa &quot;ya&quot;</description>");
  });

  it("la fecha no cambia de día por la zona horaria", () => {
    expect(xml).toContain("<pubDate>Wed, 15 Jul 2026 17:00:00 GMT</pubDate>");
  });

  it("sin resumen no emite description vacía", () => {
    const second = xml.split("<item>")[2]!;
    expect(second).not.toContain("<description>");
  });
});

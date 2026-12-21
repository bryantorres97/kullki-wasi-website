import { describe, expect, it } from "vitest";
import { historyChapters } from "./institutional-pages";

describe("historyChapters", () => {
  it("cuenta la historia en orden y cierra con los años de servicio de hoy", () => {
    const chapters = historyChapters(23);
    expect(chapters.map((c) => c.year)).toEqual([2002, 2003, 2013, 2026]);
    expect(chapters.at(-1)?.title).toBe("23 años, en el segmento 1");
  });
});

import { describe, expect, it } from "vitest";
import { PLACEHOLDER_PARAM, paramsFrom } from "./static-params";

describe("paramsFrom", () => {
  it("un parámetro por valor", () => {
    expect(paramsFrom("slug", ["a", "b"])).toEqual([{ slug: "a" }, { slug: "b" }]);
  });

  it("nunca devuelve una lista vacía", () => {
    expect(paramsFrom("categoria", [])).toEqual([{ categoria: PLACEHOLDER_PARAM }]);
  });
});

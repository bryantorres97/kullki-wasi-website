import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidateTag } from "next/cache";
import { POST } from "./route";

const SECRET = "secreto-de-prueba";

const request = (
  body: unknown,
  headers: Record<string, string> = { "x-revalidate-secret": SECRET },
) =>
  new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => {
  vi.stubEnv("REVALIDATE_SECRET", SECRET);
  vi.mocked(revalidateTag).mockClear();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/revalidate", () => {
  it("secreto incorrecto → 401 y no invalida nada", async () => {
    const res = await POST(request({ model: "home-page" }, { "x-revalidate-secret": "otro" }));
    expect(res.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("sin secreto configurado → 503", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await POST(request({ model: "home-page" }))).status).toBe(503);
  });

  it("acepta el secreto como Bearer", async () => {
    const res = await POST(request({ model: "home-page" }, { authorization: `Bearer ${SECRET}` }));
    expect(res.status).toBe(200);
  });

  it("publicar un producto invalida `products` y su slug con stale-while-revalidate", async () => {
    const res = await POST(
      request({ event: "entry.publish", model: "product", entry: { slug: "consumo" } }),
    );
    expect(await res.json()).toEqual({
      revalidated: true,
      tags: ["products", "product:consumo"],
      unmapped: false,
    });
    expect(revalidateTag).toHaveBeenCalledWith("products", "max");
    expect(revalidateTag).toHaveBeenCalledWith("product:consumo", "max");
  });

  it("modelo desconocido → 200 con `unmapped: true` y un aviso en el log", async () => {
    const res = await POST(request({ event: "entry.update", model: "nuevo-tipo" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ revalidated: false, tags: [], unmapped: true });
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('"nuevo-tipo"'));
  });

  it("cuerpo que no es JSON → 400", async () => {
    expect((await POST(request("no-json"))).status).toBe(400);
  });
});

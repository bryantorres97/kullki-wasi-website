import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { z } from "zod";
import { getStrapiData, StrapiContractError, StrapiHttpError, StrapiNetworkError } from "./client";
import { resetEnvCache } from "@/config/env";

/**
 * El bug que estos tests fijan: el `throw` con el mensaje específico de Strapi estaba
 * DENTRO del `try`, así que su propio `catch` lo capturaba y lo reemplazaba por
 * "No se pudo conectar con el servidor". Resultado: todo 404/403/500 del CMS se reportaba
 * como caída de red, y el diagnóstico de incidentes era imposible.
 */
describe("getStrapiData", () => {
  beforeEach(() => {
    resetEnvCache();
    vi.stubEnv("STRAPI_URL", "https://cms.ejemplo.test");
    vi.stubEnv("STRAPI_API_TOKEN", "token-de-prueba");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("devuelve los datos cuando la respuesta es exitosa", async () => {
    const payload = { data: { id: 1, titulo: "hola" }, meta: { pagination: {} } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => payload }));

    await expect(getStrapiData("/api/prueba")).resolves.toEqual(payload);
  });

  it("propaga el mensaje real de Strapi en un error HTTP, no el de red", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        statusText: "Not Found",
        json: async () => ({
          error: { status: 404, name: "NotFoundError", message: "Not Found", details: {} },
        }),
      }),
    );

    await expect(getStrapiData("/api/inexistente")).rejects.toThrow(StrapiHttpError);
    await expect(getStrapiData("/api/inexistente")).rejects.toThrow("Not Found");
    // La regresión concreta: NO debe convertirse en el mensaje de red.
    await expect(getStrapiData("/api/inexistente")).rejects.not.toThrow(
      "No se pudo conectar con el servidor",
    );
  });

  it("expone el status HTTP para poder distinguir 404 de 500", async () => {
    for (const status of [403, 404, 500, 503]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          status,
          statusText: "Error",
          json: async () => ({
            error: { status, name: "E", message: `fallo ${status}`, details: {} },
          }),
        }),
      );

      const error = await getStrapiData("/api/x").catch((e) => e);
      expect(error).toBeInstanceOf(StrapiHttpError);
      expect((error as StrapiHttpError).status).toBe(status);
      expect((error as StrapiHttpError).endpoint).toBe("/api/x");
    }
  });

  it("cae a statusText cuando Strapi no devuelve JSON de error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        statusText: "Bad Gateway",
        json: async () => {
          throw new Error("no es JSON");
        },
      }),
    );

    await expect(getStrapiData("/api/x")).rejects.toThrow("Bad Gateway");
  });

  it("lanza StrapiNetworkError solo cuando el fetch falla de verdad", async () => {
    const causa = new TypeError("fetch failed");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(causa));

    const error = await getStrapiData("/api/x").catch((e) => e);
    expect(error).toBeInstanceOf(StrapiNetworkError);
    expect(error).not.toBeInstanceOf(StrapiHttpError);
    expect((error as Error).message).toContain("No se pudo conectar");
    expect((error as Error).cause).toBe(causa);
  });

  it("se autentica con el token read-only como Bearer", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ data: null, meta: {} }) });
    vi.stubGlobal("fetch", fetchMock);

    await getStrapiData("/api/x");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://cms.ejemplo.test/api/x",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer token-de-prueba" }),
      }),
    );
  });

  it("no fija opciones de caché de fetch: la caché vive en los services", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ data: null, meta: {} }) });
    vi.stubGlobal("fetch", fetchMock);

    await getStrapiData("/api/x");

    const [, init] = fetchMock.mock.calls[0]!;
    expect(init).not.toHaveProperty("next");
  });

  it("falla con un mensaje accionable si falta el token", async () => {
    resetEnvCache();
    vi.stubEnv("STRAPI_API_TOKEN", "");
    vi.stubGlobal("fetch", vi.fn());

    await expect(getStrapiData("/api/x")).rejects.toThrow("STRAPI_API_TOKEN");
  });
});

/**
 * Resiliencia añadida en la fase 1: timeout, reintento y validación de contrato.
 *
 * El caso que motiva `StrapiContractError`: renombrar un campo en Strapi producía un
 * `TypeError` anónimo dentro de un mapper —"Cannot read properties of null"— sin decir qué
 * endpoint ni qué campo. Estos tests fijan que ahora el error nombra ambos.
 */
describe("getStrapiData · resiliencia", () => {
  beforeEach(() => {
    resetEnvCache();
    vi.stubEnv("STRAPI_URL", "https://cms.ejemplo.test");
    vi.stubEnv("STRAPI_API_TOKEN", "token-de-prueba");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const ok = (data: unknown) => ({ ok: true, json: async () => ({ data, meta: {} }) });
  const fail = (status: number) => ({
    ok: false,
    status,
    statusText: "Error",
    json: async () => ({ error: { status, name: "E", message: `fallo ${status}`, details: {} } }),
  });

  it("valida contra el esquema y nombra el campo que no cuadra", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ id: 1, titulo: "sin slug" })));

    const schema = z.object({ id: z.number(), slug: z.string() });
    const error = await getStrapiData("/api/x", { schema }).catch((e) => e);

    expect(error).toBeInstanceOf(StrapiContractError);
    expect(error.endpoint).toBe("/api/x");
    expect(error.issues.join(" ")).toContain("slug");
    // El mensaje debe ser accionable por sí solo, sin abrir el stack.
    expect(error.message).toContain("/api/x");
    expect(error.message).toContain("slug");
  });

  it("devuelve los datos ya validados cuando el esquema encaja", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ id: 1, slug: "balances" })));

    const schema = z.object({ id: z.number(), slug: z.string() });
    const respuesta = await getStrapiData("/api/x", { schema });

    expect(respuesta.data).toEqual({ id: 1, slug: "balances" });
  });

  it("reintenta los 5xx transitorios y se queda con la respuesta buena", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(fail(503))
      .mockResolvedValueOnce(fail(502))
      .mockResolvedValueOnce(ok({ id: 7 }));
    vi.stubGlobal("fetch", fetchMock);

    const respuesta = await getStrapiData<{ id: number }>("/api/x");

    expect(respuesta.data).toEqual({ id: 7 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("NO reintenta un 404: es una respuesta definitiva sobre el contenido", async () => {
    const fetchMock = vi.fn().mockResolvedValue(fail(404));
    vi.stubGlobal("fetch", fetchMock);

    await expect(getStrapiData("/api/x")).rejects.toBeInstanceOf(StrapiHttpError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("convierte un timeout en error de red, no lo deja escapar crudo", async () => {
    const timeout = new DOMException("The operation was aborted", "TimeoutError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(timeout));

    const error = await getStrapiData("/api/x").catch((e) => e);

    expect(error).toBeInstanceOf(StrapiNetworkError);
    expect(error.endpoint).toBe("/api/x");
  });

  it("envuelve también un cuerpo ilegible: el timeout cubre el streaming de la respuesta", async () => {
    // Regresión concreta: al vivir `response.json()` fuera del try, un timeout durante la
    // lectura del cuerpo escapaba como TimeoutError crudo, sin endpoint y sin reintento.
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new DOMException("aborted", "TimeoutError");
        },
      }),
    );

    const error = await getStrapiData("/api/x").catch((e) => e);
    expect(error).toBeInstanceOf(StrapiNetworkError);
    expect(error.endpoint).toBe("/api/x");
  });

  it("aplica un timeout acotado a cada intento", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok(null));
    vi.stubGlobal("fetch", fetchMock);

    await getStrapiData("/api/x");

    const [, init] = fetchMock.mock.calls[0]!;
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});

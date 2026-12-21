import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetEnvCache } from "@/config/env";
import { submitComplaint, submitContactMessage, submitJobApplication } from "./forms.service";

/**
 * `fetch` simulado que enruta por URL: Turnstile, subida y creación de entradas.
 * Devuelve las peticiones hechas para poder comprobar qué llegó a Strapi.
 */
function stubNetwork({ turnstile = true, strapiStatus = 201 } = {}) {
  const calls: { url: string; body?: unknown }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : init?.body;
      calls.push({ url, body });
      const json = (data: unknown, status = 200) => ({
        ok: status < 400,
        status,
        statusText: "",
        json: async () => data,
      });
      if (url.includes("turnstile")) return json({ success: turnstile });
      if (url.endsWith("/api/upload")) return json([{ id: 77 }]);
      if (strapiStatus >= 400) return json({ error: { message: "detalle interno" } }, strapiStatus);
      return json({ data: { documentId: "x", ticket: "QR-20261029-0001" } }, 201);
    }),
  );
  return calls;
}

const ctx = { ip: "203.0.113.7", userAgent: "vitest", turnstileToken: "token" };
let ipCounter = 0;
/** IP distinta por test para que el límite en memoria no se arrastre entre ellos. */
const freshCtx = () => ({ ...ctx, ip: `198.51.100.${++ipCounter}` });

const complaint = {
  type: "reclamo",
  fullName: "Ana Pérez",
  idNumber: "1710034065",
  email: "ana@correo.ec",
  description: "Cobro duplicado.",
};

beforeEach(() => {
  resetEnvCache();
  vi.stubEnv("STRAPI_URL", "http://localhost:1337");
  vi.stubEnv("STRAPI_API_TOKEN", "read");
  vi.stubEnv("STRAPI_FORMS_TOKEN", "forms");
  vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("submitComplaint", () => {
  it("crea la queja con metadatos privados y devuelve el ticket del CMS", async () => {
    const calls = stubNetwork();
    const result = await submitComplaint(complaint, null, freshCtx());
    expect(result).toEqual({ ok: true, ticket: "QR-20261029-0001" });
    const created = calls.find((c) => c.url.endsWith("/api/complaints"));
    expect(created?.body).toMatchObject({
      data: { type: "reclamo", ip: expect.any(String), userAgent: "vitest" },
    });
  });

  it("sube el adjunto antes y enlaza su id", async () => {
    const calls = stubNetwork();
    const pdf = new File(["%PDF"], "c.pdf", { type: "application/pdf" });
    await submitComplaint(complaint, pdf, freshCtx());
    expect(calls.map((c) => c.url.replace(/^.*(turnstile|\/api\/\w+).*$/, "$1"))).toEqual([
      "turnstile",
      "/api/upload",
      "/api/complaints",
    ]);
    expect(calls.at(-1)?.body).toMatchObject({ data: { attachment: 77 } });
  });

  it("datos inválidos: errores por campo, sin llamar a Turnstile ni a Strapi", async () => {
    const calls = stubNetwork();
    const result = await submitComplaint({ ...complaint, email: "no" }, null, freshCtx());
    expect(result).toEqual({ ok: false, errors: { email: "Ingresa un correo válido." } });
    expect(calls).toHaveLength(0);
  });

  it("honeypot relleno: responde ok sin enviar nada", async () => {
    const calls = stubNetwork();
    expect(
      await submitComplaint(complaint, null, { ...freshCtx(), honeypot: "http://spam" }),
    ).toEqual({ ok: true });
    expect(calls).toHaveLength(0);
  });

  it("Turnstile rechazado: no se crea la entrada", async () => {
    const calls = stubNetwork({ turnstile: false });
    const result = await submitComplaint(complaint, null, freshCtx());
    expect(result.ok).toBe(false);
    expect(calls.some((c) => c.url.includes("/api/complaints"))).toBe(false);
  });

  it("un error de Strapi no se filtra al socio", async () => {
    stubNetwork({ strapiStatus: 500 });
    const result = await submitComplaint(complaint, null, freshCtx());
    expect(result.ok).toBe(false);
    expect(JSON.stringify(result)).not.toContain("detalle interno");
  });

  it("adjunto con formato no admitido: error en el campo, sin subirlo", async () => {
    const calls = stubNetwork();
    const exe = new File(["MZ"], "x.exe", { type: "application/x-msdownload" });
    const result = await submitComplaint(complaint, exe, freshCtx());
    expect(result).toEqual({ ok: false, errors: { attachment: expect.stringMatching(/Formato/) } });
    expect(calls.some((c) => c.url.endsWith("/api/upload"))).toBe(false);
  });
});

describe("submitContactMessage", () => {
  it("no envía al CMS la aceptación de privacidad: no es un campo suyo", async () => {
    const calls = stubNetwork();
    const message = { name: "Luis", email: "l@x.ec", message: "Hola", consent: "on" };
    expect(await submitContactMessage(message, freshCtx())).toEqual({ ok: true });
    const created = calls.find((c) => c.url.endsWith("/api/contact-messages"));
    expect(created?.body).toMatchObject({ data: { name: "Luis", message: "Hola" } });
    expect(created?.body).not.toHaveProperty("data.consent");
  });

  it("la agencia va escrita en el mensaje: el token de formularios no puede relacionarla", async () => {
    const calls = stubNetwork();
    const message = {
      name: "Luis",
      email: "l@x.ec",
      message: "Hola",
      agency: "Ambato Izamba",
      consent: "on",
    };
    await submitContactMessage(message, freshCtx());
    const created = calls.find((c) => c.url.endsWith("/api/contact-messages"));
    expect(created?.body).toMatchObject({ data: { message: "Agencia: Ambato Izamba\n\nHola" } });
    expect(created?.body).not.toHaveProperty("data.agency");
  });
});

describe("límite por IP", () => {
  it("el sexto envío en un minuto se rechaza", async () => {
    stubNetwork();
    const same = freshCtx();
    const message = { name: "Luis", email: "l@x.ec", message: "Hola", consent: "on" };
    for (let i = 0; i < 5; i++) expect((await submitContactMessage(message, same)).ok).toBe(true);
    const sixth = await submitContactMessage(message, same);
    expect(sixth).toEqual({ ok: false, errors: { form: expect.stringMatching(/Demasiados/) } });
  });
});

describe("submitJobApplication", () => {
  it("exige la hoja de vida", async () => {
    stubNetwork();
    const result = await submitJobApplication(
      { fullName: "Ana", email: "a@x.ec" },
      null,
      freshCtx(),
    );
    expect(result).toEqual({ ok: false, errors: { cv: "Adjunta el archivo." } });
  });
});

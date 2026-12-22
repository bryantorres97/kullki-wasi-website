import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "./security-headers";

const directive = (csp: string, name: string) =>
  csp.split("; ").find((part) => part.split(" ")[0] === name);

const keys = (options: Parameters<typeof securityHeaders>[0]) =>
  securityHeaders(options).map((header) => header.key);

describe("cabeceras de seguridad", () => {
  it("permite los archivos del CMS como imagen y en el visor de PDF", () => {
    const csp = contentSecurityPolicy({ mediaOrigin: "https://cdn.ejemplo.com" });
    expect(directive(csp, "img-src")).toContain("https://cdn.ejemplo.com");
    expect(directive(csp, "frame-src")).toContain("https://cdn.ejemplo.com");
    expect(directive(csp, "script-src")).not.toContain("https://cdn.ejemplo.com");
  });

  it("sin CDN configurado no deja valores vacíos", () => {
    expect(contentSecurityPolicy({})).not.toMatch(/undefined| {2}/);
  });

  it("solo admite eval en desarrollo", () => {
    expect(contentSecurityPolicy({ isDev: true })).toContain("'unsafe-eval'");
    expect(contentSecurityPolicy({})).not.toContain("'unsafe-eval'");
  });

  it("solo obliga a HTTPS cuando el dominio declarado lo usa", () => {
    const https = { siteUrl: "https://www.kullkiwasi.com.ec" };
    expect(keys(https)).toContain("Strict-Transport-Security");
    expect(contentSecurityPolicy(https)).toContain("upgrade-insecure-requests");

    for (const siteUrl of [undefined, "", "http://localhost:3000"]) {
      expect(keys({ siteUrl })).not.toContain("Strict-Transport-Security");
      expect(contentSecurityPolicy({ siteUrl })).not.toContain("upgrade-insecure-requests");
    }
  });
});

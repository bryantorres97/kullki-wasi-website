import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";
import {
  COMPLAINT_ATTACHMENT,
  complaintInput,
  contactInput,
  fileError,
  isValidCedula,
} from "./schemas";

describe("isValidCedula", () => {
  it("acepta cédulas con dígito verificador correcto", () => {
    // Cédulas sintéticas con verificador correcto, no de personas reales.
    for (const c of ["1710034065", "1800000000", "0102030400"]) {
      expect(isValidCedula(c), c).toBe(true);
    }
  });

  it("rechaza verificador, provincia o tercer dígito inválidos", () => {
    expect(isValidCedula("1710034066")).toBe(false);
    expect(isValidCedula("2510034065")).toBe(false);
    expect(isValidCedula("1770034065")).toBe(false);
    expect(isValidCedula("171003406")).toBe(false);
  });
});

describe("complaintInput", () => {
  const base = {
    type: "queja",
    fullName: " Ana Pérez ",
    idNumber: "1710034065",
    email: "ANA@Correo.EC",
    description: "No me entregaron el comprobante.",
  };

  it("normaliza y acepta una queja válida", () => {
    expect(complaintInput.parse(base)).toMatchObject({
      fullName: "Ana Pérez",
      email: "ana@correo.ec",
    });
  });

  it("acepta pasaporte y RUC; rechaza una cédula mal escrita", () => {
    expect(complaintInput.safeParse({ ...base, idNumber: "ab123456" }).success).toBe(true);
    expect(complaintInput.safeParse({ ...base, idNumber: "1710034065001" }).success).toBe(true);
    expect(complaintInput.safeParse({ ...base, idNumber: "1710034066" }).success).toBe(false);
  });

  it("un id de agencia vacío del <select> equivale a ninguno", () => {
    expect(complaintInput.parse({ ...base, agency: "" }).agency).toBeUndefined();
    expect(complaintInput.safeParse({ ...base, agency: "no-es-un-id" }).success).toBe(false);
  });
});

describe("contactInput", () => {
  it("teléfono opcional pero, si viene, plausible", () => {
    const ok = { name: "Luis", email: "l@x.ec", message: "Hola", consent: "on" };
    expect(contactInput.safeParse({ ...ok, phone: "" }).success).toBe(true);
    expect(contactInput.safeParse({ ...ok, phone: "(03) 282-1090" }).success).toBe(true);
    expect(contactInput.safeParse({ ...ok, phone: "12" }).success).toBe(false);
  });

  it("exige aceptar la privacidad y respeta los topes del CMS", () => {
    const ok = { name: "Luis", email: "l@x.ec", message: "Hola", consent: "on" };
    expect(contactInput.safeParse({ ...ok, consent: "" }).success).toBe(false);
    expect(contactInput.safeParse({ ...ok, message: "a".repeat(2801) }).success).toBe(false);
    expect(contactInput.safeParse({ ...ok, subject: "a".repeat(151) }).success).toBe(false);
  });
});

describe("fileError", () => {
  const file = (size: number, type: string) => new File([new Uint8Array(size)], "a", { type });

  it("tamaño y formato", () => {
    expect(fileError(file(1000, "application/pdf"), COMPLAINT_ATTACHMENT)).toBeNull();
    expect(fileError(file(0, "application/pdf"), COMPLAINT_ATTACHMENT)).toMatch(/vacío/);
    expect(fileError(file(6 * 1024 * 1024, "application/pdf"), COMPLAINT_ATTACHMENT)).toMatch(
      /tamaño/,
    );
    expect(fileError(file(10, "application/zip"), COMPLAINT_ATTACHMENT)).toMatch(/Formato/);
  });
});

describe("createRateLimiter", () => {
  it("permite `limit` intentos por ventana y por clave", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.allow("ip", 0)).toBe(true);
    expect(limiter.allow("ip", 10)).toBe(true);
    expect(limiter.allow("ip", 20)).toBe(false);
    expect(limiter.allow("otra", 20)).toBe(true);
    expect(limiter.allow("ip", 1001)).toBe(true);
  });
});

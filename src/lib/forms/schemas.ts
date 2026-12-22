import { z } from "zod";

/**
 * Esquemas de los formularios públicos. Los comparten el formulario (validación en el
 * navegador, fase 9) y `forms.service` (validación en el servidor, que es la que cuenta).
 * Los mensajes son los que ve el socio.
 */

// Zod compila validadores con `new Function` y, para saber si puede, lo prueba. La CSP lo bloquea en
// el navegador (sin consecuencias, pero queda registrado como infracción): se desactiva ahí.
if (typeof window !== "undefined") z.config({ jitless: true });

const MAX_FILE_MB = 5;

const trimmed = (max: number) => z.string().trim().max(max, `Máximo ${max} caracteres.`);
const required = (max: number, message = "Este campo es obligatorio.") =>
  trimmed(max).min(1, message);
const optional = (max: number) =>
  trimmed(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const email = z.string().trim().toLowerCase().email("Ingresa un correo válido.").max(254);

/** Teléfono ecuatoriano o internacional: 7–15 dígitos, con espacios, guiones, paréntesis o `+`. */
const phone = optional(20).refine(
  (v) => v === undefined || (/^\+?[\d\s()-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7),
  "Ingresa un teléfono válido.",
);

/** `documentId` de Strapi (24 caracteres alfanuméricos en minúscula). */
const documentId = z
  .string()
  .regex(/^[a-z0-9]{24}$/)
  .optional()
  .or(z.literal("").transform(() => undefined));

/**
 * Cédula ecuatoriana: 10 dígitos, provincia 01–24 (o 30 para extranjeros residentes),
 * tercer dígito < 6 y dígito verificador módulo 10.
 */
export function isValidCedula(value: string): boolean {
  if (!/^\d{10}$/.test(value)) return false;
  const province = Number(value.slice(0, 2));
  if (!((province >= 1 && province <= 24) || province === 30)) return false;
  if (Number(value[2]) >= 6) return false;
  const digits = [...value].map(Number);
  const sum = digits.slice(0, 9).reduce((acc, d, i) => {
    const n = i % 2 === 0 ? d * 2 : d;
    return acc + (n > 9 ? n - 9 : n);
  }, 0);
  return (10 - (sum % 10)) % 10 === digits[9];
}

/**
 * Identificación del reclamante: cédula (verificada), RUC (13 dígitos sobre una cédula o
 * sociedad) o pasaporte. Solo se exige el dígito verificador donde existe: rechazar un
 * pasaporte válido por no cumplir una regla ecuatoriana sería peor que aceptarlo.
 */
const idNumber = z
  .string()
  .trim()
  .toUpperCase()
  .refine((v) => {
    if (/^\d{10}$/.test(v)) return isValidCedula(v);
    if (/^\d{13}$/.test(v)) return v.endsWith("001");
    return /^[A-Z0-9]{6,20}$/.test(v);
  }, "Ingresa una cédula, RUC o pasaporte válido.");

/**
 * Topes de `contact-message` en Strapi (150 y 3000): por encima, el CMS rechaza el mensaje
 * entero. Al del mensaje se le reserva sitio para la línea de la agencia.
 */
export const CONTACT_LIMITS = { subject: 150, message: 2800, agency: 120 } as const;

export const contactInput = z.object({
  name: required(120),
  email,
  phone,
  subject: optional(CONTACT_LIMITS.subject),
  message: required(CONTACT_LIMITS.message, "Cuéntanos en qué podemos ayudarte."),
  /** Nombre de la agencia elegida, no su id: ver `submitContactMessage`. */
  agency: optional(CONTACT_LIMITS.agency),
  /** Aceptación de la política de privacidad. Se exige, pero no se guarda en el CMS. */
  consent: z.literal("on", "Debes aceptar la política de privacidad."),
});

export const complaintTypes = ["queja", "reclamo", "sugerencia"] as const;

export const complaintInput = z.object({
  type: z.enum(complaintTypes, "Elige el tipo de solicitud."),
  fullName: required(160),
  idNumber,
  email,
  phone,
  agency: documentId,
  product: optional(160),
  description: required(6000, "Describe lo sucedido."),
});

export const jobApplicationInput = z.object({
  jobOffer: documentId,
  fullName: required(160),
  email,
  phone,
  message: optional(3000),
});

export type ContactInput = z.input<typeof contactInput>;
export type ComplaintInput = z.input<typeof complaintInput>;
export type JobApplicationInput = z.input<typeof jobApplicationInput>;

// ───────────────────────────── Adjuntos ─────────────────────────────

export interface FileRule {
  maxBytes: number;
  /** MIME aceptados; el navegador los usa en `accept`, el servidor los vuelve a comprobar. */
  mime: readonly string[];
  label: string;
}

export const COMPLAINT_ATTACHMENT: FileRule = {
  maxBytes: MAX_FILE_MB * 1024 * 1024,
  mime: ["application/pdf", "image/jpeg", "image/png"],
  label: `PDF, JPG o PNG de hasta ${MAX_FILE_MB} MB`,
};

export const CV_FILE: FileRule = {
  maxBytes: MAX_FILE_MB * 1024 * 1024,
  mime: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  label: `PDF o Word de hasta ${MAX_FILE_MB} MB`,
};

/** `null` si el archivo es aceptable; si no, el mensaje para el socio. */
export function fileError(file: File, rule: FileRule): string | null {
  if (file.size === 0) return "El archivo está vacío.";
  if (file.size > rule.maxBytes) return `El archivo supera el tamaño máximo (${rule.label}).`;
  if (!rule.mime.includes(file.type)) return `Formato no admitido (${rule.label}).`;
  return null;
}

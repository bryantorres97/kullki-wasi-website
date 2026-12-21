import "server-only";
import { z, type ZodType } from "zod";
import { env } from "@/config/env";
import { PHONES } from "@/config/institution";
import { createStrapiEntry, uploadStrapiFile } from "@/lib/strapi/client";
import {
  COMPLAINT_ATTACHMENT,
  CV_FILE,
  complaintInput,
  contactInput,
  fileError,
  jobApplicationInput,
  type FileRule,
} from "@/lib/forms/schemas";
import { createRateLimiter } from "@/lib/forms/rate-limit";
import { verifyTurnstile } from "@/lib/forms/turnstile";

/**
 * Envío de los formularios públicos a Strapi.
 *
 * Lo llaman las server actions de la fase 9, que leen `headers()` (IP, user agent) y el
 * `FormData` y lo pasan aquí: este módulo no toca la petición, así que se puede testear.
 *
 * Orden de las barreras, de la más barata a la más cara: honeypot → límite por IP →
 * validación → Turnstile → subida del adjunto → creación. Nunca se expone un error
 * interno de Strapi: el socio ve un mensaje genérico y el detalle va al log.
 */

export type FormResult =
  { ok: true; ticket?: string } | { ok: false; errors: Record<string, string> };

export interface SubmissionContext {
  ip?: string;
  userAgent?: string;
  turnstileToken?: string | null;
  /** Campo trampa: invisible para personas, los bots lo rellenan. */
  honeypot?: string | null;
}

const GENERIC_ERROR = `No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos o llámanos al ${PHONES.main}.`;

const limiter = createRateLimiter({ limit: 5, windowMs: 60_000 });

const fail = (errors: Record<string, string>): FormResult => ({ ok: false, errors });

/** Primer error por campo, con la ruta como clave (`email`, `idNumber`…). */
function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    out[key] ??= issue.message;
  }
  return out;
}

/** Barreras comunes: o un resultado con el que responder ya (`stop`), o los datos validados. */
async function guard<T>(
  schema: ZodType<T>,
  input: unknown,
  ctx: SubmissionContext,
): Promise<{ stop: FormResult } | { data: T }> {
  // Al bot se le responde "ok": avisarle de que lo detectamos solo le enseña a evitarlo.
  if (ctx.honeypot) return { stop: { ok: true } };

  if (!limiter.allow(ctx.ip ?? "desconocida")) {
    return {
      stop: fail({ form: "Demasiados envíos seguidos. Espera un minuto e inténtalo de nuevo." }),
    };
  }

  const parsed = schema.safeParse(input);
  if (!parsed.success) return { stop: fail(fieldErrors(parsed.error)) };

  if (!(await verifyTurnstile(ctx.turnstileToken, ctx.ip))) {
    return {
      stop: fail({
        form: "No pudimos verificar que no eres un robot. Recarga la página e inténtalo de nuevo.",
      }),
    };
  }
  return { data: parsed.data };
}

/** Metadatos privados (no se devuelven por la API) para investigar abuso. */
const trace = (ctx: SubmissionContext) => ({
  ip: ctx.ip?.slice(0, 64),
  userAgent: ctx.userAgent?.slice(0, 255),
});

type Upload = { id: number | undefined } | { error: Record<string, string> };

async function upload(
  file: File | null | undefined,
  rule: FileRule,
  field: string,
  required: boolean,
): Promise<Upload> {
  if (!file || file.size === 0) {
    return required ? { error: { [field]: "Adjunta el archivo." } } : { id: undefined };
  }
  const message = fileError(file, rule);
  if (message) return { error: { [field]: message } };
  return { id: await uploadStrapiFile(file, { token: env.strapiFormsToken }) };
}

async function safely(label: string, run: () => Promise<FormResult>): Promise<FormResult> {
  try {
    return await run();
  } catch (error) {
    console.error(`🚨 [Formularios] Falló el envío de ${label}:`, error);
    return fail({ form: GENERIC_ERROR });
  }
}

export async function submitContactMessage(
  input: unknown,
  ctx: SubmissionContext,
): Promise<FormResult> {
  return safely("contacto", async () => {
    const checked = await guard(contactInput, input, ctx);
    if ("stop" in checked) return checked.stop;
    const { name, email, phone, subject, message, agency } = checked.data;
    await createStrapiEntry(
      "/api/contact-messages",
      {
        name,
        email,
        phone,
        subject,
        // Como texto y no en la relación `agency`: Strapi la rechaza («Invalid key agency»)
        // si el token no puede leer agencias, y el de formularios solo puede crear.
        message: agency ? `Agencia: ${agency}\n\n${message}` : message,
        ...trace(ctx),
      },
      { token: env.strapiFormsToken },
    );
    return { ok: true };
  });
}

const ticketResponse = z.looseObject({ ticket: z.string().nullish() });

/** Devuelve el número de ticket (`QR-AAAAMMDD-NNNN`) que asigna el lifecycle del CMS. */
export async function submitComplaint(
  input: unknown,
  attachment: File | null | undefined,
  ctx: SubmissionContext,
): Promise<FormResult> {
  return safely("queja", async () => {
    const checked = await guard(complaintInput, input, ctx);
    if ("stop" in checked) return checked.stop;
    const file = await upload(attachment, COMPLAINT_ATTACHMENT, "attachment", false);
    if ("error" in file) return fail(file.error);
    const created = await createStrapiEntry(
      "/api/complaints",
      { ...checked.data, attachment: file.id, ...trace(ctx) },
      { token: env.strapiFormsToken, schema: ticketResponse },
    );
    return { ok: true, ticket: created.ticket ?? undefined };
  });
}

export async function submitJobApplication(
  input: unknown,
  cv: File | null | undefined,
  ctx: SubmissionContext,
): Promise<FormResult> {
  return safely("postulación", async () => {
    const checked = await guard(jobApplicationInput, input, ctx);
    if ("stop" in checked) return checked.stop;
    const file = await upload(cv, CV_FILE, "cv", true);
    if ("error" in file) return fail(file.error);
    await createStrapiEntry(
      "/api/job-applications",
      { ...checked.data, cv: file.id, ...trace(ctx) },
      { token: env.strapiFormsToken },
    );
    return { ok: true };
  });
}

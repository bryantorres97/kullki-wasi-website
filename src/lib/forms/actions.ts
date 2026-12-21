"use server";

import { headers } from "next/headers";
import { NO_AGENCY } from "@/lib/contact";
import {
  submitContactMessage,
  submitJobApplication,
  type FormResult,
  type SubmissionContext,
} from "@/services/forms.service";

/** Campo trampa común a todos los formularios (invisible para personas). */
const HONEYPOT_FIELD = "sitio_web";
const TURNSTILE_FIELD = "cf-turnstile-response";

async function context(form: FormData): Promise<SubmissionContext> {
  const h = await headers();
  return {
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? undefined,
    userAgent: h.get("user-agent") ?? undefined,
    turnstileToken: str(form, TURNSTILE_FIELD),
    honeypot: str(form, HONEYPOT_FIELD),
  };
}

const str = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : null;
};

/** Estado de `useActionState`: `null` antes del primer envío. */
export type FormState = FormResult | null;

export async function sendContactMessage(_prev: FormState, form: FormData): Promise<FormState> {
  const agency = str(form, "agency") ?? "";
  return submitContactMessage(
    {
      name: str(form, "name") ?? "",
      email: str(form, "email") ?? "",
      phone: str(form, "phone") ?? "",
      subject: str(form, "subject") ?? "",
      message: str(form, "message") ?? "",
      agency: agency === NO_AGENCY ? "" : agency,
      consent: str(form, "consent") ?? "",
    },
    await context(form),
  );
}

export async function applyToJob(_prev: FormState, form: FormData): Promise<FormState> {
  const cv = form.get("cv");
  return submitJobApplication(
    {
      jobOffer: str(form, "jobOffer") ?? "",
      fullName: str(form, "fullName") ?? "",
      email: str(form, "email") ?? "",
      phone: str(form, "phone") ?? "",
      message: str(form, "message") ?? "",
    },
    cv instanceof File ? cv : null,
    await context(form),
  );
}

"use client";

import { CheckCircle2, Send } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Turnstile, type TurnstileHandle } from "@/components/forms/turnstile";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { applyToJob, type FormState } from "@/lib/forms/actions";
import { CV_FILE, fileError } from "@/lib/forms/schemas";

/**
 * Postulación a una vacante (o candidatura espontánea si `offer` es nulo). Valida el CV en
 * el navegador para no subir 5 MB en vano; el servidor vuelve a validar todo.
 */
export function JobApplicationForm({
  offer,
  onClearOffer,
}: {
  offer: { id: string; title: string } | null;
  onClearOffer?: () => void;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(applyToJob, null);
  const [cvError, setCvError] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const status = useRef<HTMLDivElement>(null);
  const errors = state && !state.ok ? state.errors : {};

  // Cada token de Turnstile sirve para un envío: tras un error se pide otro.
  useEffect(() => {
    if (state && !state.ok) turnstile.current?.reset();
    if (state) status.current?.focus();
  }, [state]);

  if (state?.ok) {
    return (
      <div
        ref={status}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-4 rounded-xl bg-brand-50 p-8 focus:outline-none"
      >
        <CheckCircle2 aria-hidden className="size-10 text-brand-600" />
        <h3 className="font-display text-display-sm text-ink">¡Gracias por postular!</h3>
        <p className="text-ink-muted">
          Recibimos tu hoja de vida{offer ? ` para «${offer.title}»` : ""}. El equipo de Talento
          Humano revisará tu perfil y te contactará si avanzas en el proceso.
        </p>
      </div>
    );
  }

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (cvError) e.preventDefault();
      }}
      className="flex flex-col gap-6"
      aria-describedby={errors.form ? "postulacion-error" : undefined}
    >
      {offer ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-brand-50 px-4 py-3 text-sm">
          <span>
            Postulas a: <strong className="font-semibold text-brand-700">{offer.title}</strong>
          </span>
          {onClearOffer ? (
            <button
              type="button"
              onClick={onClearOffer}
              className="font-semibold text-brand-700 underline underline-offset-4"
            >
              Enviar candidatura general
            </button>
          ) : null}
        </div>
      ) : null}
      <input type="hidden" name="jobOffer" value={offer?.id ?? ""} />

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Nombre completo" required error={errors.fullName} className="sm:col-span-2">
          <Input name="fullName" autoComplete="name" required maxLength={160} />
        </Field>
        <Field label="Correo electrónico" required error={errors.email}>
          <Input name="email" type="email" autoComplete="email" required maxLength={254} />
        </Field>
        <Field label="Teléfono" error={errors.phone}>
          <Input name="phone" type="tel" autoComplete="tel" maxLength={20} />
        </Field>
      </div>

      <Field label="Hoja de vida" required hint={CV_FILE.label} error={cvError ?? errors.cv}>
        <Input
          name="cv"
          type="file"
          required
          accept={CV_FILE.mime.join(",")}
          onChange={(e) => {
            const file = e.target.files?.[0];
            setCvError(file ? fileError(file, CV_FILE) : null);
          }}
          className="file:mr-4 file:rounded-pill file:border-0 file:bg-brand-50 file:px-4 file:py-1.5 file:font-display file:text-sm file:font-semibold file:text-brand-700"
        />
      </Field>

      <Field
        label="Mensaje"
        hint="Opcional: cuéntanos por qué quieres trabajar con nosotros."
        error={errors.message}
      >
        <Textarea name="message" rows={4} maxLength={3000} />
      </Field>

      {/* Trampa para bots: fuera de la vista y del orden de tabulación. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          No llenar
          <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Turnstile ref={turnstile} />

      <div ref={status} tabIndex={-1} className="focus:outline-none">
        {errors.form ? (
          <p
            id="postulacion-error"
            role="alert"
            className="rounded-md bg-danger-50 px-4 py-3 text-sm text-danger"
          >
            {errors.form}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        icon={<Send aria-hidden className="size-4" />}
        className="self-start"
      >
        {pending ? "Enviando…" : "Enviar postulación"}
      </Button>
      <p className="text-caption text-ink-muted">
        Usaremos tus datos solo para este proceso de selección, según nuestra{" "}
        <Link href="/legal/privacidad" className="underline underline-offset-4">
          política de privacidad
        </Link>
        .
      </p>
    </form>
  );
}

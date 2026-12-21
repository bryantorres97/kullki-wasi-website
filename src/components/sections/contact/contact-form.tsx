"use client";

import { CheckCircle2, Send } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { Turnstile, type TurnstileHandle } from "@/components/forms/turnstile";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/choice";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { contactRequest, NO_AGENCY } from "@/lib/contact";
import { sendContactMessage, type FormState } from "@/lib/forms/actions";
import { CONTACT_LIMITS } from "@/lib/forms/schemas";

/**
 * Formulario de contacto. Si se llega desde un producto o un simulador
 * (`?producto&monto&plazo`), muestra la consulta y la deja escrita en el asunto.
 */
export function ContactForm({
  agencies,
  products,
}: {
  agencies: string[];
  products: { slug: string; name: string }[];
}) {
  const request = contactRequest(useSearchParams(), products);
  const [state, action, pending] = useActionState<FormState, FormData>(sendContactMessage, null);
  /** Campos corregidos desde el último envío: su error deja de mostrarse al escribir. */
  const [edited, setEdited] = useState<ReadonlySet<string>>(new Set());
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const agencyOptions = useMemo(
    () => [
      { value: NO_AGENCY, label: "Sin preferencia" },
      ...agencies.map((name) => ({ value: name, label: name })),
    ],
    [agencies],
  );

  const failed: Record<string, string> = state && !state.ok ? state.errors : {};
  const error = (name: string) => (edited.has(name) ? undefined : failed[name]);
  const clear = (name: string) => {
    if (failed[name] && !edited.has(name)) setEdited(new Set(edited).add(name));
  };

  useEffect(() => {
    if (!state) return;
    // Cada token de Turnstile sirve para un envío: tras un error se pide otro.
    if (!state.ok) turnstile.current?.reset();
    const invalid = form.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    (invalid ?? status.current)?.focus();
  }, [state]);

  if (state?.ok) {
    return (
      <div
        ref={status}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-3 rounded-lg bg-brand-50 p-6 focus:outline-none lg:p-8"
      >
        <CheckCircle2 aria-hidden className="size-10 text-brand-600" />
        <h3 className="font-display text-display-sm text-ink">¡Gracias por escribirnos!</h3>
        <p className="text-ink-muted">
          Recibimos tu mensaje. Te responderemos al correo o teléfono que nos dejaste.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={form}
      action={action}
      onSubmit={(e) => {
        // Con `action` a secas, React vacía el formulario al terminar aunque haya errores.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setEdited(new Set());
        startTransition(() => action(data));
      }}
      onChange={(e) => clear((e.target as unknown as HTMLInputElement).name)}
      aria-labelledby="escribenos"
      className="flex flex-col gap-6"
    >
      {request ? (
        <p className="rounded-md bg-brand-50 px-4 py-3 text-sm">
          Estás consultando por: <strong className="font-semibold text-brand-700">{request}</strong>
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Nombre completo" required error={error("name")} className="sm:col-span-2">
          <Input name="name" autoComplete="name" required maxLength={120} />
        </Field>
        <Field label="Correo electrónico" required error={error("email")}>
          <Input
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={254}
          />
        </Field>
        <Field label="Teléfono" hint="Opcional" error={error("phone")}>
          <Input name="phone" type="tel" autoComplete="tel" maxLength={20} />
        </Field>
        <Field label="Asunto" hint="Opcional" error={error("subject")} className="sm:col-span-2">
          {/* `key`: si cambia la consulta de la URL, el asunto se vuelve a escribir. */}
          <Input
            key={request}
            name="subject"
            defaultValue={request}
            maxLength={CONTACT_LIMITS.subject}
          />
        </Field>
        <Field
          label="Agencia"
          hint="Opcional: la que te queda más cerca."
          error={error("agency")}
          className="sm:col-span-2"
        >
          <Select name="agency" options={agencyOptions} placeholder="Elige una agencia" />
        </Field>
      </div>

      <Field label="Mensaje" required error={error("message")}>
        <Textarea
          name="message"
          rows={5}
          required
          maxLength={CONTACT_LIMITS.message}
          placeholder="¿En qué podemos ayudarte?"
        />
      </Field>

      <div className="flex flex-col gap-1.5">
        <Checkbox
          name="consent"
          required
          aria-invalid={error("consent") ? true : undefined}
          aria-describedby={error("consent") ? "consent-error" : undefined}
          onCheckedChange={() => clear("consent")}
          label={
            <>
              Acepto que Kullki Wasi use mis datos para responder esta consulta, según la{" "}
              <Link
                href="/legal/privacidad"
                target="_blank"
                className="font-semibold text-brand-700 underline underline-offset-4"
              >
                política de privacidad
                <span className="sr-only">{NEW_TAB}</span>
              </Link>
              .
            </>
          }
        />
        {error("consent") ? (
          <p id="consent-error" className="text-caption font-medium text-danger">
            {error("consent")}
          </p>
        ) : null}
      </div>

      {/* Trampa para bots: fuera de la vista y del orden de tabulación. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          No llenar
          <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Turnstile ref={turnstile} />

      <div ref={status} tabIndex={-1} className="focus:outline-none">
        {failed.form && !pending ? (
          <p role="alert" className="rounded-md bg-danger-50 px-4 py-3 text-sm text-danger">
            {failed.form}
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
        {pending ? "Enviando…" : "Enviar mensaje"}
      </Button>
    </form>
  );
}

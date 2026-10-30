"use client";

import { Building2, CalendarClock, ExternalLink, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { MarkdownProse } from "@/components/ui/prose";
import { formatDate } from "@/lib/format";
import type { JobOffer } from "@/types/domain/institutional";
import { JobApplicationForm } from "./job-application-form";

/**
 * Vacantes y formulario. «Postular» preselecciona la vacante en el formulario y lo trae a
 * la vista; las vacantes con `applyUrl` enlazan fuera. Sin vacantes, el formulario recibe
 * candidaturas espontáneas.
 */
export function JobBoard({ offers, noOffersText }: { offers: JobOffer[]; noOffersText: string }) {
  const [selected, setSelected] = useState<JobOffer | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  function apply(offer: JobOffer) {
    setSelected(offer);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    // El primer campo recibe el foco para quien navega con teclado o lector de pantalla.
    window.setTimeout(
      () => formRef.current?.querySelector<HTMLInputElement>("input[name=fullName]")?.focus(),
      400,
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
      <div className="flex flex-col gap-5">
        {offers.length ? (
          <ul className="flex flex-col gap-5">
            {offers.map((offer) => (
              <li key={offer.id}>
                <JobCard offer={offer} onApply={() => apply(offer)} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col gap-3 rounded-xl border border-dashed border-surface-400 bg-white p-8">
            <p className="font-display text-xl font-bold text-ink">Sin vacantes abiertas</p>
            <p className="text-ink-muted">{noOffersText}</p>
          </div>
        )}
      </div>

      <div
        ref={formRef}
        className="scroll-mt-28 self-start rounded-xl border border-surface-200 bg-white p-6 lg:sticky lg:top-24 lg:p-8"
      >
        <h3 className="mb-6 font-display text-display-sm text-ink">
          {selected
            ? "Postula a esta vacante"
            : offers.length
              ? "Envía tu hoja de vida"
              : "Candidatura espontánea"}
        </h3>
        <JobApplicationForm
          key={selected?.id ?? "general"}
          offer={selected ? { id: selected.id, title: selected.title } : null}
          onClearOffer={() => setSelected(null)}
        />
      </div>
    </div>
  );
}

export function JobCard({ offer, onApply }: { offer: JobOffer; onApply: () => void }) {
  const meta = [
    offer.department ? { icon: Building2, text: offer.department } : null,
    offer.location || offer.agencyName
      ? { icon: MapPin, text: offer.agencyName ?? offer.location! }
      : null,
    offer.closesAt ? { icon: CalendarClock, text: `Hasta el ${formatDate(offer.closesAt)}` } : null,
  ].filter((m) => m !== null);
  const hasDetail = Boolean(offer.description || offer.requirements.length);

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-surface-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display text-xl font-bold text-ink">{offer.title}</h3>
        {offer.typeLabel ? (
          <Pill tone="soft" size="sm">
            {offer.typeLabel}
          </Pill>
        ) : null}
      </div>
      {meta.length ? (
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
          {meta.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-1.5">
              <Icon aria-hidden className="size-4 text-brand-600" />
              {text}
            </li>
          ))}
        </ul>
      ) : null}
      {hasDetail ? (
        <Accordion type="single" collapsible>
          <AccordionItem value="detalle" className="border-b-0">
            <AccordionTrigger className="py-2 text-base">Descripción y requisitos</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-4">
                {offer.description ? <MarkdownProse source={offer.description} /> : null}
                {offer.requirements.length ? (
                  <ul className="list-disc space-y-1 pl-5 text-sm text-ink marker:text-accent-600">
                    {offer.requirements.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
      {offer.applyUrl ? (
        <Button
          asChild
          variant="outline"
          className="self-start"
          icon={<ExternalLink aria-hidden className="size-4" />}
        >
          <a href={offer.applyUrl} target="_blank" rel="noopener noreferrer">
            Postular<span className="sr-only">{NEW_TAB}</span>
          </a>
        </Button>
      ) : (
        <Button type="button" className="self-start" onClick={onApply}>
          Postular
        </Button>
      )}
    </article>
  );
}

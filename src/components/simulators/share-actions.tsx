"use client";

import { ArrowRight, Check, Printer, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { SocialIcon } from "@/components/brand/social";
import { Button } from "@/components/ui/button";
import { formatLocalDate } from "@/lib/format";
import { useToday } from "./primitives";

/**
 * Compartir (Web Share API o copiar enlace), WhatsApp, imprimir y solicitar. El texto y la
 * URL los arma quien lo usa: aquí solo están los canales.
 */
export function ShareActions({
  title,
  text,
  request,
}: {
  title: string;
  /** Texto completo con la URL al final (`lib/finance/share-text.ts`). */
  text: string;
  request?: { label: string; href: string };
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (error) {
        // Cancelar el diálogo no es un error; cualquier otro fallo cae a copiar.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="flex flex-col gap-4 print:hidden">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={share}
          icon={
            copied ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Share2 aria-hidden className="size-4" />
            )
          }
        >
          {copied ? "Enlace copiado" : "Compartir"}
        </Button>
        <Button
          asChild
          variant="outline"
          size="sm"
          icon={<SocialIcon network="whatsapp" className="size-4" />}
        >
          <a
            href={`https://wa.me/?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp<span className="sr-only"> (abre en otra pestaña)</span>
          </a>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          icon={<Printer aria-hidden className="size-4" />}
        >
          Imprimir / PDF
        </Button>
      </div>
      <span role="status" className="sr-only">
        {copied ? "Enlace copiado al portapapeles" : ""}
      </span>
      {request ? (
        <Button asChild size="lg" icon={<ArrowRight aria-hidden className="size-4" />}>
          <Link href={request.href}>{request.label}</Link>
        </Button>
      ) : null}
    </div>
  );
}

/** Cabecera institucional que solo aparece al imprimir. */
export function PrintHeader({ title, lines }: { title: string; lines: string[] }) {
  const today = useToday();
  return (
    <div className="hidden border-b-2 border-brand-600 pb-4 print:mb-6 print:flex print:items-start print:justify-between print:gap-6">
      <div className="flex flex-col gap-1">
        <Logo className="h-10 w-auto" />
        <p className="pt-2 font-display text-lg font-bold">{title}</p>
        {lines.map((line) => (
          <p key={line} className="text-sm">
            {line}
          </p>
        ))}
      </div>
      {today ? (
        <p className="text-sm whitespace-nowrap">Emitido el {formatLocalDate(today)}</p>
      ) : null}
    </div>
  );
}

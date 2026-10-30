"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { SocialIcon } from "@/components/brand/social";
import { NEW_TAB } from "@/components/layout/nav-link";

const button =
  "inline-flex h-11 items-center gap-2 rounded-pill border border-brand-600 px-4 font-display text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:focus-ring";

/** Compartir una noticia: WhatsApp, Facebook y copiar enlace. `url` debe ser absoluta. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const encoded = encodeURIComponent(url);

  return (
    <div className="flex flex-col gap-3">
      <p className="font-display text-sm font-semibold text-ink">Compartir</p>
      <div className="flex flex-wrap gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={button}
        >
          <SocialIcon network="whatsapp" className="size-4" />
          WhatsApp<span className="sr-only">{NEW_TAB}</span>
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
          target="_blank"
          rel="noopener noreferrer"
          className={button}
        >
          <SocialIcon network="facebook" className="size-4" />
          Facebook<span className="sr-only">{NEW_TAB}</span>
        </a>
        <button
          type="button"
          className={button}
          onClick={async () => {
            await navigator.clipboard?.writeText(url).catch(() => {});
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
          }}
        >
          {copied ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Link2 aria-hidden className="size-4" />
          )}
          {copied ? "Enlace copiado" : "Copiar enlace"}
        </button>
      </div>
      <span role="status" className="sr-only">
        {copied ? "Enlace copiado al portapapeles" : ""}
      </span>
    </div>
  );
}

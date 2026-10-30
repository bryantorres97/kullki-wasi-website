"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SocialIcon } from "@/components/brand/social";
import { cn } from "@/lib/utils/cn";
import { whatsappHref } from "@/lib/whatsapp";

const LABEL_DELAY_MS = 4000;

/**
 * Botón flotante de WhatsApp. La etiqueta «Escríbenos» aparece a los 4 s y se retira en
 * cuanto la persona hace scroll (ya vio el botón; a partir de ahí estorba). En el simulador
 * se oculta en móvil porque tapa los resultados.
 */
export function WhatsAppFab({ number, message }: { number: string; message: string }) {
  const pathname = usePathname();
  const [label, setLabel] = useState<"pending" | "shown" | "gone">("pending");

  useEffect(() => {
    const timer = window.setTimeout(
      () => setLabel((current) => (current === "pending" ? "shown" : current)),
      LABEL_DELAY_MS,
    );
    const onScroll = () => {
      window.clearTimeout(timer);
      setLabel("gone");
    };
    window.addEventListener("scroll", onScroll, { passive: true, once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <a
      href={whatsappHref(number, message)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group fixed right-4 bottom-4 z-30 flex items-center gap-3 rounded-pill bg-brand-600 p-3.5 text-white shadow-card transition-colors hover:bg-brand-700 focus-visible:focus-ring sm:right-6 sm:bottom-6",
        pathname.startsWith("/simuladores") && "max-lg:hidden",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "overflow-hidden pl-1 font-display font-semibold whitespace-nowrap transition-[max-width,opacity] duration-300 ease-out-soft",
          label === "shown" ? "max-w-32 opacity-100" : "-ml-3 max-w-0 opacity-0",
        )}
      >
        Escríbenos
      </span>
      <SocialIcon network="whatsapp" className="size-7" />
      <span className="sr-only">Escríbenos por WhatsApp (abre en otra pestaña)</span>
    </a>
  );
}

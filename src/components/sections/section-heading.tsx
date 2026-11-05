import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";

/**
 * Cabecera de sección: `Eyebrow` + H2 + entradilla, con un enlace opcional alineado a la
 * derecha en escritorio («Ver todos los productos →»). Una sola forma en todo el sitio.
 * Entra con `Reveal` al llegar al viewport.
 */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  link,
  tone = "light",
  id,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  link?: { label: string; href: string };
  tone?: "light" | "dark";
  /** Id del H2, para `aria-labelledby` de la sección. */
  id?: string;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10",
        className,
      )}
    >
      <div className="flex max-w-2xl flex-col gap-3">
        {eyebrow ? <Eyebrow tone={dark ? "light" : "brand"}>{eyebrow}</Eyebrow> : null}
        <h2 id={id} className={cn("text-display-md", dark ? "text-white" : "text-ink")}>
          {title}
        </h2>
        {intro ? (
          // `div`: la entradilla puede ser markdown, y un `<p>` no admite bloques dentro.
          <div className={cn("text-body-lg", dark ? "text-white/85" : "text-ink-muted")}>
            {intro}
          </div>
        ) : null}
      </div>
      {link ? (
        <Link
          href={link.href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 self-start rounded-sm font-display font-semibold underline-offset-4 hover:underline focus-visible:focus-ring md:self-auto",
            dark ? "text-white" : "text-brand-600 hover:text-brand-700",
          )}
        >
          {link.label}
          <ArrowRight
            aria-hidden
            className="size-4 transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      ) : null}
    </Reveal>
  );
}

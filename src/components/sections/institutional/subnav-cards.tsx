import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Illustration, type IllustrationName } from "@/components/brand/illustrations";
import { SectionHeading } from "@/components/sections/section-heading";
import { cn } from "@/lib/utils/cn";

export interface SubnavItem {
  title: string;
  description: string;
  href: string;
  illustration: IllustrationName;
}

/** Tarjetas de navegación al final de una sección («Conoce más de la cooperativa»). */
export function SubnavCards({
  title,
  items,
  id = "mas-secciones",
}: {
  title: string;
  items: readonly SubnavItem[];
  id?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className="section-y">
      <div className="shell flex flex-col gap-10">
        <SectionHeading id={id} title={title} />
        <ul
          className={cn(
            "grid gap-5 sm:grid-cols-2",
            items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
          )}
        >
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex h-full flex-col gap-4 rounded-lg border border-surface-200 bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-300 hover:shadow-card focus-visible:focus-ring"
              >
                <Illustration
                  name={item.illustration}
                  className="size-16 transition-transform duration-300 ease-out-soft group-hover:-translate-y-1"
                />
                <span className="font-display text-lg font-bold text-ink group-hover:text-brand-700">
                  {item.title}
                </span>
                <span className="flex-1 text-sm text-ink-muted">{item.description}</span>
                <ArrowRight
                  aria-hidden
                  className="size-5 text-brand-600 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

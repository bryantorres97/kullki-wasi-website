import Image from "next/image";
import type { Person } from "@/types/domain/institutional";

/** «MSc. Juan M. Andagana G.» → «JA»: sin títulos ni iniciales sueltas. */
export function initials(name: string): string {
  const words = name
    .split(/\s+/)
    .filter((w) => w && !/\.$/.test(w) && !/^(de|del|la|las|los|y)$/i.test(w));
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Integrante de un órgano de gobierno. Sin foto, avatar con iniciales en verde. */
export function PersonCard({ person }: { person: Person }) {
  return (
    <article className="flex flex-col items-center gap-4 rounded-lg border border-surface-200 bg-white p-6 text-center">
      <div className="relative size-28 overflow-hidden rounded-full bg-brand-600 ring-4 ring-brand-50">
        {person.photo ? (
          <Image src={person.photo.src} alt="" fill sizes="112px" className="object-cover" />
        ) : (
          <span
            aria-hidden
            className="flex size-full items-center justify-center font-display text-3xl font-bold text-white"
          >
            {initials(person.name)}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="font-display text-lg font-bold text-ink">{person.name}</h3>
        <p className="text-sm text-brand-700">{person.role}</p>
      </div>
    </article>
  );
}

import { PhoneCall } from "lucide-react";
import { PHONES } from "@/config/institution";

/** Aviso de seguridad que termina en la llamada al Contact Center. */
export function ContactCenterCallout({ note }: { note: string }) {
  return (
    <div className="flex flex-col gap-5 rounded-xl bg-brand-900 p-6 text-white sm:flex-row sm:items-center lg:p-8">
      <PhoneCall aria-hidden className="size-10 shrink-0 text-accent-500" />
      <p className="flex-1">{note}</p>
      <a
        href={`tel:${PHONES.mainE164}`}
        className="shrink-0 rounded-sm font-display text-2xl font-extrabold text-accent-500 tabular underline-offset-4 hover:underline focus-visible:focus-ring"
      >
        {PHONES.main}
      </a>
    </div>
  );
}

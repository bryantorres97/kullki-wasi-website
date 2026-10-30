import { ArrowRight, Handshake } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { IconBadge } from "@/components/brand/icon-badge";
import type { Service } from "@/types/domain/product";

/** Tarjeta compacta de servicio: logo (o icono), nombre y resumen en una fila. */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group relative flex h-full items-start gap-4 rounded-lg border border-surface-200 bg-white p-5 transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card has-[a:focus-visible]:focus-ring">
      {service.logo ? (
        <span className="relative size-14 shrink-0 overflow-hidden rounded-md bg-surface-50">
          <Image
            src={service.logo.src}
            alt=""
            fill
            sizes="56px"
            className="object-contain p-1.5"
            unoptimized={service.logo.mime === "image/gif"}
          />
        </span>
      ) : (
        <IconBadge icon={Handshake} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="font-display font-bold text-ink">
          <Link
            href={service.href}
            className="group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-none"
          >
            {service.name}
          </Link>
        </h3>
        {service.summary ? (
          <p className="line-clamp-2 text-sm text-ink-muted">{service.summary}</p>
        ) : null}
      </div>
      <ArrowRight
        aria-hidden
        className="mt-1 size-4 shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5"
      />
    </article>
  );
}

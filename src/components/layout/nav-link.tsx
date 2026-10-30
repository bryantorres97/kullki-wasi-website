"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { isCurrentPage } from "@/lib/navigation";
import type { Link as CmsLink } from "@/types/domain/shared";

/** Lo que un enlace externo añade para lectores de pantalla. */
export const NEW_TAB = " (abre en otra pestaña)";

/**
 * Enlace de navegación: `next/link` para rutas internas con `aria-current` cuando es la
 * página actual; `<a target=_blank>` para externas. Toda la navegación pasa por aquí.
 */
export function NavLink({
  link,
  children,
  ...props
}: { link: Pick<CmsLink, "href" | "external"> } & Omit<ComponentProps<"a">, "href">) {
  const pathname = usePathname();

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only">{NEW_TAB}</span>
      </a>
    );
  }

  return (
    <Link
      href={link.href}
      aria-current={isCurrentPage(pathname, link.href) ? "page" : undefined}
      {...props}
    >
      {children}
    </Link>
  );
}

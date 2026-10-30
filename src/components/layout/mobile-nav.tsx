"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ExternalLink, MapPin, Menu, Phone, X } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Logo } from "@/components/brand/logo";
import { SocialIcons } from "@/components/brand/social";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { resolveIcon } from "@/lib/icons";
import type { HeaderNav } from "@/lib/navigation";
import { cn } from "@/lib/utils/cn";
import type { Phone as PhoneData, SocialLink } from "@/types/domain/site";
import type { Link as CmsLink } from "@/types/domain/shared";
import { NavLink } from "./nav-link";

const itemClass =
  "flex min-h-12 items-center rounded-sm py-2 text-white/90 transition-colors hover:text-accent-500 focus-visible:focus-ring aria-[current=page]:font-semibold aria-[current=page]:text-accent-500";

/**
 * Menú móvil (< 1024px): cajón a pantalla completa sobre verde 900. Radix Dialog bloquea el
 * scroll del body, atrapa el foco y lo devuelve a la hamburguesa al cerrar.
 */
export function MobileNav({
  nav,
  kullkiOnline,
  phone,
  social,
}: {
  nav: HeaderNav;
  kullkiOnline: CmsLink;
  phone?: PhoneData;
  social: SocialLink[];
}) {
  const [open, setOpen] = useState(false);

  // Cualquier enlace del cajón lo cierra: la navegación cliente no desmonta el layout.
  const closeOnLink = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) setOpen(false);
  };

  const groups = [...(nav.products?.groups ?? []), ...nav.menus.flatMap((menu) => menu.groups)];

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger className="inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-brand-50 focus-visible:focus-ring lg:hidden">
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Abrir menú</span>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onClick={closeOnLink}
          className="fixed inset-0 isolate z-50 flex flex-col overflow-y-auto bg-brand-900 text-white data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right lg:hidden"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 pattern-chumbi-dark"
          />
          <div className="shell flex h-16 shrink-0 items-center justify-between">
            <Logo tone="white" className="h-9 w-auto" title="" />
            <DialogPrimitive.Title className="sr-only">Menú</DialogPrimitive.Title>
            <DialogPrimitive.Close className="inline-flex size-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:focus-ring">
              <X aria-hidden className="size-6" />
              <span className="sr-only">Cerrar menú</span>
            </DialogPrimitive.Close>
          </div>

          <nav aria-label="Principal" className="shell flex flex-1 flex-col gap-6 pt-4 pb-8">
            <Accordion type="single" collapsible>
              {groups.map((group) => {
                const Icon = resolveIcon(group.icon);
                return (
                  <AccordionItem key={group.label} value={group.label} className="border-white/15">
                    <AccordionTrigger className="text-white hover:text-accent-500">
                      <span className="flex items-center gap-3">
                        <Icon aria-hidden className="size-5 text-accent-500" />
                        {group.label}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <ul className="flex flex-col pl-8">
                        {group.href && !group.children.some((c) => c.href === group.href) ? (
                          <li>
                            <NavLink
                              link={{ href: group.href, external: false }}
                              className={itemClass}
                            >
                              Ver {group.label.toLowerCase()}
                            </NavLink>
                          </li>
                        ) : null}
                        {group.children.map((child) => (
                          <li key={child.href}>
                            <NavLink link={child} className={itemClass}>
                              {child.label}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>

            <ul className="flex flex-col">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <NavLink
                    link={link}
                    className={cn(itemClass, "font-display text-lg font-semibold text-white")}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-3 pt-4">
              <NavLink
                link={kullkiOnline}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-accent-500 px-6 font-display font-semibold text-ink transition-colors hover:bg-accent-600 focus-visible:focus-ring"
              >
                Kullki Online
                {kullkiOnline.external ? <ExternalLink aria-hidden className="size-4" /> : null}
              </NavLink>
              <NavLink
                link={{ href: "/agencias", external: false }}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-pill border-2 border-white/80 px-6 font-display font-semibold text-white transition-colors hover:bg-white hover:text-brand-900 focus-visible:focus-ring"
              >
                <MapPin aria-hidden className="size-4" />
                Agencias
              </NavLink>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
              {phone ? (
                <a
                  href={`tel:${phone.e164}`}
                  className="inline-flex items-center gap-2 rounded-sm font-display font-semibold text-white hover:text-accent-500 focus-visible:focus-ring"
                >
                  <Phone aria-hidden className="size-4 text-accent-500" />
                  {phone.number}
                </a>
              ) : null}
              <SocialIcons links={social.map((s) => ({ network: s.network, href: s.url }))} />
            </div>
          </nav>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

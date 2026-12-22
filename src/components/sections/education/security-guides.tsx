"use client";

import { Check } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { resolveIcon } from "@/lib/icons";
import type { SecurityGuide } from "@/types/domain/support";

/** Consejos de seguridad por tema. Lo primero que se ve es lo más urgente: el orden del CMS. */
export function SecurityGuides({ guides }: { guides: SecurityGuide[] }) {
  if (!guides.length) return null;
  // El valor es la posición y no el título: Radix forma con él el `id` del panel, y con espacios
  // `aria-controls` deja de apuntar a nada.
  return (
    <Tabs defaultValue="0" variant="pills" className="flex flex-col gap-6">
      <TabsList aria-label="Temas de seguridad">
        {guides.map((guide, index) => {
          const Icon = resolveIcon(guide.icon);
          return (
            <TabsTrigger key={guide.title} value={String(index)}>
              <Icon aria-hidden className="size-4" />
              {guide.title}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {guides.map((guide, index) => (
        <TabsContent key={guide.title} value={String(index)}>
          <ul className="grid gap-4 sm:grid-cols-2">
            {guide.tips.map((tip) => (
              <li
                key={tip}
                className="flex gap-3 rounded-lg border border-surface-200 bg-white p-4"
              >
                <Check
                  aria-hidden
                  className="mt-0.5 size-5 shrink-0 text-brand-600"
                  strokeWidth={2.5}
                />
                {tip}
              </li>
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}

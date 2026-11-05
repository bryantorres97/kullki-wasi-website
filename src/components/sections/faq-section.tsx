import { SectionHeading } from "@/components/sections/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MarkdownProse } from "@/components/ui/prose";
import { cn } from "@/lib/utils/cn";
import type { FaqItem } from "@/types/domain/shared";

/** Preguntas frecuentes de una página o producto. Sin preguntas en el CMS, no se pinta. */
export function FaqSection({
  items,
  id = "preguntas",
  title = "Preguntas frecuentes",
  eyebrow = "Resolvemos tus dudas",
  className,
}: {
  items: FaqItem[];
  id?: string;
  title?: string;
  eyebrow?: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("section-y", className)}>
      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <SectionHeading id={id} eyebrow={eyebrow} title={title} className="lg:self-start" />
        <Accordion type="single" collapsible>
          {items.map((item, i) => (
            <AccordionItem key={item.question} value={`p${i}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>
                <MarkdownProse source={item.answer} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

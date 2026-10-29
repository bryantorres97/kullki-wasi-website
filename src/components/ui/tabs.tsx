"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type TabsVariant = NonNullable<VariantProps<typeof listVariants>["variant"]>;

const TabsVariantContext = createContext<TabsVariant>("underline");

const listVariants = cva("flex max-w-full overflow-x-auto [scrollbar-width:none]", {
  variants: {
    variant: {
      underline: "gap-6 border-b border-surface-200",
      pills: "w-fit gap-1 rounded-pill bg-surface-100 p-1",
    },
  },
  defaultVariants: { variant: "underline" },
});

const triggerVariants = cva(
  "inline-flex shrink-0 items-center gap-2 font-display font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:focus-ring disabled:opacity-50",
  {
    variants: {
      variant: {
        underline:
          "-mb-px border-b-[3px] border-transparent pt-1 pb-3 text-ink-muted hover:text-ink data-[state=active]:border-accent-500 data-[state=active]:text-brand-700",
        pills:
          "h-10 rounded-pill px-5 text-sm text-ink-muted hover:text-ink data-[state=active]:bg-brand-600 data-[state=active]:text-white",
      },
    },
    defaultVariants: { variant: "underline" },
  },
);

export interface TabsProps
  extends ComponentProps<typeof TabsPrimitive.Root>, VariantProps<typeof listVariants> {}

export function Tabs({ variant = "underline", ...props }: TabsProps) {
  return (
    <TabsVariantContext value={variant ?? "underline"}>
      <TabsPrimitive.Root {...props} />
    </TabsVariantContext>
  );
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  const variant = use(TabsVariantContext);
  return <TabsPrimitive.List className={cn(listVariants({ variant }), className)} {...props} />;
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  const variant = use(TabsVariantContext);
  return (
    <TabsPrimitive.Trigger className={cn(triggerVariants({ variant }), className)} {...props} />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn("pt-6 focus-visible:focus-ring data-[state=active]:animate-fade-in", className)}
      {...props}
    />
  );
}

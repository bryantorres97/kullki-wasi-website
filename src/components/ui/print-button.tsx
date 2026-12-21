"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton({ className }: { className?: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => window.print()}
      icon={<Printer aria-hidden className="size-4" />}
      className={className}
    >
      Imprimir / PDF
    </Button>
  );
}

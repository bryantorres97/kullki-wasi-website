import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * `tailwind-merge` no conoce la escala tipográfica propia (`text-display-*`, `text-figure`…)
 * y la confundiría con colores de texto, borrando uno de los dos. Se le declara aquí.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-xl",
            "display-lg",
            "display-md",
            "display-sm",
            "figure",
            "body-lg",
            "body",
            "caption",
          ],
        },
      ],
      shadow: [{ shadow: ["card", "seal", "focus"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

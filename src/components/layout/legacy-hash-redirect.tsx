"use client";

import { useEffect } from "react";
import { legacyTarget } from "@/config/legacy-routes";

/** Lleva los enlaces del sitio anterior (`/#/quienes`) a su página. Solo hace falta en la portada. */
export function LegacyHashRedirect() {
  useEffect(() => {
    const target = legacyTarget(window.location.hash);
    // `location.replace` y no el router: «Atrás» no debe volver al enlace antiguo.
    if (target) window.location.replace(target);
  }, []);
  return null;
}

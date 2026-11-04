"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/misc";

/** Leaflet necesita `window`: el mapa solo existe en el navegador y no pesa en la carga inicial. */
export const AgencyMapLazy = dynamic(() => import("./agency-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-lg" />,
});

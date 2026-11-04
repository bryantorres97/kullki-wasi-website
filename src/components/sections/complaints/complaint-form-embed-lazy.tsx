"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/misc";

/** Solo en el navegador: ver `ComplaintFormEmbed`. */
export const ComplaintFormEmbedLazy = dynamic(
  () => import("./complaint-form-embed").then((m) => m.ComplaintFormEmbed),
  {
    ssr: false,
    loading: () => (
      <Skeleton className="h-[2500px] rounded-none min-[360px]:h-[2360px] sm:h-[2000px]" />
    ),
  },
);

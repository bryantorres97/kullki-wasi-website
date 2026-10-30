"use client";

import { ErrorPanel } from "@/components/layout/error-panel";
import { jost, manrope } from "@/styles/fonts";
import "@/styles/globals.css";

/** Reemplaza al layout raíz cuando es él quien falla: trae su propio documento y estilos. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="es-EC" className={`${jost.variable} ${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <title>Error | COAC Kullki Wasi</title>
        <main className="flex-1">
          <ErrorPanel error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}

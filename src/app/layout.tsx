import type { Metadata } from "next";
import { jost, manrope } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "COAC Kullki Wasi",
    template: "%s | COAC Kullki Wasi",
  },
  description: "Cooperativa de Ahorro y Crédito Kullki Wasi Ltda.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-EC" className={`${jost.variable} ${manrope.variable} h-full antialiased`}>
      <head>
        {/* Sin JS, las entradas de Reveal no deben quedarse invisibles. */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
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
    <html lang="es-EC" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

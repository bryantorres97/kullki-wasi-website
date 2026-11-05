import type { Link } from "@/types/domain/shared";
import type { Navigation } from "@/types/domain/site";

/**
 * Navegación de reserva: la misma que siembra el CMS (`scripts/seed/data.js`). El layout la
 * usa si `navigation` no responde o llega vacía, para que el sitio nunca quede sin menú.
 */

const link = (label: string, href: string): Link => ({
  label,
  href,
  external: false,
  variant: "link",
});

export const NAVIGATION_FALLBACK: Navigation = {
  main: [
    {
      label: "Ahorros",
      href: "/productos/ahorros",
      icon: "piggy-bank",
      description: "Cuentas para cada etapa de tu vida.",
      children: [
        link("Ahorro a la Vista", "/productos/ahorros/ahorro-a-la-vista"),
        link("Ahorro Hormiguita", "/productos/ahorros/ahorro-hormiguita"),
        link("Ahorro Cooperativo", "/productos/ahorros/ahorro-cooperativo"),
        link("Ahorro Empresarial", "/productos/ahorros/ahorro-empresarial"),
        link("Todas las cuentas", "/productos/ahorros"),
      ],
    },
    {
      label: "Créditos",
      href: "/productos/creditos",
      icon: "hand-coins",
      description: "Financiamiento para tu negocio, tu casa y tus planes.",
      children: [
        link("Credi Avanza", "/productos/creditos/credi-avanza"),
        link("Microcrédito", "/productos/creditos/microcredito-minorista"),
        link("Consumo", "/productos/creditos/consumo"),
        link("Simular mi crédito", "/simuladores"),
      ],
    },
    {
      label: "Inversiones",
      href: "/productos/inversiones",
      icon: "trending-up",
      description: "Haz crecer tu dinero con depósitos a plazo fijo.",
      children: [
        link("Depósito a plazo fijo", "/productos/inversiones/deposito-a-plazo-fijo"),
        link("Simular mi inversión", "/simuladores?tab=inversion"),
      ],
    },
    {
      label: "Servicios",
      href: "/productos/servicios",
      icon: "layout-grid",
      description: "Giros, pagos y trámites en un solo lugar.",
      children: [
        link("Kullki Giro", "/productos/servicios/kullki-giro"),
        link("Pago de servicios básicos", "/productos/servicios/pago-agil"),
        link("SUPA, ANT, IESS y otros pagos", "/productos/servicios/pagos-institucionales"),
        link("App Kullki Móvil", "/productos/servicios/app-kullki-movil"),
        link("Kullki Online", "/kullki-online"),
      ],
    },
    {
      label: "Nosotros",
      href: "/nosotros",
      icon: "users",
      children: [
        link("Quiénes somos", "/nosotros"),
        link("Gobernanza", "/nosotros/gobernanza"),
        link("Responsabilidad social y ambiental", "/nosotros/responsabilidad-social"),
        link("Trabaja con nosotros", "/nosotros/trabaja-con-nosotros"),
        link("Transparencia", "/transparencia"),
      ],
    },
  ],
  footerColumns: [
    {
      title: "Productos",
      links: [
        link("Ahorros", "/productos/ahorros"),
        link("Créditos", "/productos/creditos"),
        link("Inversiones", "/productos/inversiones"),
        link("Servicios", "/productos/servicios"),
      ],
    },
    {
      title: "Cooperativa",
      links: [
        link("Nosotros", "/nosotros"),
        link("Gobernanza", "/nosotros/gobernanza"),
        link("Transparencia", "/transparencia"),
      ],
    },
    {
      title: "Atención",
      links: [
        link("Agencias", "/agencias"),
        link("Contacto", "/contacto"),
        link("Quejas y reclamos", "/quejas-reclamos"),
        link("Preguntas frecuentes", "/preguntas-frecuentes"),
      ],
    },
  ],
  legalLinks: [
    link("Términos y condiciones", "/legal/terminos"),
    link("Política de privacidad", "/legal/privacidad"),
  ],
};

/**
 * Enlaces directos del header, entre los mega-menús. Son rutas del propio sitio (no
 * contenido editorial), por eso viven en código y no en `navigation`.
 */
export const HEADER_LINKS: Link[] = [
  link("Simuladores", "/simuladores"),
  link("Transparencia", "/transparencia"),
  link("Educación", "/educacion-financiera"),
  link("Contacto", "/contacto"),
];

/** Enlaces del pie que la normativa exige visibles en todo el sitio. */
export const REQUIRED_LEGAL_LINKS: Link[] = [
  link("Quejas y reclamos", "/quejas-reclamos"),
  link("Mapa del sitio", "/sitemap.xml"),
];

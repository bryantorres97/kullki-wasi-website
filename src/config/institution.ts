/**
 * Cifras e identidad institucional que el sitio necesita aunque el CMS no responda.
 *
 * Los años no se escriben: se derivan de `FOUNDED_ON`, así que no vuelven a quedarse
 * obsoletos (antes `/nosotros` decía «20+ años», `/gobernanza` «22+» y la portada «23»).
 * El resto son constantes con su fecha de corte declarada.
 *
 * Contacto, redes y radio son valores de reserva: `site-settings` en Strapi puede
 * sobreescribirlos (fase 2). Si un dato cambia, se corrige en Strapi y aquí.
 */

export const LEGAL_NAME = "Cooperativa de Ahorro y Crédito Kullki Wasi Ltda.";
export const SHORT_NAME = "COAC Kullki Wasi";
export const SLOGAN = "Unidos somos fuertes";

export const GENERAL_MANAGER = {
  name: "MSc. Juan M. Andagana G.",
  role: "Gerente General",
} as const;

/** Constitución de la cooperativa. De aquí sale la antigüedad, no de un literal. */
export const FOUNDED_ON = "2003-01-01";

/** Fecha de corte de las cifras declaradas abajo. */
export const FIGURES_AS_OF = "2026-06-30";

/** Etiqueta de procedencia, para mostrar junto a las cifras cuando aplique. */
export const FIGURES_SOURCE = "Datos institucionales COAC Kullki Wasi";

/**
 * Socios activos. Cifra redondeada a la baja a propósito: se comunica como
 * «50 mil +», así que el redondeo tiene que quedarse por debajo del real.
 */
export const MEMBERS = 50_000;

/**
 * Agencias. Es un valor de reserva: donde la página ya consulta las agencias al CMS
 * debe usar `agencies.length`, que es el dato vivo.
 */
export const AGENCIES_FALLBACK = 24;

/** Segmento asignado por la SEPS. No es una métrica: es una clasificación. */
export const SEPS_SEGMENT = "1";

/**
 * Logos oficiales de los organismos de control, servidos desde `public/images/regulators/`.
 * Vectorizados de los PNG que entregó la cooperativa (`resources/legal/`), con sus colores
 * oficiales: no se recolorean. Asumen fondo claro, así que sobre verde van en una pastilla blanca.
 */
export const REGULATOR_LOGOS = {
  cosede: {
    horizontal: { src: "/images/regulators/cosede-horizontal.svg", width: 1024, height: 331 },
    vertical: { src: "/images/regulators/cosede-vertical.svg", width: 434, height: 798 },
  },
  seps: {
    horizontal: { src: "/images/regulators/seps-horizontal.svg", width: 757, height: 162 },
  },
} as const;

export const HEADQUARTERS = {
  street: "Calles Juan Benigno Vela y Martínez (esquina)",
  city: "Ambato",
  region: "Tungurahua",
  country: "EC",
} as const;

export const PHONES = {
  /** Matriz, formato para mostrar. */
  main: "(03) 373 1100",
  /** Matriz, formato E.164 para `tel:`. */
  mainE164: "+59333731100",
  /** Celular de la matriz, formato para mostrar. */
  mobile: "099 913 2123",
  /** Celular de la matriz, formato E.164 para `tel:`. */
  mobileE164: "+593999132123",
} as const;

/**
 * WhatsApp de atención. `null` hasta que el cliente confirme el número: el botón
 * flotante no se renderiza sin él.
 */
export const WHATSAPP: { number: string; message: string } | null = null;

export const EMAIL = "info@kullkiwasi.com.ec";

/** Formulario de Google con el que la cooperativa recibe quejas y reclamos. */
export const COMPLAINTS_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSdi3deQe7jiRaXh6boVVe9maCGv3VjP-4xm8iV4jmOAQcXVOg/viewform";

export const SOCIAL = {
  facebook: "https://www.facebook.com/kullkiWasi/",
  x: "https://x.com/kullkiwasiltda",
  youtube: "https://www.youtube.com/channel/UCJbS1od81RvXOcLCKKjW5tw/featured",
  tiktok: "https://www.tiktok.com/@kullkiwasiltda",
} as const;

/** Radio Kullki Wasi en vivo (del web-template; Strapi puede sobreescribirla). */
export const RADIO_STREAM_URL = "https://rr5100.globalhost1.com/8636/stream";

/**
 * Años cumplidos desde la constitución.
 *
 * Se calcula, no se declara. Las páginas se cachean con `cacheLife('hours')`, así que el
 * valor nunca se desfasa más de un día del real.
 */
export function yearsOfService(now: Date = new Date()): number {
  const founded = new Date(FOUNDED_ON);
  let years = now.getUTCFullYear() - founded.getUTCFullYear();

  const beforeAnniversary =
    now.getUTCMonth() < founded.getUTCMonth() ||
    (now.getUTCMonth() === founded.getUTCMonth() && now.getUTCDate() < founded.getUTCDate());

  if (beforeAnniversary) years -= 1;

  return years;
}

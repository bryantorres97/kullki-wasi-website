import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Ilustraciones de marca: piezas planas en los verdes y el amarillo de `tokens.css` (vía las
 * clases `fill-*`/`stroke-*` de Tailwind, nunca un color literal). Sustituyen al icono
 * genérico en tarjetas y sellos; lucide queda para la interfaz (flechas, cerrar, buscar).
 *
 * Todas comparten la retícula de 96 × 96, el disco verde 100 de fondo y un acento amarillo
 * (`data-accent`) que se eleva cuando la tarjeta que las contiene recibe hover o foco.
 */

export type IllustrationName =
  | "savings"
  | "coins"
  | "growth"
  | "community"
  | "handshake"
  | "shield"
  | "mail"
  | "phone"
  | "calendar"
  | "nature"
  | "learning"
  | "document"
  | "house"
  | "car"
  | "support"
  | "heart"
  | "card"
  | "badge";

const W = "fill-white";
const G3 = "fill-brand-300";
const G5 = "fill-brand-500";
const G6 = "fill-brand-600";
const G7 = "fill-brand-700";
const G9 = "fill-brand-900";
const Y = "fill-accent-500";
const LINE = "fill-none stroke-brand-700";

const ART: Record<IllustrationName, ReactNode> = {
  savings: (
    <>
      <g data-accent="">
        <circle cx="50" cy="22" r="10" className={Y} />
        <circle cx="50" cy="22" r="6" className="fill-none stroke-accent-600" strokeWidth="2" />
      </g>
      <path d="M29 47 L25 34 L38 41 Z" className={G7} />
      <ellipse cx="48" cy="58" rx="27" ry="21" className={G5} />
      <rect x="43" y="36.5" width="14" height="3.5" rx="1.75" className={G9} />
      <ellipse cx="74" cy="58" rx="7" ry="8" className={G6} />
      <circle cx="72" cy="56" r="1.4" className={G9} />
      <circle cx="76" cy="56" r="1.4" className={G9} />
      <circle cx="62" cy="50" r="2.4" className={G9} />
      <rect x="31" y="74" width="8" height="10" rx="3" className={G7} />
      <rect x="54" y="74" width="8" height="10" rx="3" className={G7} />
      <path
        d="M38 52 Q44 46 52 48"
        className="fill-none stroke-white"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.5"
      />
    </>
  ),
  coins: (
    <>
      <g data-accent="">
        <ellipse cx="50" cy="42" rx="15" ry="5.5" className="fill-accent-600" />
        <rect x="35" y="35" width="30" height="7" className="fill-accent-600" />
        <ellipse cx="50" cy="35" rx="15" ry="5.5" className={Y} />
        <ellipse cx="54" cy="27" rx="15" ry="5.5" className="fill-accent-600" />
        <rect x="39" y="20" width="30" height="7" className="fill-accent-600" />
        <ellipse cx="54" cy="20" rx="15" ry="5.5" className={Y} />
      </g>
      <path
        d="M14 66 Q22 56 34 58 L54 60 Q60 61 59 66 Q58 70 52 70 L40 70 L58 71 L76 60 Q82 57 84 62 Q85 66 80 70 L60 82 Q55 85 48 84 L14 80 Z"
        className={G5}
      />
      <rect x="6" y="60" width="12" height="26" rx="3" className={G7} />
    </>
  ),
  growth: (
    <>
      <rect x="20" y="58" width="13" height="22" rx="3" className={G3} />
      <rect x="40" y="46" width="13" height="34" rx="3" className={G5} />
      <rect x="60" y="34" width="13" height="46" rx="3" className={G7} />
      <path
        d="M66.5 34 V20"
        className="fill-none stroke-brand-700"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M66.5 24 Q56 22 54 12 Q65 12 66.5 24 Z" className={G5} />
      <path d="M66.5 20 Q76 18 79 9 Q68 9 66.5 20 Z" className={G3} />
      <g data-accent="">
        <path
          d="M18 46 L36 32 L48 38 L60 22"
          className="fill-none stroke-accent-500"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M52 21 L61 20 L60 29"
          className="fill-none stroke-accent-500"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <rect x="14" y="80" width="68" height="4" rx="2" className={G9} />
    </>
  ),
  community: (
    <>
      <circle cx="26" cy="44" r="8" className={G5} />
      <path d="M12 76 Q12 56 26 56 Q40 56 40 76 Z" className={G5} />
      <circle cx="70" cy="44" r="8" className={G5} />
      <path d="M56 76 Q56 56 70 56 Q84 56 84 76 Z" className={G5} />
      <circle cx="48" cy="38" r="10" className={G7} />
      <path d="M30 80 Q30 52 48 52 Q66 52 66 80 Z" className={G7} />
      <g data-accent="">
        <path
          d="M48 26 C44 20 36 22 38 28 C39 31 48 36 48 36 C48 36 57 31 58 28 C60 22 52 20 48 26 Z"
          className={Y}
          transform="translate(0 -12)"
        />
      </g>
    </>
  ),
  handshake: (
    <>
      <g data-accent="">
        <path
          d="M48 50 C40 42 28 40 28 30 C28 23 33 18 39 18 C43 18 46 20 48 24 C50 20 53 18 57 18 C63 18 68 23 68 30 C68 40 56 42 48 50 Z"
          className={Y}
        />
      </g>
      <path
        d="M10 62 Q16 54 26 56 L42 62 Q47 64 46 69 Q45 73 40 72 L30 70 L44 76 L48 78 L48 86 L22 84 Q14 82 10 76 Z"
        className={G5}
      />
      <path
        d="M86 62 Q80 54 70 56 L54 62 Q49 64 50 69 Q51 73 56 72 L66 70 L52 76 L48 78 L48 86 L74 84 Q82 82 86 76 Z"
        className={G7}
      />
    </>
  ),
  shield: (
    <>
      <path d="M48 12 L76 22 V46 Q76 70 48 84 Q20 70 20 46 V22 Z" className={G6} />
      <path d="M48 20 L68 27 V46 Q68 64 48 75 Z" className={G5} />
      <path
        d="M35 47 L45 57 L62 38"
        className="fill-none stroke-white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g data-accent="">
        <path
          d="M78 10 L80.5 16 L87 16.5 L82 20.5 L83.5 27 L78 23.5 L72.5 27 L74 20.5 L69 16.5 L75.5 16 Z"
          className={Y}
        />
      </g>
    </>
  ),
  mail: (
    <>
      <g data-accent="">
        <rect x="28" y="18" width="40" height="34" rx="3" className={Y} />
        <path
          d="M35 28 H61 M35 35 H55"
          className="fill-none stroke-accent-600"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <rect x="14" y="38" width="68" height="44" rx="5" className={G5} />
      <path d="M14 42 L48 64 L82 42 V40 Q82 38 80 38 H16 Q14 38 14 40 Z" className={G7} />
      <path
        d="M14 80 L40 58 M82 80 L56 58"
        className="fill-none stroke-brand-600"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  phone: (
    <>
      <rect x="28" y="10" width="40" height="76" rx="8" className={G9} />
      <rect x="32" y="18" width="32" height="60" rx="3" className={W} />
      <rect x="35" y="22" width="26" height="16" rx="3" className={G5} />
      <circle cx="40" cy="31" r="1.8" className={Y} />
      <circle cx="45" cy="31" r="1.8" className={Y} />
      <circle cx="50" cy="31" r="1.8" className={Y} />
      <rect x="35" y="43" width="8" height="8" rx="2" className={G3} />
      <rect x="44" y="43" width="8" height="8" rx="2" className={G3} />
      <rect x="53" y="43" width="8" height="8" rx="2" className={G3} />
      <rect x="35" y="56" width="26" height="4" rx="2" className="fill-surface-200" />
      <rect x="35" y="64" width="18" height="4" rx="2" className="fill-surface-200" />
      <rect x="42" y="12.5" width="12" height="2.5" rx="1.25" className={G7} />
      <g data-accent="">
        <circle cx="74" cy="62" r="11" className={Y} />
        <path
          d="M69 62 L73 66 L80 58"
          className="fill-none stroke-brand-900"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  ),
  calendar: (
    <>
      <rect x="16" y="22" width="64" height="60" rx="6" className={W} />
      <rect x="16" y="22" width="64" height="60" rx="6" className={LINE} strokeWidth="3" />
      <path d="M16 28 Q16 22 22 22 H74 Q80 22 80 28 V38 H16 Z" className={G6} />
      <rect x="29" y="14" width="5" height="14" rx="2.5" className={G9} />
      <rect x="62" y="14" width="5" height="14" rx="2.5" className={G9} />
      {[28, 42, 56].map((y) =>
        [26, 39, 52, 65].map((x) => (
          <rect key={`${x}-${y}`} x={x} y={y + 18} width="7" height="7" rx="1.5" className={G3} />
        )),
      )}
      <g data-accent="">
        <rect x="50" y="58" width="11" height="11" rx="2.5" className={Y} />
      </g>
    </>
  ),
  nature: (
    <>
      <rect x="44" y="56" width="8" height="26" rx="3" className={G7} />
      <circle cx="48" cy="40" r="22" className={G5} />
      <circle cx="34" cy="50" r="13" className={G6} />
      <circle cx="62" cy="50" r="13" className={G6} />
      <circle cx="42" cy="32" r="6" className={G3} />
      <path
        d="M18 82 Q48 72 78 82"
        className="fill-none stroke-brand-700"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g data-accent="">
        <circle cx="78" cy="20" r="8" className={Y} />
      </g>
    </>
  ),
  learning: (
    <>
      <path d="M10 56 Q28 50 48 58 Q68 50 86 56 V82 Q68 76 48 84 Q28 76 10 82 Z" className={G7} />
      <path d="M14 56 Q30 50 46 57 V80 Q30 74 14 79 Z" className={W} />
      <path d="M82 56 Q66 50 50 57 V80 Q66 74 82 79 Z" className={W} />
      <path
        d="M20 62 Q30 59 40 63 M20 69 Q30 66 40 70 M56 63 Q66 59 76 62 M56 70 Q66 66 76 69"
        className="fill-none stroke-brand-300"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M48 14 L82 28 L48 42 L14 28 Z" className={G9} />
      <path d="M28 34 V44 Q48 52 68 44 V34 L48 42 Z" className={G7} />
      <g data-accent="">
        <path
          d="M76 30 V44"
          className="fill-none stroke-accent-500"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="76" cy="47" r="4" className={Y} />
      </g>
    </>
  ),
  document: (
    <>
      <path d="M22 10 H58 L74 26 V86 H22 Z" className={W} />
      <path
        d="M22 10 H58 L74 26 V86 H22 Z"
        className={LINE}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M58 10 V26 H74" className={G3} />
      <path
        d="M31 36 H63 M31 45 H63 M31 54 H52"
        className="fill-none stroke-brand-300"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g data-accent="">
        <circle cx="66" cy="70" r="14" className={Y} />
        <path
          d="M59 70 L64 75 L73 65"
          className="fill-none stroke-brand-900"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </>
  ),
  house: (
    <>
      <path d="M48 12 L86 44 H10 Z" className={G7} />
      <rect x="18" y="42" width="60" height="40" className={G5} />
      <rect x="26" y="52" width="14" height="12" rx="2" className={W} />
      <path d="M33 52 V64 M26 58 H40" className="fill-none stroke-brand-500" strokeWidth="2" />
      <rect x="12" y="80" width="72" height="5" rx="2.5" className={G9} />
      <g data-accent="">
        <path d="M52 82 V60 Q52 54 59 54 Q66 54 66 60 V82 Z" className={Y} />
        <circle cx="62" cy="69" r="1.6" className={G9} />
      </g>
      <circle cx="48" cy="31" r="5" className={W} />
    </>
  ),
  car: (
    <>
      <path
        d="M14 62 Q14 52 24 50 L32 34 Q35 28 42 28 H60 Q67 28 70 34 L76 48 Q84 50 84 60 V68 H14 Z"
        className={G5}
      />
      <path d="M36 36 Q37 33 41 33 H47 V48 H31 Z" className={W} />
      <path d="M52 33 H59 Q63 33 65 37 L70 48 H52 Z" className={W} />
      <rect x="14" y="58" width="9" height="5" rx="2" className={Y} />
      <circle cx="30" cy="70" r="10" className={G9} />
      <circle cx="68" cy="70" r="10" className={G9} />
      <g data-accent="">
        <circle cx="30" cy="70" r="4" className={Y} />
        <circle cx="68" cy="70" r="4" className={Y} />
      </g>
      <rect x="10" y="80" width="76" height="4" rx="2" className={G7} />
    </>
  ),
  support: (
    <>
      <path
        d="M22 50 Q22 20 48 20 Q74 20 74 50"
        className="fill-none stroke-brand-700"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect x="14" y="44" width="16" height="26" rx="7" className={G5} />
      <rect x="66" y="44" width="16" height="26" rx="7" className={G5} />
      <path
        d="M72 70 Q72 80 58 80"
        className="fill-none stroke-brand-700"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g data-accent="">
        <rect x="46" y="75" width="14" height="9" rx="4.5" className={Y} />
      </g>
      <path
        d="M36 40 H62 Q66 40 66 44 V56 Q66 60 62 60 H48 L40 66 V60 H36 Q32 60 32 56 V44 Q32 40 36 40 Z"
        className={W}
      />
      <circle cx="42" cy="50" r="2" className={G6} />
      <circle cx="49" cy="50" r="2" className={G6} />
      <circle cx="56" cy="50" r="2" className={G6} />
    </>
  ),
  heart: (
    <>
      <path
        d="M48 82 C30 70 12 56 12 38 C12 26 21 18 31 18 C39 18 45 23 48 29 C51 23 57 18 65 18 C75 18 84 26 84 38 C84 56 66 70 48 82 Z"
        className={G5}
      />
      <path
        d="M24 34 Q26 26 33 25"
        className="fill-none stroke-white"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <g data-accent="">
        <path
          d="M74 58 C70 54 64 56 66 61 C67 63 74 67 74 67 C74 67 81 63 82 61 C84 56 78 54 74 58 Z"
          className={Y}
        />
        <circle cx="18" cy="68" r="3" className={Y} />
      </g>
    </>
  ),
  card: (
    <>
      <rect
        x="10"
        y="24"
        width="60"
        height="40"
        rx="6"
        className={G7}
        transform="rotate(-8 40 44)"
      />
      <rect x="24" y="38" width="62" height="40" rx="6" className={G5} />
      <rect x="24" y="47" width="62" height="7" className={G9} />
      <g data-accent="">
        <rect x="32" y="60" width="12" height="9" rx="2" className={Y} />
      </g>
      <path
        d="M52 66 H76"
        className="fill-none stroke-brand-100"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  ),
  badge: (
    <>
      <g data-accent="">
        <path d="M34 60 L26 86 L38 80 L44 90 L50 66 Z" className={Y} />
        <path d="M62 60 L70 86 L58 80 L52 90 L46 66 Z" className="fill-accent-600" />
      </g>
      <circle cx="48" cy="42" r="28" className={G6} />
      <circle cx="48" cy="42" r="21" className={G5} />
      <path
        d="M37 42 L45 50 L60 34"
        className="fill-none stroke-white"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
};

/** Nombre de icono del CMS (lucide en kebab-case) → ilustración. */
const BY_ICON: Record<string, IllustrationName> = {
  "piggy-bank": "savings",
  wallet: "card",
  "hand-coins": "coins",
  banknote: "coins",
  "trending-up": "growth",
  "bar-chart-3": "growth",
  percent: "growth",
  rocket: "growth",
  users: "community",
  "user-plus": "community",
  network: "community",
  handshake: "handshake",
  "shield-check": "shield",
  "shield-alert": "shield",
  shield: "shield",
  lock: "shield",
  "key-round": "shield",
  fingerprint: "shield",
  mail: "mail",
  send: "mail",
  "message-circle": "mail",
  bell: "mail",
  smartphone: "phone",
  monitor: "phone",
  "qr-code": "phone",
  calendar: "calendar",
  clock: "calendar",
  "tree-pine": "nature",
  sprout: "nature",
  recycle: "nature",
  "graduation-cap": "learning",
  "book-open": "learning",
  lightbulb: "learning",
  "file-text": "document",
  "file-search": "document",
  "file-spreadsheet": "document",
  "clipboard-list": "document",
  scale: "document",
  download: "document",
  "building-2": "house",
  landmark: "house",
  "map-pin": "house",
  "layout-grid": "house",
  car: "car",
  headset: "support",
  headphones: "support",
  phone: "support",
  heart: "heart",
  baby: "heart",
  "credit-card": "card",
  "badge-check": "badge",
  "check-circle-2": "badge",
  zap: "badge",
};

/** Ilustración para un icono elegido en el CMS, o `fallback` si no tiene una propia. */
export function illustrationFor(
  icon: string | null | undefined,
  fallback: IllustrationName = "house",
): IllustrationName {
  return (icon && BY_ICON[icon]) || fallback;
}

export function Illustration({
  name,
  className,
  title,
}: {
  name: IllustrationName;
  className?: string;
  /** Solo si la imagen aporta información; por defecto es decorativa. */
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={cn("illo size-24 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <circle cx="48" cy="50" r="42" className="fill-brand-100" />
      {ART[name]}
    </svg>
  );
}

export const ILLUSTRATIONS = Object.keys(ART) as IllustrationName[];

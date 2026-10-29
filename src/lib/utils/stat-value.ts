/**
 * Interpretación de los valores de estadística que llegan del CMS o del código.
 *
 * Antes esto vivía repartido entre `parseStatValue` (en `stats-section.tsx`) y el
 * `replace(/[^0-9.]/g, "")` de `AnimatedCounter`, y entre los dos rompían el dato:
 *
 *   - `"24/7"`   → `247+`   (se borraba la barra y se añadía un `+` inventado)
 *   - `"20.000"` → `20`     (`parseFloat` leía el punto de millar como decimal)
 *   - `"60 meses"` → `60`   (se perdía la unidad)
 *   - cualquier valor → recibía un `+` final, por un ternario `? "+" : "+"`.
 *
 * La regla ahora es explícita: solo se anima lo que es inequívocamente un número
 * con, como mucho, un prefijo de moneda y un sufijo de `+` o `%`. Todo lo demás
 * —`"24/7"`, `"SEPS"`, `"60 meses"`— se muestra tal cual llegó.
 */

export interface NumericStat {
  kind: "numeric";
  /** Prefijo literal, hoy solo `$`. */
  prefix: string;
  value: number;
  /** Decimales a conservar al formatear. */
  fractionDigits: number;
  /** Sufijo real del dato, nunca inventado. */
  suffix: string;
}

export interface LiteralStat {
  kind: "literal";
  text: string;
}

export type ParsedStat = NumericStat | LiteralStat;

/** `$` opcional, núcleo numérico, y un único `+` o `%` de cierre. */
const NUMERIC = /^(\$?)\s*(\d[\d.,]*)\s*([+%]?)$/;

/** Punto seguido de exactamente tres dígitos al final: separador de millar. */
const THOUSANDS_TAIL = /\.\d{3}$/;

export function parseStatValue(raw: string): ParsedStat {
  const trimmed = raw.trim();
  const match = NUMERIC.exec(trimmed);

  if (!match) return { kind: "literal", text: trimmed };

  const [, prefix = "", core = "", suffix = ""] = match;

  // `,` siempre es decimal en es-EC. `.` es millar solo cuando cierra un grupo
  // de tres — así `"20.000"` son veinte mil y `"15.50"` sigue siendo 15,5,
  // que es como lo emite `CREDIT_MIN_RATE.toFixed(2)`.
  const normalized = core.includes(",")
    ? core.replace(/\./g, "").replace(",", ".")
    : THOUSANDS_TAIL.test(core)
      ? core.replace(/\./g, "")
      : core;

  const value = Number(normalized);
  if (!Number.isFinite(value)) return { kind: "literal", text: trimmed };

  const decimals = normalized.split(".")[1];

  return {
    kind: "numeric",
    prefix,
    value,
    fractionDigits: decimals ? decimals.length : 0,
    suffix,
  };
}

/** Formatea en es-EC: `50.000`, no `50,000`. */
export function formatStatNumber(value: number, fractionDigits: number): string {
  return value.toLocaleString("es-EC", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

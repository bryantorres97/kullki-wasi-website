/**
 * Formatos es-EC para cifras que llegan del CMS. Las páginas de productos los usan todos
 * para que una misma tasa no se lea «13,99» en un sitio y «13,990» en otro.
 */

const rate2 = new Intl.NumberFormat("es-EC", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const whole = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("es-EC", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const rate1 = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** `13.99` → «13,99» (sin el signo; el sello lo pone aparte). */
export const formatRate = (value: number) => rate2.format(value);

/** `13.99` → «13,99 %». */
export const formatPercent = (value: number) => `${rate2.format(value)} %`;

/** `50000` → «USD 50.000». Con `withCents`, «USD 0,00». */
export const formatUsd = (value: number, withCents = false) =>
  `USD ${(withCents ? cents : whole).format(value)}`;

/** `50000` → «50.000». */
export const formatNumber = (value: number) => whole.format(value);

/** `1` → «1 mes», `36` → «36 meses». */
export const formatMonths = (n: number) => `${n} ${n === 1 ? "mes" : "meses"}`;

/** ISO `YYYY-MM-DD` → «1 de enero de 2026». */
export const formatDate = (iso: string) => date.format(new Date(iso));

const localDate = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Fecha del navegador en su zona horaria («30 de octubre de 2026»). */
export const formatLocalDate = (d: Date) => localDate.format(d);

/** Peso de un archivo a partir de los KB de Strapi: `18 KB`, `2,4 MB`. */
export const formatFileSize = (kb: number) =>
  kb < 1024 ? `${Math.max(1, Math.round(kb))} KB` : `${rate1.format(kb / 1024)} MB`;

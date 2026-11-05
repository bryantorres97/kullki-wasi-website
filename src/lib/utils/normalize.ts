/** Sin tildes ni mayúsculas, para que «auditoria» encuentre «Auditoría». */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** `Marzo 2026` → `marzo-2026`. */
export const slugify = (s: string) =>
  normalize(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
